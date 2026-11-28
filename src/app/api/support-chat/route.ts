import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentClient, getCurrentUser, isCurrentUserAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { supportChatDb, type SupportConversation } from "@/lib/support-chat";
import type { ClientUser } from "@/lib/types";

export const dynamic = "force-dynamic";

const SUPPORT_COOKIE = "pm_support_token";

interface LinkedAccountProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  academyName: string | null;
  planName: string | null;
  subscriptionStatus: string | null;
}

async function resolveAuthenticatedAccount(): Promise<LinkedAccountProfile | null> {
  const client = await getCurrentClient();
  if (client) {
    return {
      id: client.id,
      fullName: client.fullName || "Educator",
      email: client.email,
      phone: client.phone || null,
      academyName: client.academyName || null,
      planName: client.subscription?.planName || null,
      subscriptionStatus: client.subscription?.status || null,
    };
  }

  const authUser = await getCurrentUser();
  if (authUser) {
    const linkedClient = authUser.email
      ? await db.getClientByEmail(authUser.email)
      : null;
    if (linkedClient) {
      return {
        id: linkedClient.id,
        fullName: linkedClient.fullName || authUser.fullName || "Educator",
        email: linkedClient.email,
        phone: linkedClient.phone || null,
        academyName: linkedClient.academyName || null,
        planName: linkedClient.subscription?.planName || null,
        subscriptionStatus: linkedClient.subscription?.status || null,
      };
    }

    return {
      id: authUser.id,
      fullName: authUser.fullName || authUser.email || "Educator",
      email: authUser.email,
      phone: null,
      academyName: authUser.role === "admin" ? "PaperWala Administration" : null,
      planName: authUser.role === "admin" ? "Administrator" : null,
      subscriptionStatus: "active",
    };
  }

  return null;
}

function enrichConversationWithClient(
  conv: SupportConversation,
  clientsMap: Map<string, ClientUser>,
  clientsByEmail: Map<string, ClientUser>
): SupportConversation {
  const matchedClient =
    (conv.userId ? clientsMap.get(conv.userId) : undefined) ||
    (conv.userEmail ? clientsByEmail.get(conv.userEmail.toLowerCase()) : undefined);

  if (!matchedClient) return conv;

  return {
    ...conv,
    userId: conv.userId || matchedClient.id,
    userName: matchedClient.fullName || conv.userName,
    userEmail: matchedClient.email || conv.userEmail || null,
    userPhone: matchedClient.phone || conv.userPhone || null,
    academyName: matchedClient.academyName || conv.academyName || null,
    planName: matchedClient.subscription?.planName || conv.planName || null,
    subscriptionStatus:
      matchedClient.subscription?.status || conv.subscriptionStatus || null,
  };
}

async function buildClientMaps(): Promise<{
  byId: Map<string, ClientUser>;
  byEmail: Map<string, ClientUser>;
}> {
  const allClients = await db.getClients();
  const byId = new Map<string, ClientUser>();
  const byEmail = new Map<string, ClientUser>();
  for (const c of allClients) {
    byId.set(c.id, c);
    if (c.email) byEmail.set(c.email.toLowerCase(), c);
  }
  return { byId, byEmail };
}

// GET /api/support-chat
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("mode");

  // Admin Inbox Queries
  if (mode === "admin") {
    const isAdmin = await isCurrentUserAdmin();
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized. Admin role required." },
        { status: 401 }
      );
    }

    const { byId, byEmail } = await buildClientMaps();
    const conversationId = searchParams.get("conversationId");
    if (conversationId) {
      const { conversation, messages } =
        await supportChatDb.getConversationWithMessages(conversationId);
      if (!conversation) {
        return NextResponse.json(
          { error: "Conversation not found." },
          { status: 404 }
        );
      }
      if (searchParams.get("markRead") === "1" && conversation.unreadByAdmin > 0) {
        await supportChatDb.markRead(conversationId, "admin");
        conversation.unreadByAdmin = 0;
      }
      return NextResponse.json({
        conversation: enrichConversationWithClient(conversation, byId, byEmail),
        messages,
      });
    }

    const status = searchParams.get("status") || "all";
    const userIdFilter = searchParams.get("userId")?.trim() || "";
    const [filteredRaw, allRaw] = await Promise.all([
      supportChatDb.listAllConversations(status),
      supportChatDb.listAllConversations("all"),
    ]);

    const enrichedFiltered = filteredRaw
      .map((c) => enrichConversationWithClient(c, byId, byEmail))
      .filter((c) => !userIdFilter || c.userId === userIdFilter);
    const enrichedAll = allRaw.map((c) =>
      enrichConversationWithClient(c, byId, byEmail)
    );

    const stats = {
      total: enrichedAll.length,
      open: enrichedAll.filter((c) => c.status === "open").length,
      resolved: enrichedAll.filter((c) => c.status === "resolved").length,
      unread: enrichedAll.reduce((sum, c) => sum + (c.unreadByAdmin || 0), 0),
    };

    return NextResponse.json({ conversations: enrichedFiltered, stats });
  }

  // Logged-in User Support Chat Query (strictly tied to user login account)
  const account = await resolveAuthenticatedAccount();
  if (!account) {
    return NextResponse.json({
      requireLogin: true,
      account: null,
      conversation: null,
      conversations: [],
      messages: [],
    });
  }

  // Migrate any legacy unlinked visitor conversation from this browser into the user's account
  const cookieStore = await cookies();
  const legacyCookieToken = cookieStore.get(SUPPORT_COOKIE)?.value || "";
  const legacyHeaderToken =
    searchParams.get("visitorToken") || req.headers.get("x-support-token") || "";
  const legacyToken = legacyCookieToken || legacyHeaderToken;
  if (legacyToken && !legacyToken.startsWith("user:")) {
    await supportChatDb.claimVisitorConversationsForUser(legacyToken, account);
  }

  const conversationId = searchParams.get("conversationId") || null;
  const { conversation, messages, conversations } =
    await supportChatDb.getConversationByUser(
      account.id,
      conversationId,
      account.email
    );

  if (
    conversation &&
    searchParams.get("markRead") === "1" &&
    conversation.unreadByUser > 0
  ) {
    await supportChatDb.markRead(conversation.id, "user");
    conversation.unreadByUser = 0;
    const targetInList = conversations.find((c) => c.id === conversation.id);
    if (targetInList) targetInList.unreadByUser = 0;
  }

  const totalUnread = conversations.reduce(
    (sum, c) => sum + Number(c.unreadByUser || 0),
    0
  );

  const enrichOwn = (c: SupportConversation): SupportConversation => ({
    ...c,
    userId: account.id,
    userName: account.fullName,
    userEmail: account.email || c.userEmail || null,
    userPhone: account.phone || c.userPhone || null,
    academyName: account.academyName || c.academyName || null,
    planName: account.planName || c.planName || null,
    subscriptionStatus: account.subscriptionStatus || c.subscriptionStatus || null,
  });

  const res = NextResponse.json({
    requireLogin: false,
    account,
    conversation: conversation ? enrichOwn(conversation) : null,
    conversations: conversations.map(enrichOwn),
    messages,
    totalUnread,
  });

  if (legacyCookieToken) {
    res.cookies.delete(SUPPORT_COOKIE);
  }
  return res;
}

// POST /api/support-chat
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = String(body.action || "send_message");

    // 1. Admin Reply
    if (action === "admin_reply") {
      const isAdmin = await isCurrentUserAdmin();
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Unauthorized. Admin role required." },
          { status: 401 }
        );
      }
      const adminUser = await getCurrentUser();
      const conversationId = String(body.conversationId || "").trim();
      const content = String(body.content || "").trim();

      if (!conversationId || !content) {
        return NextResponse.json(
          { error: "Conversation ID and message content are required." },
          { status: 400 }
        );
      }

      const message = await supportChatDb.addMessage({
        conversationId,
        senderRole: "admin",
        senderName: adminUser?.fullName || "PaperWala Support",
        content: content.slice(0, 2000),
      });

      if (!message) {
        return NextResponse.json(
          { error: "Conversation not found." },
          { status: 404 }
        );
      }
      const [updated, { byId, byEmail }] = await Promise.all([
        supportChatDb.getConversationWithMessages(conversationId),
        buildClientMaps(),
      ]);
      return NextResponse.json({
        message,
        conversation: updated.conversation
          ? enrichConversationWithClient(updated.conversation, byId, byEmail)
          : null,
        messages: updated.messages,
      });
    }

    // 2. Admin Status Toggle (open / resolved)
    if (action === "admin_status") {
      const isAdmin = await isCurrentUserAdmin();
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Unauthorized. Admin role required." },
          { status: 401 }
        );
      }
      const conversationId = String(body.conversationId || "").trim();
      const status = body.status === "resolved" ? "resolved" : "open";
      const updated = await supportChatDb.setStatus(conversationId, status);
      if (!updated) {
        return NextResponse.json(
          { error: "Conversation not found." },
          { status: 404 }
        );
      }
      const { byId, byEmail } = await buildClientMaps();
      return NextResponse.json({
        conversation: enrichConversationWithClient(updated, byId, byEmail),
      });
    }

    // 3. Authenticated User Send Message or Start New Conversation
    const account = await resolveAuthenticatedAccount();
    if (!account) {
      return NextResponse.json(
        {
          error: "Please sign in to your PaperWala account to use Chat Support.",
          requireLogin: true,
        },
        { status: 401 }
      );
    }

    const content = String(body.content || "").trim();
    if (!content) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    const forceNew = action === "new_conversation";
    const requestedConvId =
      typeof body.conversationId === "string" && body.conversationId.trim()
        ? body.conversationId.trim()
        : null;

    let existingConv: SupportConversation | null = null;
    if (!forceNew) {
      const lookup = await supportChatDb.getConversationByUser(
        account.id,
        requestedConvId
      );
      existingConv = lookup.conversation;
    }

    // Ensure strict ownership: user can only post to a conversation owned by their account
    if (
      existingConv &&
      existingConv.userId === account.id &&
      (!requestedConvId || requestedConvId === existingConv.id)
    ) {
      await supportChatDb.syncConversationUserMetadata(existingConv.id, account);

      const message = await supportChatDb.addMessage({
        conversationId: existingConv.id,
        senderRole: "user",
        senderName: account.fullName,
        content: content.slice(0, 2000),
      });

      const { conversation: updatedConv, messages, conversations } =
        await supportChatDb.getConversationByUser(account.id, existingConv.id);

      const finalConv = updatedConv || existingConv;
      return NextResponse.json({
        account,
        conversation: {
          ...finalConv,
          academyName: account.academyName,
          planName: account.planName,
          subscriptionStatus: account.subscriptionStatus,
        },
        conversations,
        messages,
        message,
      });
    }

    // Create new conversation linked to the logged-in user's account
    const subject = String(body.subject || "").trim() || "General Support";
    const created = await supportChatDb.createConversationWithMessage({
      visitorToken: `user:${account.id}`,
      userId: account.id,
      userName: account.fullName,
      userEmail: account.email,
      userPhone: account.phone,
      academyName: account.academyName,
      planName: account.planName,
      subscriptionStatus: account.subscriptionStatus,
      subject,
      content: content.slice(0, 2000),
    });

    const conversations = await supportChatDb.listUserConversations(account.id);

    return NextResponse.json(
      {
        account,
        ...created,
        conversations,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Failed to process chat message.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

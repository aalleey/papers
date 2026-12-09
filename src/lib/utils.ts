export { cn } from "cn"

export function sanitizeTagValue(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || /\$\{[a-zA-Z_$][\w$.]*\}/.test(trimmed)) return null;
  return trimmed;
}

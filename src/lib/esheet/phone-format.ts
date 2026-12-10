/**
 * Auto-formats Pakistani phone numbers on blur while leaving unrecognized
 * formats intact.
 *
 * Supported formats:
 * - Mobile: `03XXXXXXXXX` -> `03XX-XXXXXXX`
 * - International Mobile: `923XXXXXXXXX` / `+923XXXXXXXXX` / `00923XXXXXXXXX` -> `+92 3XX XXXXXXX`
 * - City UAN: `0XX111XXXXXX` -> `0XX-111-XXX-XXX`
 * - Short UAN: `111XXXXXX` -> `111-XXX-XXX`
 * - Landline: `0XXXXXXXXX(X)` -> `0XX-XXXXXXX(X)`
 */
export function formatPakistaniPhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  let digits = trimmed.replace(/\D/g, "");
  if (!digits) return trimmed;

  // Normalize international prefix 0092 -> 92
  if (digits.startsWith("0092") && digits.length === 14) {
    digits = digits.slice(2);
  }

  // Mobile: 03XXXXXXXXX (11 digits) -> 03XX-XXXXXXX
  if (/^03\d{9}$/.test(digits)) {
    return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  }

  // International mobile: 923XXXXXXXXX (12 digits) -> +92 3XX XXXXXXX
  if (/^923\d{9}$/.test(digits)) {
    return `+92 ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }

  // UAN with city code: 0XX111XXXXXX (12 digits) -> 0XX-111-XXX-XXX
  if (/^0\d{2}111\d{6}$/.test(digits)) {
    return `${digits.slice(0, 3)}-111-${digits.slice(6, 9)}-${digits.slice(9)}`;
  }

  // Short UAN: 111XXXXXX (9 digits) -> 111-XXX-XXX
  if (/^111\d{6}$/.test(digits)) {
    return `111-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }

  // Landline: 0XXXXXXXXX (10 digits) or 0XXXXXXXXXX (11 digits) -> 0XX-XXXXXXX(X)
  if (/^0\d{9,10}$/.test(digits)) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }

  return trimmed;
}

/**
 * Formats two phone numbers, deduplicates identical numbers, and joins them
 * with `, `.
 */
export function combinePhones(phone1: string, phone2: string): string {
  const formatted = [formatPakistaniPhone(phone1), formatPakistaniPhone(phone2)].filter(
    (v) => v.length > 0
  );

  const unique: string[] = [];
  const seen = new Set<string>();

  for (const num of formatted) {
    const key = num.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(num);
    }
  }

  return unique.join(", ");
}

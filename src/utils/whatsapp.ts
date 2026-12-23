export function normalizeWhatsAppDigits(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Already a wa.me URL: extract digits cleanly if needed or keep URL
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  let digits = trimmed.replace(/\D/g, '');
  if (!digits) return null;

  // Convert local Egyptian mobile format (01xxxxxxxxx) to 201xxxxxxxxx
  if (digits.startsWith('0') && digits.length === 11) {
    digits = `2${digits}`;
  } else if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppLink(
  whatsappNumberOrUrl?: string | null,
  defaultMessage?: string
): string | null {
  if (!whatsappNumberOrUrl) return null;
  const trimmed = whatsappNumberOrUrl.trim();
  if (!trimmed) return null;

  const baseUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : (() => {
        const digits = normalizeWhatsAppDigits(trimmed);
        return digits ? `https://wa.me/${digits}` : null;
      })();

  if (!baseUrl) return null;
  if (!defaultMessage?.trim()) return baseUrl;

  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}text=${encodeURIComponent(defaultMessage.trim())}`;
}

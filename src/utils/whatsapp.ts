/**
 * Normalizes an Egyptian/international phone string to E.164 digits without `+`
 * for `https://wa.me/<digits>` links.
 */
export function normalizeWhatsAppDigits(rawPhone?: string | null): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return digits;
}

/**
 * Builds an external WhatsApp URL from either a backend-provided `whatsAppLink`
 * or a `whatsAppNumber`. Returns `null` when unavailable so callers hide the button.
 */
export function buildWhatsAppUrl(
  linkOrNumber: { whatsAppLink?: string | null; whatsAppNumber?: string | null },
  defaultMessage: string
): string | null {
  const baseUrl = linkOrNumber.whatsAppLink?.trim();
  const encodedMessage = encodeURIComponent(defaultMessage);

  if (baseUrl) {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return baseUrl.includes('text=') ? baseUrl : `${baseUrl}${separator}text=${encodedMessage}`;
  }

  const digits = normalizeWhatsAppDigits(linkOrNumber.whatsAppNumber);
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

export const WHATSAPP_DEFAULT_MESSAGES = {
  companyInquiry: (companyName: string) =>
    `Hello ${companyName}, I found your company on SolTwin and would like to inquire about solar solutions.`,
  quotationFollowUp: (companyName: string, quotationId: string, systemTitle: string) =>
    `Hello ${companyName}, I am contacting you regarding Quotation ${quotationId} (${systemTitle}) on SolTwin.`,
  customerOrderFollowUp: (companyName: string, orderId: string, siteLabel: string) =>
    `Hello ${companyName}, I would like to follow up on my SolTwin Order ${orderId} (${siteLabel}).`,
  partnerOrderFollowUp: (customerName: string, companyName: string, orderId: string) =>
    `Hello ${customerName}, this is ${companyName} regarding your SolTwin Order ${orderId}.`,
};

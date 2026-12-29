export const ADMIN_WHATSAPP_NUMBER = String(
  import.meta.env?.VITE_ADMIN_WHATSAPP_NUMBER ?? '6281617743765',
).replace(/\D/g, '')

export const ADMIN_EMAIL = 'banksampahmanyar21@gmail.com'
export const ADMIN_HOURS = 'Sabtu, 08.00 - 11.00 WIB'

export function buildAdminWhatsAppUrl(message) {
  if (!ADMIN_WHATSAPP_NUMBER) return ''
  return `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

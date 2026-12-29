import { Clock, ExternalLink, Info, Mail, MessageCircle, Phone } from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { useAuth } from '../../hooks/useAuth'

const ADMIN_WHATSAPP_NUMBER = String(
  import.meta.env?.VITE_ADMIN_WHATSAPP_NUMBER ?? '6281617743765',
).replace(/\D/g, '')

const ADMIN_EMAIL = 'banksampahmanyar21@gmail.com'
const ADMIN_HOURS = 'Sabtu, 07.00 - 10.00 WIB'

function buildInitialMessage(user) {
  const name = String(user?.name || '').trim()
  const email = String(user?.email || '').trim()
  const identityParts = []

  if (name) identityParts.push(name)
  if (email) identityParts.push(email)

  const identityText = identityParts.length > 0
    ? ` Saya ${identityParts.join(' - ')}.`
    : ''

  return `Halo Admin Bank Sampah Manyar 21.${identityText} Saya ingin bertanya seputar layanan Bank Sampah Manyar 21.`
}

function ChatAdmin() {
  const { user } = useAuth()
  const initialMessage = buildInitialMessage(user)
  const whatsappUrl = ADMIN_WHATSAPP_NUMBER
    ? `https://wa.me/${ADMIN_WHATSAPP_NUMBER}?text=${encodeURIComponent(initialMessage)}`
    : ''

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Chat Tanya Admin
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Hubungi admin Bank Sampah Manyar 21 melalui WhatsApp.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
        <div className="border-b border-[#166534]/30 bg-linear-to-r from-[#14532D] to-[#166534] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15">
              <MessageCircle className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-bold">Admin Bank Sampah</h2>
              <p className="text-sm text-[#DCFCE7]">Layanan tanya jawab melalui WhatsApp</p>
            </div>
          </div>
        </div>

        <div className="space-y-5 bg-slate-50 p-6">
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
            Alur chat diarahkan ke WhatsApp Admin BSM 21. Pesan awal akan otomatis
            berisi nama dan email akun kamu bila tersedia, sehingga admin dapat
            mengenali kebutuhanmu.
          </p>

          {whatsappUrl ? (
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]">
                    <Phone className="h-[18px] w-[18px]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">WhatsApp Admin</p>
                    <p className="mt-0.5 text-sm font-medium text-[#166534]">
                      +{ADMIN_WHATSAPP_NUMBER}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Biasanya membalas saat jam operasional.
                    </p>
                  </div>
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534] active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat via WhatsApp
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]">
                  <Info className="h-[18px] w-[18px]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#14532D]">
                    WhatsApp Admin belum dikonfigurasi
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#166534]">
                    Silakan hubungi pengurus BSM 21 melalui kontak di bawah ini atau
                    datang langsung pada jam operasional.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
            <h3 className="text-sm font-bold text-slate-900">Kontak Pengurus BSM 21</h3>
            <div className="mt-3 space-y-2.5 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#166534]" />
                <a
                  href={`mailto:${ADMIN_EMAIL}`}
                  className="break-all font-medium text-[#166534] transition hover:text-[#14532D]"
                >
                  {ADMIN_EMAIL}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#166534]" />
                {ADMIN_HOURS}
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ChatAdmin

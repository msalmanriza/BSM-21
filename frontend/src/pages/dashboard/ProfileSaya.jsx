import {
  BadgeCheck,
  ExternalLink,
  Info,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { useAuth } from '../../hooks/useAuth'
import {
  ADMIN_EMAIL,
  ADMIN_HOURS,
  buildAdminWhatsAppUrl,
} from '../../utils/adminContact'

function ProfileSaya() {
  const { user } = useAuth()

  const profile = {
    name: String(user?.name || '').trim() || 'Nasabah Bank Sampah',
    email: String(user?.email || '').trim() || 'Belum tersedia',
    phone: String(user?.phone || '').trim() || 'Belum diisi',
    address: String(user?.address || '').trim() || 'Belum diisi',
    status: String(user?.status || 'aktif').trim() || 'aktif',
  }
  const initial = profile.name.charAt(0).toUpperCase()
  const statusLabel = profile.status.charAt(0).toUpperCase() + profile.status.slice(1)

  const identityParts = [
    String(user?.name || '').trim(),
    String(user?.email || '').trim(),
  ].filter(Boolean)
  const identityText = identityParts.length > 0
    ? ` Saya ${identityParts.join(' - ')}.`
    : ''
  const passwordMessage = `Halo Admin Bank Sampah Manyar 21.${identityText} Saya ingin mengubah password akun nasabah saya. Mohon bantuannya.`
  const passwordWhatsappUrl = buildAdminWhatsAppUrl(passwordMessage)

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Profile Saya</h1>
        <p className="mt-1 text-sm text-slate-500">
          Informasi akun nasabah Bank Sampah Manyar 21.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#DCFCE7] text-3xl font-bold text-[#14532D]">
            {initial}
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            {profile.name}
          </h2>
          <p className="mt-1 text-sm text-slate-500">Nasabah</p>

          <div className="mt-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4">
            <p className="text-sm text-slate-500">Status Akun</p>
            <p className="mt-1 flex items-center gap-1.5 font-semibold text-[#14532D]">
              <BadgeCheck className="h-4 w-4" />
              {statusLabel}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.03)] lg:col-span-2">
          <h2 className="mb-5 text-xl font-bold text-slate-900">
            Informasi Profile
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <User className="h-3.5 w-3.5 text-[#166534]" />
                Nama Lengkap
              </p>
              <div className="break-words rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800">
                {profile.name}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Mail className="h-3.5 w-3.5 text-[#166534]" />
                Email
              </p>
              <div className="break-words rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800">
                {profile.email}
              </div>
            </div>

            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Phone className="h-3.5 w-3.5 text-[#166534]" />
                Nomor WhatsApp
              </p>
              <div className="break-words rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800">
                {profile.phone}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Lock className="h-3.5 w-3.5 text-[#166534]" />
                  Password
                </p>
                <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#14532D]">
                  Read-only
                </span>
              </div>
              <div className="flex items-center rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3 text-slate-700">
                <span className="text-sm font-semibold tracking-[0.35em]">••••••••</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 md:col-span-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#14532D]">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#14532D]">
                      Ingin mengubah password?
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#166534]">
                      Perubahan password dilakukan oleh pengurus melalui Dashboard Admin.
                      Hubungi admin melalui WhatsApp untuk dibantu.
                    </p>
                  </div>
                </div>

                {passwordWhatsappUrl ? (
                  <a
                    href={passwordWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#166534] active:scale-[0.98]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Hubungi Admin via WhatsApp
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <div className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs leading-relaxed text-slate-600">
                    Nomor WhatsApp admin belum dikonfigurasi. Hubungi pengurus melalui{' '}
                    <a
                      href={`mailto:${ADMIN_EMAIL}`}
                      className="font-semibold text-[#166534] hover:text-[#14532D]"
                    >
                      {ADMIN_EMAIL}
                    </a>{' '}
                    atau datang pada jam operasional ({ADMIN_HOURS}).
                  </div>
                )}
              </div>
            </div>

            <div className="md:col-span-2">
              <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <MapPin className="h-3.5 w-3.5 text-[#166534]" />
                Alamat
              </p>
              <div className="whitespace-pre-line break-words rounded-xl border border-[#E2E8F0] bg-slate-50/70 px-4 py-3 text-sm font-medium text-slate-800">
                {profile.address}
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 md:col-span-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#14532D]" />
              <p className="text-sm leading-relaxed text-[#166534]">
                <span className="font-semibold text-[#14532D]">Catatan:</span>{' '}
                Perubahan data nasabah dilakukan oleh pengurus melalui Dashboard Admin.
                Hubungi pengurus BSM 21 jika ada data yang perlu diperbarui.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ProfileSaya

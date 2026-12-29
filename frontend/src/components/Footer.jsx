const footerMenus = [
  { label: 'Beranda', href: '#beranda' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Organisasi', href: '#organisasi' },
  { label: 'Dokumen', href: '#dokumentasi' },
  { label: 'Maps', href: '#maps' },
  { label: 'Contact Kami', href: '#contact' },
]

function Footer() {
  return (
    <footer className="bg-slate-950 py-14 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
        <div>
          <img
            src="/images/logo/logo-bsm21.png"
            alt="Logo Bank Sampah Manyar 21"
            className="mb-5 h-20 w-auto rounded-xl bg-white p-2"
          />

          <p className="leading-relaxed text-slate-300">
            Bank Sampah Manyar 21 hadir sebagai wadah pengelolaan sampah warga
            yang lebih tertata, transparan, dan bernilai untuk lingkungan yang
            lebih bersih.
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Menu</h3>

          <div className="space-y-3 text-slate-300">
            {footerMenus.map((menu) => (
              <a
                key={menu.href}
                href={menu.href}
                className="block hover:text-green-400"
              >
                {menu.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Kontak</h3>

          <div className="space-y-3 text-slate-300">
            <p>WhatsApp: 08xxxxxxxxxx</p>
            <p>Email: banksampahmanyar21@gmail.com</p>
            <p>Instagram: @banksampahmanyar21</p>
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold">Jam Operasional</h3>

          <div className="space-y-3 text-slate-300">
            <p>Sabtu</p>
            <p>08.00 - 11.00 WIB</p>
            <p>Jl. Manyar Utama 1, Serua, Ciputat</p>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-slate-800 px-6 pt-6 text-center text-sm text-slate-400">
        © 2026 Bank Sampah Manyar 21. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
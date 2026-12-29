import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="fixed top-0 left-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5">
        <a href="#beranda" className="flex items-center">
          <img
            src="/images/logo/logo-bsm21.png"
            alt="Logo Bank Sampah Manyar 21"
            className="h-20 w-auto object-contain"
          />
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-700 md:flex">
          <a href="#beranda" className="hover:text-green-700">Beranda</a>
          <a href="#tentang" className="hover:text-green-700">Tentang</a>
          <a href="#organisasi" className="hover:text-green-700">Organisasi</a>
          <a href="#dokumentasi" className="hover:text-green-700">Dokumen</a>
          <a href="#maps" className="hover:text-green-700">Lokasi</a>
          <a href="#contact" className="hover:text-green-700">Contact Kami</a>
        </div>

        <Link
          to="/login"
          className="rounded-xl bg-green-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-800"
        >
          Login
        </Link>
      </div>
    </nav>
  )
}

export default Navbar
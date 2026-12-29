import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import bgAlamBsm from '../assets/bg-alam-bsm.webp'

function Register() {
  const [showPassword, setShowPassword] = useState(false)

  return (
    <section
      className="flex min-h-dvh w-full items-center justify-center bg-cover bg-center bg-no-repeat px-6 py-10"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.15) 0%, rgba(15, 23, 42, 0.10) 50%, rgba(2, 44, 34, 0.30) 100%), url(${bgAlamBsm})`,
      }}
    >
      <div className="auth-card-enter w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl">
        <div className="mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            ⮜ Kembali
          </Link>
        </div>
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-green-700">
            Registrasi Nasabah
          </h1>

          <p className="mt-2 text-slate-600">
            Daftar sebagai nasabah Bank Sampah Manyar 21
          </p>
        </div>

        <form className="space-y-5">

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Nama Lengkap
            </label>

            <input
              type="text"
              placeholder="Masukkan nama lengkap"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              placeholder="Masukkan email"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Nomor WhatsApp
            </label>

            <input
              type="text"
              placeholder="08xxxxxxxxxx"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Alamat
            </label>

            <textarea
              rows="3"
              placeholder="Masukkan alamat"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
            ></textarea>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan password"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-11 outline-none focus:border-green-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-[#14532D]"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white hover:bg-green-800"
          >
            Daftar Sekarang
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Sudah punya akun?{' '}
          <a href="/login" className="font-semibold text-green-700">
            Login
          </a>
        </p>

      </div>
    </section>
  )
}

export default Register
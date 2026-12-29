import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { getApiErrorMessage, roleHomePath } from '../services/auth'
import bgAlamBsm from '../assets/bg-alam-bsm.webp'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event?.preventDefault?.()
    if (loading) return

    const normalizedEmail = email.trim()
    if (!normalizedEmail || !password) {
      setError('Email dan password wajib diisi.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const result = await login(normalizedEmail, password)
      const rolePrefix = result.role === 'admin' ? '/admin' : '/dashboard'
      const from = location.state?.from
      const canUseFrom =
        typeof from === 'string' &&
        (from === rolePrefix || from.startsWith(`${rolePrefix}/`))
      const target = canUseFrom
        ? from
        : result.redirect || roleHomePath(result.role)

      navigate(target, { replace: true })
    } catch (err) {
      setError(getApiErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      className="flex min-h-dvh w-full items-center justify-center bg-cover bg-center bg-no-repeat px-6 py-10"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.15) 0%, rgba(15, 23, 42, 0.10) 50%, rgba(2, 44, 34, 0.30) 100%), url(${bgAlamBsm})`,
      }}
    >
      <div className="auth-card-enter w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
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
            Login
          </h1>
          <p className="mt-2 text-slate-600">
            Masuk ke Sistem Bank Sampah Manyar 21
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Masukkan email"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-green-600"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
            disabled={loading}
            className="w-full rounded-xl bg-green-700 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-green-700">
            Registrasi
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Login

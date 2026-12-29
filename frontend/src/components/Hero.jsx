function Hero() {
  return (
    <section id="beranda" className="bg-linear-to-br from-green-50 via-white to-emerald-50 pt-32 pb-20">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
        <div>
          <p className="mb-3 font-semibold text-green-700">
            Sistem Informasi Bank Sampah
          </p>

          <h1 className="mb-5 text-4xl font-bold leading-tight text-slate-900 md:text-6xl">
            Bank Sampah Manyar 21
          </h1>

          <p className="mb-8 text-lg text-slate-600 leading-relaxed">
            <span className="mt-3 block font-medium text-green-700">
              Mari ubah sampah menjadi manfaat dan wujudkan lingkungan yang lebih bersih
              bersama Bank Sampah Manyar 21.
            </span>
          </p>

          <div className="flex flex-wrap gap-4">
            <a
              href="/register"
              className="rounded-2xl bg-green-700 px-6 py-3 font-medium text-white shadow-sm hover:bg-green-800"
            >
              Registrasi Nasabah
            </a>

            <a
              href="#tentang"
              className="rounded-2xl border border-slate-300 px-6 py-3 font-medium hover:bg-slate-100"
            >
              Pelajari Selengkapnya
            </a>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-white p-4 shadow-xl">
          <img
            src="/images/hero/pp-bsm21.jpg"
            alt="Bank Sampah Manyar 21"
            className="h-96 w-full rounded-2xl object-cover"
          />

          <div className="absolute inset-4 flex items-end rounded-2xl bg-linear-to-t from-black/60 to-transparent p-6">
            <div>
              <h3 className="text-2xl font-bold text-white">
                Bank Sampah Manyar 21
              </h3>

              <p className="mt-2 text-sm text-slate-200">
                Menepak, Bergerak, Berdampak untuk lingkungan.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
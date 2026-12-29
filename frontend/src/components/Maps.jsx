function Maps() {
  return (
    <section id="maps" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold text-green-700">
            Lokasi Kami
          </p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Lokasi Bank Sampah Manyar 21
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">
            BSM 21 berlokasi di wilayah Serua, Ciputat,
            Kota Tangerang Selatan dan dapat diakses oleh masyarakat sekitar.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl bg-white p-3 shadow-lg">
          <iframe
            title="Lokasi Bank Sampah Manyar 21"
            src="https://www.google.com/maps?q=-6.306574,106.699930&z=19&output=embed"
            className="h-96 w-full rounded-2xl border-0"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        <div className="mt-6 text-center">
          <p className="text-slate-600">
            📍 Jl. Manyar Utama 1, Serua, Kec. Ciputat,
            Kota Tangerang Selatan, Banten 15414
          </p>

          <a
            href="https://www.google.com/maps?q=-6.306574,106.699930"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex rounded-2xl bg-green-700 px-6 py-3 font-medium text-white hover:bg-green-800"
          >
            Buka Google Maps
          </a>
        </div>
      </div>
    </section>
  )
}

export default Maps
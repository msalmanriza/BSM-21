const stats = [
  { value: '80+', label: 'Nasabah Aktif' },
  { value: '1000+ Kg', label: 'Sampah Terkelola' },
  { value: '4 Tahun', label: 'BSM 21 Berdiri' },
]

function Stats() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 text-center">
          <p className="mb-3 font-semibold text-green-700">
            Dampak Kami
          </p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Kenapa Memilih Bank Sampah Manyar 21?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-600">
            BSM 21 hadir sebagai wadah pengelolaan sampah warga yang aktif,
            berdampak, dan terus berkembang untuk lingkungan yang lebih bersih.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <h3 className="text-4xl font-bold text-green-700">
                {item.value}
              </h3>

              <p className="mt-3 text-slate-600">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Stats
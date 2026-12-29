const members = [
  {
    name: 'Zein Sasmita',
    role: 'Ketua RW 21',
    image: '/images/organisasi/zein-ketua-rw21.png',
  },
  {
    name: 'Widiastuti',
    role: 'Direktur Bank Sampah Manyar 21',
    image: '/images/organisasi/widi-direktur.jpg',
  },
  {
    name: 'Agus Sutrisno',
    role: 'Sekretaris',
    image: '/images/organisasi/agus-sekretaris.png',
  },
  {
    name: 'Ani Suryani',
    role: 'Bendahara',
    image: '/images/organisasi/ani-bendahara.png',
  },
  {
    name: 'Yayuk',
    role: 'Administrasi',
    image: '/images/organisasi/yayuk-administrasi.png',
  },
    {
    name: 'Shasty',
    role: 'Administrasi',
    image: '/images/organisasi/shasty-administrasi.png',
  },
  {
    name: 'Yulipah',
    role: 'Administrasi',
    image: '/images/organisasi/yulipah-administrasi.png',
  },
  {
    name: 'Herawati',
    role: 'Administrasi',
    image: '/images/organisasi/herawati-administrasi.jpeg',
  },
  {
    name: 'Abdul Karim',
    role: 'Petugas Penimbangan',
    image: '/images/organisasi/abdul1.jpeg',
  },
  {
    name: 'Munansah',
    role: 'Petugas Penimbangan',
    image: '/images/organisasi/munansah-petugas.png',
  },
  {
    name: 'Salman',
    role: 'Petugas Penimbangan',
    image: '/images/organisasi/salman-petugas.jpeg',
  },
  {
    name: 'Aang',
    role: 'Petugas Penimbangan',
    image: '/images/organisasi/aang-petugas.png',
  },
]

function Organization() {
  return (
    <section className="bg-slate-50 py-20" id="organisasi">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <p className="mb-3 font-semibold text-green-700">
            Struktur Organisasi
          </p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Pengurus Bank Sampah Manyar 21
          </h2>

          <p className="mt-4 text-slate-600">
            Struktur organisasi pengelola Bank Sampah Manyar 21
            yang bertugas dalam pengelolaan transaksi dan kegiatan lingkungan.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => (
            <div
              key={member.name}
              className="overflow-hidden rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="mx-auto mb-4 h-40 w-32 overflow-hidden rounded-2xl border border-slate-200">
                <img
                  src={member.image}
                  alt={member.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              <h3 className="text-center text-lg font-bold text-slate-900">
                {member.name}
              </h3>
              <p className="mt-1 text-center text-sm font-medium text-green-700">
                {member.role}
              </p>
              <p className="mt-2 text-center text-xs text-slate-500">
                Pengurus Bank Sampah Manyar 21
              </p>

              <p className="mt-2 text-center text-green-700 font-medium">
                {member.position}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Organization
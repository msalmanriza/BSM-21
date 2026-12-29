function About() {
  return (
    <section id="tentang" className="bg-slate-50 py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 md:grid-cols-2">
        <div>
          <p className="mb-3 font-semibold text-green-700">Tentang Kami</p>

          <h2 className="mb-5 text-3xl font-bold leading-tight text-slate-900 md:text-4xl">
            Gerakan warga untuk lingkungan yang lebih bersih dan bernilai.
          </h2>

          <div className="space-y-4 leading-relaxed text-slate-600">
            <p>
              Bank Sampah Manyar 21 terbentuk dari semangat warga dalam
              mengelola sampah rumah tangga agar tidak hanya menjadi limbah,
              tetapi juga memiliki nilai manfaat bagi masyarakat.
            </p>

            <p>
              Melalui kegiatan penimbangan sampah, pencatatan saldo, dan
              pencairan tahunan, Bank Sampah Manyar 21 membantu warga lebih
              peduli terhadap kebersihan lingkungan sekaligus memberikan nilai
              ekonomi dari sampah yang dikumpulkan.
            </p>

            <p>
              Kehadiran sistem informasi ini diharapkan membuat pengelolaan
              bank sampah menjadi lebih rapi, transparan, dan mudah dipantau
              oleh nasabah maupun pengurus.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-8 shadow-sm">
          <h3 className="mb-5 text-2xl font-bold text-slate-900">
            Fokus Pengelolaan BSM 21
          </h3>

          <div className="space-y-4 text-slate-600">
            <p>✓ Pencatatan transaksi setor sampah dilakukan oleh admin.</p>
            <p>✓ Nasabah dapat melihat saldo dan riwayat transaksi.</p>
            <p>✓ Pencairan saldo dilakukan setahun sekali seperti THR.</p>
            <p>✓ Informasi penting dapat dikirim melalui web dan WhatsApp.</p>
            <p>✓ Pengelolaan data dibuat lebih rapi dan transparan.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
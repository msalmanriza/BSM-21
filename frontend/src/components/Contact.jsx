import {
  FaWhatsapp,
  FaInstagram,
} from 'react-icons/fa'
import { MdEmail } from 'react-icons/md'
import { IoTimeOutline } from 'react-icons/io5'

const contacts = [
  {
    icon: <FaWhatsapp />,
    title: 'WhatsApp',
    value: '0816......',
    description: 'Hubungi pengurus untuk pendaftaran dan informasi kegiatan.',
    buttonText: 'Chat WhatsApp',
    link: 'https://wa.me/6281617743765',
  },
  {
    icon: <FaInstagram />,
    title: 'Instagram',
    value: '@banksampahmanyar21',
    description: 'Lihat dokumentasi dan informasi terbaru kegiatan BSM 21.',
    buttonText: 'Buka Instagram',
    link: 'https://instagram.com/banksampahmanyar21',
  },
  {
    icon: <MdEmail />,
    title: 'Email',
    value: 'banksampahmanyar21@gmail.com',
    description: 'Kirim pesan resmi atau kebutuhan administrasi.',
    buttonText: 'Kirim Email',
    link: 'mailto:banksampahmanyar21@gmail.com',
  },
  {
    icon: <IoTimeOutline />,
    title: 'Jam Operasional',
    value: 'Sabtu, 08.00 - 11.00 WIB',
    description: 'Datang sesuai jadwal untuk proses penimbangan sampah.',
    buttonText: 'Lihat Lokasi',
    link: '#maps',
  },
]

function Contact() {
  return (
    <section id="contact" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 text-center">
          <p className="mb-3 font-semibold text-green-700">Hubungi Kami</p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Terhubung dengan Bank Sampah Manyar 21
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-relaxed text-slate-600">
            Silakan hubungi pengurus BSM 21 untuk informasi pendaftaran nasabah,
            jadwal penimbangan, pencairan saldo, dan kegiatan lingkungan.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {contacts.map((item) => (
            <div
              key={item.title}
              className="
                rounded-3xl
                bg-white
                p-6
                shadow-sm
                transition-all
                duration-300
                hover:-translate-y-1
                hover:shadow-xl
                "
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-3xl text-green-700">
                {item.icon}
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 font-semibold text-green-700">
                {item.value}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>

              <a
                href={item.link}
                target={item.link.startsWith('http') ? '_blank' : undefined}
                rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="mt-5 inline-flex rounded-xl bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
              >
                {item.buttonText}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Contact
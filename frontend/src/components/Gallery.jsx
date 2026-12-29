import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'

function Gallery() {
  const [activities, setActivities] = useState([])

  useEffect(() => {
    fetchActivities()
  }, [])

  const fetchActivities = async () => {
    try {
      const response = await axios.get(
        'http://127.0.0.1:8000/documents/'
      )

      setActivities(response.data.data.slice(0, 6))
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <section className="bg-white py-20" id="dokumentasi">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <p className="mb-3 font-semibold text-green-700">
            Dokumentasi Kegiatan
          </p>

          <h2 className="text-3xl font-bold text-slate-900 md:text-4xl">
            Aktivitas Bank Sampah Manyar 21
          </h2>

          <p className="mt-4 text-slate-600">
            Dokumentasi kegiatan pengelolaan sampah dan aktivitas lingkungan
            bersama masyarakat.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {activities.map((activity) => (
            <Link
              to="/dokumen"
              key={activity.id}
              className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              <img
                src={`http://127.0.0.1:8000${activity.thumbnail}`}
                alt={activity.title}
                className="h-72 w-full object-cover"
              />

              <div className="flex flex-1 flex-col p-6">
                <h3 className="line-clamp-2 text-lg font-bold text-slate-900">
                  {activity.title}
                </h3>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {activity.description}
                </p>

                <span className="mt-auto pt-5 text-sm font-semibold text-green-700">
                  Lihat Dokumentasi ⮞
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/dokumen"
            className="inline-flex items-center gap-2 rounded-2xl bg-green-700 px-7 py-3 font-medium text-white transition hover:bg-green-800"
          >
            Lihat Semua Kegiatan
            <span>⮞</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

export default Gallery
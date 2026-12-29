import { useEffect, useState } from 'react'
import AdminLayout from '../../layouts/AdminLayout'
import axios from 'axios'

const wasteList = [
  { id: 1, name: 'Botol Plastik', price: 3000 },
  { id: 2, name: 'Kardus', price: 2500 },
  { id: 3, name: 'Kaleng', price: 4000 },
]

function AdminSetorSampah() {

  const [nasabahList, setNasabahList] = useState([])

  const [successMessage, setSuccessMessage] = useState('')
  const [selectedUser, setSelectedUser] = useState('')
  const [notes, setNotes] = useState('')
  const [wasteItems, setWasteItems] = useState([
    { wasteId: '', weight: '' },
  ])

  useEffect(() => {
    fetchNasabah()
  }, [])

  const fetchNasabah = async () => {
    try {
      const response = await axios.get(
  'http://127.0.0.1:8000/users/nasabah'
  )

      setNasabahList(response.data.data)
    } catch (error) {
      console.error(error)
    }
  }

  const handleAddWaste = () => {
    setWasteItems([...wasteItems, { wasteId: '', weight: '' }])
  }

  const handleRemoveWaste = (index) => {
    if (wasteItems.length === 1) return
    setWasteItems(wasteItems.filter((_, itemIndex) => itemIndex !== index))
  }

  const handleWasteChange = (index, field, value) => {
    const updatedItems = wasteItems.map((item, itemIndex) => {
      if (itemIndex === index) {
        return {
          ...item,
          [field]: value,
        }
      }

      return item
    })

    setWasteItems(updatedItems)
  }

  const getWastePrice = (wasteId) => {
    const waste = wasteList.find((item) => item.id === Number(wasteId))
    return waste ? waste.price : 0
  }

  const getWasteName = (wasteId) => {
    const waste = wasteList.find((item) => item.id === Number(wasteId))
    return waste ? waste.name : '-'
  }

  const grandTotal = wasteItems.reduce((total, item) => {
    const price = getWastePrice(item.wasteId)
    const weight = Number(item.weight) || 0
    return total + price * weight
  }, 0)

  const totalWeight = wasteItems.reduce((total, item) => {
    return total + (Number(item.weight) || 0)
  }, 0)

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!selectedUser) {
      alert('Pilih nasabah terlebih dahulu')
      return
    }

  try {
    const payload = {
      user_id: Number(selectedUser),
      notes: notes || '',
      items: wasteItems.map((item) => ({
        waste_type_id: Number(item.wasteId),
        weight: Number(item.weight),
      })),
    }

    await axios.post(
      'http://127.0.0.1:8000/transactions/',
      payload
    )

    setSuccessMessage(
      'Data berhasil disetor. Silakan cek halaman transaksi.'
    )

    setWasteItems([
      {
        wasteId: '',
        weight: '',
      },
    ])

    setSelectedUser('')
    setNotes('')

    setTimeout(() => {
      setSuccessMessage('')
    }, 3000)
  } catch (error) {
    console.error(error)

    alert('Gagal menyimpan transaksi')
  }
}

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Setor Sampah
        </h1>
        <p className="mt-1 text-slate-500">
          Input transaksi setor sampah nasabah secara manual oleh admin.
        </p>
      </div>

      {successMessage && (
        <div className="mb-6 rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-4 text-[#166534]">
          {successMessage}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Pilih Nasabah
              </label>
                <select
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-slate-700"
                >
                  <option value="">Pilih nasabah</option>

                  {nasabahList.map((item) => (
                    <option
                      key={item.id}
                      value={item.id}
                    >
                      {item.name}
                    </option>
                  ))}
                </select>
            </div>

            <div className="space-y-4">
              {wasteItems.map((item, index) => {
                const price = getWastePrice(item.wasteId)
                const subtotal = price * (Number(item.weight) || 0)

                return (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">
                        Sampah {index + 1}
                      </h3>

                      {wasteItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveWaste(index)}
                          className="rounded-lg bg-red-100 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-200"
                        >
                          Hapus
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 md:grid-cols-4">
                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Jenis Sampah
                        </label>
                        <select
                          value={item.wasteId}
                          onChange={(event) =>
                            handleWasteChange(index, 'wasteId', event.target.value)
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-700"
                        >
                          <option value="">Pilih sampah</option>
                          {wasteList.map((waste) => (
                            <option key={waste.id} value={waste.id}>
                              {waste.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Harga/Kg
                        </label>
                        <input
                          type="text"
                          value={`Rp ${price.toLocaleString('id-ID')}`}
                          readOnly
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-600 outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Berat/Kg
                        </label>
                        <input
                          type="number"
                          value={item.weight}
                          onChange={(event) =>
                            handleWasteChange(index, 'weight', event.target.value)
                          }
                          placeholder="Contoh: 5"
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-slate-700"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                          Subtotal
                        </label>
                        <input
                          type="text"
                          value={`Rp ${subtotal.toLocaleString('id-ID')}`}
                          readOnly
                          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <button
              type="button"
              onClick={handleAddWaste}
              className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-5 py-3 font-semibold text-[#14532D] hover:bg-[#DCFCE7]"
            >
              + Tambah Sampah
            </button>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Catatan
              </label>
              <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan tambahan jika diperlukan"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3"
                />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="rounded-xl bg-[#14532D] px-6 py-3 font-semibold text-white hover:bg-[#166534]"
              >
                Simpan Transaksi
              </button>
            </div>
          </form>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900">
            Ringkasan Setor
          </h2>

          <div className="mt-6 space-y-4">
            {wasteItems.map((item, index) => {
              const price = getWastePrice(item.wasteId)
              const weight = Number(item.weight) || 0
              const subtotal = price * weight

              return (
                <div
                  key={index}
                  className="rounded-2xl bg-slate-50 p-4"
                >
                  <p className="font-semibold text-slate-900">
                    {getWasteName(item.wasteId)}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {weight} Kg x Rp {price.toLocaleString('id-ID')}
                  </p>
                  <p className="mt-2 font-bold text-slate-900">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </p>
                </div>
              )
            })}

            <div className="border-t border-slate-200 pt-4">
              <div className="mb-3 flex justify-between text-sm">
                <span className="text-slate-500">Total Berat</span>
                <span className="font-semibold text-slate-900">
                  {totalWeight} Kg
                </span>
              </div>

              <p className="text-sm text-slate-500">Total Saldo</p>
              <h3 className="mt-2 text-3xl font-bold text-green-700">
                Rp {grandTotal.toLocaleString('id-ID')}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

export default AdminSetorSampah
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import './utils/apiAuth.js'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NasabahDashboard from './pages/dashboard/NasabahDashboard.jsx'
import RiwayatTransaksi from './pages/dashboard/RiwayatTransaksi.jsx'
import JenisSampah from './pages/dashboard/JenisSampah.jsx'
import ProfileSaya from './pages/dashboard/ProfileSaya.jsx'
import ChatAdmin from './pages/dashboard/ChatAdmin.jsx'
import Notifikasi from './pages/dashboard/Notifikasi.jsx'
import Dokumentasi from './pages/Dokumentasi.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AdminNasabah from './pages/admin/AdminNasabah.jsx'
import AdminJenisSampah from './pages/admin/AdminJenisSampah.jsx'
import AdminTransaksi from './pages/admin/AdminTransaksi.jsx'
import AdminSetorSampah from './pages/admin/AdminSetorSampah.jsx'
import AdminDokumenCMS from './pages/admin/AdminDokumenCMS.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute allowedRole="nasabah" />}>
            <Route path="/dashboard" element={<NasabahDashboard />} />
            <Route path="/dashboard/riwayat" element={<RiwayatTransaksi />} />
            <Route path="/dashboard/jenis-sampah" element={<JenisSampah />} />
            <Route path="/dashboard/profile" element={<ProfileSaya />} />
            <Route path="/dashboard/chat" element={<ChatAdmin />} />
            <Route path="/dashboard/notifikasi" element={<Notifikasi />} />
          </Route>

          <Route path="/dokumen" element={<Dokumentasi />} />

          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/nasabah" element={<AdminNasabah />} />
            <Route path="/admin/jenis-sampah" element={<AdminJenisSampah />} />
            <Route path="/admin/transaksi" element={<AdminTransaksi />} />
            <Route path="/admin/setor-sampah" element={<AdminSetorSampah />} />
            <Route path="/admin/dokumen" element={<AdminDokumenCMS />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)

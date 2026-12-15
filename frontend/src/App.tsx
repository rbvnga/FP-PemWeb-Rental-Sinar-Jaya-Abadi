
import { Route, Routes } from 'react-router-dom'

import RootRoute from './components/RootRoute'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'

import Forbidden from './pages/Forbidden'
import Landing from './pages/Landing'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import RentalDetail from './pages/RentalDetail'
import Daftar from './pages/Daftar'
import Dashboard from './pages/Dashboard'
import KendaraanDetail from './pages/KendaraanDetail'
import KendaraanList from './pages/KendaraanList'
import KategoriPage from './pages/Kategori'
import PelangganPage from './pages/Pelanggan'
import PenyewaanList from './pages/PenyewaanList'
import PenyewaanForm from './pages/PenyewaanForm'

export default function App() {
  return (
    <Routes>
      {/* Halaman publik */}
      <Route path="/beranda" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/daftar" element={<Daftar />} />
      <Route path="/403" element={<Forbidden />} />

      {/* Halaman utama:
          ADMIN -> Dashboard
          PELANGGAN / tamu -> Landing Page */}
      <Route element={<RootRoute />}>
        <Route path="/" element={<Dashboard />} />
      </Route>

      {/* Halaman yang membutuhkan login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/penyewaan" element={<PenyewaanList />} />
          <Route path="/penyewaan/baru" element={<PenyewaanForm />} />
          <Route path="/penyewaan/:id" element={<RentalDetail />} />
          <Route path="/penyewaan/:id/edit" element={<PenyewaanForm />} />

          <Route path="/kendaraan" element={<KendaraanList />} />
          <Route path="/kendaraan/:id" element={<KendaraanDetail />} />
        </Route>
      </Route>

      {/* Halaman khusus ADMIN */}
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/kategori" element={<KategoriPage />} />
          <Route path="/pelanggan" element={<PelangganPage />} />
        </Route>
      </Route>

      {/* Halaman tidak ditemukan */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

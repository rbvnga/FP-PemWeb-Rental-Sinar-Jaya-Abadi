import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Forbidden from './pages/Forbidden'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Placeholder from './pages/Placeholder'
import RentalDetail from './pages/RentalDetail'
import Daftar from './pages/Daftar'
import Dashboard from './pages/Dashboard'
import KendaraanDetail from './pages/KendaraanDetail'
import KendaraanForm from './pages/KendaraanForm'
import KendaraanList from './pages/KendaraanList'
import KategoriPage from './pages/Kategori'
import FormKategori from './pages/FormKategori'
import PelangganPage from './pages/Pelanggan'
import PenyewaanList from './pages/PenyewaanList'
import PenyewaanForm from './pages/PenyewaanForm'

export default function App() {
  return (
    <Routes>
      {/* Publik */}
      <Route path="/login" element={<Login />} />
      <Route path="/daftar" element={<Daftar />} />
      <Route path="/403" element={<Forbidden />} />

      {/* Harus login */}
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

      {/* Khusus admin */}
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/kendaraan/baru" element={<KendaraanForm />} />
          <Route path="/kendaraan/:id/edit" element={<KendaraanForm />} />
          <Route path="/kategori" element={<KategoriPage />} />
          <Route path="/kategori/baru" element={<FormKategori />} />
          <Route path="/kategori/:id/edit" element={<FormKategori />} />
          <Route path="/pelanggan" element={<PelangganPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Forbidden from './pages/Forbidden'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Placeholder from './pages/Placeholder'
import Daftar from './pages/Daftar'

<Route path="/daftar" element={<Daftar />} />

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
          <Route path="/penyewaan" element={<Placeholder title="Daftar Penyewaan" />} />
          <Route path="/penyewaan/baru" element={<Placeholder title="Form Penyewaan" />} />
          <Route path="/penyewaan/:id" element={<Placeholder title="Detail Penyewaan" />} />
          <Route path="/penyewaan/:id/edit" element={<Placeholder title="Edit Penyewaan" />} />
          <Route path="/kendaraan" element={<Placeholder title="Daftar Kendaraan" />} />
          <Route path="/kendaraan/:id" element={<Placeholder title="Detail Kendaraan" />} />
        </Route>
      </Route>

      {/* Khusus admin */}
      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Placeholder title="Dashboard" />} />
          <Route path="/kendaraan/baru" element={<Placeholder title="Form Kendaraan" />} />
          <Route path="/kendaraan/:id/edit" element={<Placeholder title="Edit Kendaraan" />} />
          <Route path="/kategori" element={<Placeholder title="Daftar Kategori" />} />
          <Route path="/kategori/baru" element={<Placeholder title="Form Kategori" />} />
          <Route path="/kategori/:id/edit" element={<Placeholder title="Edit Kategori" />} />
          <Route path="/pelanggan" element={<Placeholder title="Daftar Pelanggan" />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
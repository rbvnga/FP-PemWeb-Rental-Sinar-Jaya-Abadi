import Landing from '../pages/Landing'
import Layout from './Layout'
import Loading from './Loading'
import { useAuth } from '../context/AuthContext'

export default function RootRoute() {
  const { user, loading } = useAuth()

  if (loading) return <Loading />

  if (user?.role === 'ADMIN') {
    return <Layout />
  }

  return <Landing />
}

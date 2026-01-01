import { Outlet } from 'react-router-dom'
import Header from '../components/Layout/Header'
import Sidebar from '../components/Layout/Sidebar'
import Footer from '../components/Layout/Footer'

export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 bg-white">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  )
}

import { Outlet } from 'react-router-dom'
import { Sidebar } from '../dashboard/Sidebar'
import { Header } from '../dashboard/Header'

export function Layout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <div className="md:pl-64">
        <Header />
        <main className="py-6 px-4 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
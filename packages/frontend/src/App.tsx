import { Routes, Route, Link, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import BillList from './pages/BillList'
import BillDetail from './pages/BillDetail'
import Criteria from './pages/Criteria'

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-red-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 font-bold text-xl">
              <span className="text-2xl">🍁</span>
              <span>Canada Bill Tracker</span>
            </Link>
            <div className="flex gap-6">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `hover:text-red-200 transition-colors ${isActive ? 'text-white font-semibold' : 'text-red-100'}`
                }
              >
                Dashboard
              </NavLink>
              <NavLink
                to="/bills"
                className={({ isActive }) =>
                  `hover:text-red-200 transition-colors ${isActive ? 'text-white font-semibold' : 'text-red-100'}`
                }
              >
                Bills
              </NavLink>
              <NavLink
                to="/criteria"
                className={({ isActive }) =>
                  `hover:text-red-200 transition-colors ${isActive ? 'text-white font-semibold' : 'text-red-100'}`
                }
              >
                Criteria
              </NavLink>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/bills" element={<BillList />} />
          <Route path="/bills/:id" element={<BillDetail />} />
          <Route path="/criteria" element={<Criteria />} />
        </Routes>
      </main>

      <footer className="bg-gray-800 text-gray-400 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>Data sourced from LEGISinfo &amp; OpenParliament.ca</p>
          <p className="mt-1">AI evaluations powered by Claude</p>
        </div>
      </footer>
    </div>
  )
}

export default App

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700 hover:text-white'
    }`;

  return (
    <nav className="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
        <Link to="/" className="text-indigo-400 font-bold text-lg tracking-tight">
          myPokeBank
        </Link>

        <div className="flex items-center gap-1">
          {user ? (
            <>
              <NavLink to="/sets" className={linkClass}>Sets</NavLink>
              <NavLink to="/collection" className={linkClass}>Collection</NavLink>
              <NavLink to="/marketplace" className={linkClass}>Marketplace</NavLink>
              <NavLink to="/inventory" className={linkClass}>Inventory</NavLink>
              <NavLink to="/scan" className={linkClass}>Scan</NavLink>
              <div className="ml-3 flex items-center gap-2">
                <span className="text-slate-400 text-sm">{user.username}</span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 text-sm bg-slate-700 hover:bg-slate-600 rounded-md text-slate-300 transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <Link
                to="/register"
                className="ml-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-md transition-colors"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/Button';
import { LogOut, User as UserIcon, Zap } from 'lucide-react';

export function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isHomePage = location.pathname === '/';

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link 
              to={user ? (user.role === 'admin' ? '/admin' : '/quiz') : '/'} 
              className="flex-shrink-0 flex items-center gap-1.5 sm:gap-2 group"
            >
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-1 sm:p-1.5 rounded-lg text-white shadow-sm group-hover:shadow transition-shadow">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="text-xl flex-shrink sm:text-2xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                Quiz Application
              </span>
            </Link>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-3">
            {!user ? (
              <>
                {isHomePage ? (
                  <>
                    <Link to="/user" className="cursor-pointer">
                      <Button variant="ghost" size="sm" className="px-2 sm:px-3 cursor-pointer">User</Button>
                    </Link>
                    <Link to="/admin" className="cursor-pointer">
                      <Button variant="ghost" size="sm" className="px-2 sm:px-3 cursor-pointer">Admin</Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="cursor-pointer">
                      <Button variant="outline" size="sm" className="px-2 sm:px-3 cursor-pointer">Login</Button>
                    </Link>
                    <Link to="/signup" className="cursor-pointer">
                      <Button variant="primary" size="sm" className="px-2 sm:px-3 cursor-pointer">Signup</Button>
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                {isAdmin ? (
                  <span className="text-blue-700 bg-blue-50 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border border-blue-200">
                    Admin Portal
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5 sm:gap-2 text-gray-700">
                    <div className="bg-gray-100 p-1 sm:p-1.5 rounded-full">
                      <UserIcon className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600" />
                    </div>
                    <span className="font-medium text-sm sm:text-base hidden sm:inline-block">
                      {user.name || user.email}
                    </span>
                  </div>
                )}
                <div className="w-px h-5 sm:h-6 bg-gray-200 mx-1 sm:mx-2"></div>
                <Button variant="ghost" size="sm" className="px-2 sm:px-3 text-gray-600 hover:text-red-600 hover:bg-red-50" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline-block">Logout</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

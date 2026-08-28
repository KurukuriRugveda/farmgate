import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { LogOut, LayoutDashboard, Sprout, TrendingUp, Bell } from 'lucide-react';
import axios from 'axios';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  useEffect(() => {
    if (user) {
      const fetchNotifications = async () => {
        try {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data } = await axios.get(`${API_URL}/api/notifications`, config);
          setNotifications(data);
        } catch (error) {
          console.error("Failed to fetch notifications", error);
        }
      };
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user, API_URL]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id) => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${API_URL}/api/notifications/${id}/read`, {}, config);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      await axios.put(`${API_URL}/api/notifications/read-all`, {}, config);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-2xl font-extrabold text-green-700 flex items-center gap-2">
          <Sprout size={28} />
          FarmGate <span className="text-gray-800">Intelligence</span>
        </Link>
        <div>
          {user ? (
            <div className="flex items-center gap-6">
              <span className="hidden md:inline-block text-sm font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                {user.role}
              </span>
              <Link to="/" className="text-gray-600 hover:text-green-600 font-medium flex items-center gap-1.5 transition">
                <LayoutDashboard size={18} />
                Dashboard
              </Link>
              <Link to="/market-insights" className="text-gray-600 hover:text-green-600 font-medium flex items-center gap-1.5 transition">
                <TrendingUp size={18} />
                Market Insights
              </Link>

              {/* Notification Bell */}
              <div className="relative">
                <button 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="text-gray-600 hover:text-green-600 transition relative flex items-center mt-1"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-4 w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-100 px-4 py-3 flex justify-between items-center">
                      <h3 className="font-bold text-gray-800">Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllAsRead} className="text-xs text-green-600 hover:text-green-800 font-semibold">Mark all read</button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="text-sm text-gray-500 p-4 text-center">No notifications yet.</p>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n._id} 
                            onClick={() => !n.read && handleMarkAsRead(n._id)}
                            className={`p-4 border-b border-gray-50 cursor-pointer transition hover:bg-gray-50 ${!n.read ? 'bg-green-50/30' : ''}`}
                          >
                            <div className="flex gap-3">
                              <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? 'bg-green-500' : 'bg-transparent'}`}></div>
                              <div>
                                <p className={`text-sm ${!n.read ? 'text-gray-900 font-semibold' : 'text-gray-600'}`}>{n.message}</p>
                                <span className="text-[10px] text-gray-400 mt-1 block">{new Date(n.createdAt).toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleLogout} 
                className="text-red-500 hover:text-red-700 font-medium flex items-center gap-1.5 transition"
              >
                <LogOut size={18} />
                <span className="hidden md:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-gray-600 hover:text-green-600 font-medium transition">Login</Link>
              <Link to="/register" className="bg-green-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-green-700 shadow-sm transition">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

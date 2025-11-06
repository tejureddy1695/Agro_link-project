import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Users,
  BarChart3,
  Shield,
  LogOut,
  UserCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Bell,
  User,
  MessageSquare,
  Star
} from 'lucide-react';
import AdminOverview from './admin/AdminOverview';
import UserManagement from './admin/UserManagement';
import ProductManagement from './admin/ProductManagement';
import ReviewManagement from './admin/ReviewManagement';
import Analytics from './admin/Analytics';

const AdminDashboard = ({ userData }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [adminData, setAdminData] = useState(null);

  useEffect(() => {
    // Check if current user is admin
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (currentUser && currentUser.role === 'admin' && currentUser.userData) {
      setAdminData(currentUser.userData);
    } else {
      // Redirect to home if not admin
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    navigate('/');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview />;
      case 'users':
        return <UserManagement />;
      case 'products':
        return <ProductManagement />;
      case 'reviews':
        return <ReviewManagement />;
      case 'analytics':
        return <Analytics />;
      default:
        return <AdminOverview />;
    }
  };

  if (!adminData) return null;

  return ( 
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800">AgroLink Admin</h1>
          <p className="text-sm text-gray-500">Welcome back, {adminData.name}</p>
        </div>

        <nav className="p-4 space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === 'overview'
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" />
            Dashboard
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === 'users'
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Users className="w-5 h-5 mr-3" />
            User Management
          </button>

          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === 'products'
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Package className="w-5 h-5 mr-3" />
            Product Management
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === 'reviews'
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Shield className="w-5 h-5 mr-3" />
            Review Moderation
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center w-full px-4 py-3 rounded-lg text-left transition-colors ${
              activeTab === 'analytics'
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <BarChart3 className="w-5 h-5 mr-3" />
            Analytics
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-red-600 rounded-lg hover:bg-red-50"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="pl-64">
        <header className="bg-white shadow-sm">
          <div className="px-8 py-4 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'users' && 'User Management'}
              {activeTab === 'products' && 'Product Management'}
              {activeTab === 'reviews' && 'Review Moderation'}
              {activeTab === 'analytics' && 'Analytics'}
            </h2>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button className="p-2 text-gray-500 hover:text-gray-700">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-sm font-medium text-gray-700">{adminData.name}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8">
          {renderTabContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;

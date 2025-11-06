import {
  Users,
  Package,
  Star,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  Clock,
  UserCheck,
  Eye
} from 'lucide-react';
import { useEffect, useState } from 'react';

const StatCard = ({ icon: Icon, title, value, change, isIncrease, className = '' }) => {
  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${className}`}>
      <div className="flex justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
          <div className={`mt-2 flex items-center text-sm ${isIncrease ? 'text-green-600' : 'text-red-600'}`}>
            {isIncrease ? (
              <TrendingUp className="w-4 h-4 mr-1" />
            ) : (
              <TrendingUp className="w-4 h-4 mr-1 transform rotate-180" />
            )}
            <span>{change}% from last month</span>
          </div>
        </div>
        <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
      </div>
    </div>
  );
};

const RecentActivityItem = ({ type, title, description, time, status }) => {
  const getStatusIcon = () => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'approved':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="flex items-start space-x-3 p-4 bg-white rounded-lg border border-gray-100">
      <div className="flex-shrink-0">
        {getStatusIcon()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-500">{description}</p>
        <p className="text-xs text-gray-400 mt-1">{time}</p>
      </div>
    </div>
  );
};

const AdminOverview = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalReviews: 0,
    revenue: 0,
    pendingApprovals: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    loadStats();
    loadRecentActivity();
  }, []);

  const loadStats = () => {
    // Load users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const buyers = users.filter(u => u.role === 'buyer');
    const farmers = users.filter(u => u.role === 'farmer');

    // Load products
    const products = JSON.parse(localStorage.getItem('products') || '[]');

    // Load orders
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');

    // Load reviews
    const reviews = JSON.parse(localStorage.getItem('product_reviews') || '[]');

    // Calculate revenue
    const completedOrders = orders.filter(o => o.status === 'delivered');
    const revenue = completedOrders.reduce((sum, order) => sum + order.total, 0);

    // Count pending items
    const pendingProducts = products.filter(p => p.status === 'pending');
    const pendingOrders = orders.filter(o => o.status === 'pending');

    setStats({
      totalUsers: users.length,
      totalProducts: products.length,
      totalOrders: orders.length,
      totalReviews: reviews.length,
      revenue,
      pendingApprovals: pendingProducts.length + pendingOrders.length
    });
  };

  const loadRecentActivity = () => {
    // Load recent orders and product additions
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const products = JSON.parse(localStorage.getItem('products') || '[]');

    const recentOrders = orders.slice(0, 3).map(order => ({
      type: 'order',
      title: `New Order #${order.id}`,
      description: `₹${order.total} from ${order.buyerName}`,
      time: new Date(order.createdAt).toLocaleString(),
      status: order.status
    }));

    const recentProducts = products.slice(0, 2).map(product => ({
      type: 'product',
      title: `New Product Added`,
      description: `${product.name} by ${product.farmerName}`,
      time: new Date(product.createdAt || Date.now()).toLocaleString(),
      status: 'approved'
    }));

    setRecentActivity([...recentOrders, ...recentProducts].sort((a, b) =>
      new Date(b.time) - new Date(a.time)
    ).slice(0, 5));
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          title="Total Users"
          value={stats.totalUsers}
          change={12}
          isIncrease={true}
        />
        <StatCard
          icon={Package}
          title="Total Products"
          value={stats.totalProducts}
          change={8}
          isIncrease={true}
        />
        <StatCard
          icon={ShoppingCart}
          title="Total Orders"
          value={stats.totalOrders}
          change={15}
          isIncrease={true}
        />
        <StatCard
          icon={Star}
          title="Total Reviews"
          value={stats.totalReviews}
          change={22}
          isIncrease={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Card */}
        <StatCard
          icon={DollarSign}
          title="Total Revenue"
          value={`₹${stats.revenue.toLocaleString()}`}
          change={18}
          isIncrease={true}
          className="lg:col-span-2"
        />

        {/* Pending Approvals */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Pending Approvals</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{stats.pendingApprovals}</p>
              <p className="mt-2 text-sm text-yellow-600">Requires attention</p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-yellow-50 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors">
              <UserCheck className="w-5 h-5 mr-3" />
              Approve Pending Users
            </button>
            <button className="w-full flex items-center px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors">
              <Package className="w-5 h-5 mr-3" />
              Review New Products
            </button>
            <button className="w-full flex items-center px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors">
              <Star className="w-5 h-5 mr-3" />
              Moderate Reviews
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <RecentActivityItem key={index} {...activity} />
            ))
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Eye className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No recent activity</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;

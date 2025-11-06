import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Package,
  DollarSign,
  ShoppingCart,
  Star,
  Calendar,
  Eye,
  Activity
} from 'lucide-react';
import { useEffect, useState } from 'react';

const StatCard = ({ icon: Icon, title, value, change, isIncrease, className = '' }) => {
  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-100 ${className}`}>
      <div className="flex justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold text-gray-900">{value}</p>
          {change !== undefined && (
            <div className={`mt-2 flex items-center text-sm ${isIncrease ? 'text-green-600' : 'text-red-600'}`}>
              {isIncrease ? (
                <TrendingUp className="w-4 h-4 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-1" />
              )}
              <span>{Math.abs(change)}% from last month</span>
            </div>
          )}
        </div>
        <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
      </div>
    </div>
  );
};

const ChartBar = ({ data, title, color = 'blue' }) => {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">{title}</h3>
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{item.label}</span>
            <div className="flex items-center space-x-3">
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${color === 'blue' ? 'bg-blue-500' : color === 'green' ? 'bg-green-500' : 'bg-purple-500'}`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.value}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Analytics = () => {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    overview: {
      totalUsers: 0,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
      totalReviews: 0,
      growth: {
        users: 0,
        products: 0,
        orders: 0,
        revenue: 0
      }
    },
    topProducts: [],
    topFarmers: [],
    recentOrders: [],
    monthlyData: []
  });

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = () => {
    // Load users from localStorage (same pattern as UserManagement)
    const allKeys = Object.keys(localStorage);
    const loadedUsers = [];
    
    allKeys.forEach(key => {
      if (key.startsWith('farmer_') || key.startsWith('buyer_')) {
        try {
          const userData = JSON.parse(localStorage.getItem(key));
          if (userData && userData.email) {
            loadedUsers.push({
              ...userData,
              id: key,
              role: key.startsWith('farmer_') ? 'farmer' : 'buyer',
              status: 'active',
              isVerified: true,
              createdAt: userData.createdAt || new Date().toISOString(),
              lastActive: userData.lastActive || new Date().toISOString()
            });
          }
        } catch (e) {
          console.warn(`Error parsing user data for key ${key}:`, e);
        }
      }
    });

    setUsers(loadedUsers);

    // Load products
    const products = JSON.parse(localStorage.getItem('products') || '[]');

    // Load orders
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');

    // Load reviews
    const reviews = JSON.parse(localStorage.getItem('product_reviews') || '[]');

    // Calculate analytics based on loaded data
    const totalUsers = loadedUsers.length;
    const totalFarmers = loadedUsers.filter(u => u.role === 'farmer').length;
    const totalBuyers = loadedUsers.filter(u => u.role === 'buyer').length;

    // Calculate revenue
    const completedOrders = orders.filter(o => o.status === 'delivered');
    const revenue = completedOrders.reduce((sum, order) => sum + order.total, 0);

    // Calculate growth (mock data for demo)
    const lastMonthUsers = Math.floor(users.length * 0.85);
    const lastMonthProducts = Math.floor(products.length * 0.9);
    const lastMonthOrders = Math.floor(orders.length * 0.8);
    const lastMonthRevenue = Math.floor(revenue * 0.75);

    // Top products by order count
    const productOrderCounts = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        productOrderCounts[item.product.id] = (productOrderCounts[item.product.id] || 0) + item.quantity;
      });
    });

    const topProducts = Object.entries(productOrderCounts)
      .map(([productId, count]) => {
        const product = products.find(p => p.id === productId);
        return { name: product?.name || 'Unknown', value: count };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Top farmers by product count
    const farmerProductCounts = {};
    products.forEach(product => {
      farmerProductCounts[product.farmerEmail] = (farmerProductCounts[product.farmerEmail] || 0) + 1;
    });

    const topFarmers = Object.entries(farmerProductCounts)
      .map(([farmerEmail, count]) => {
        const farmer = users.find(u => u.email === farmerEmail && u.role === 'farmer');
        return { name: farmer?.name || 'Unknown Farmer', value: count };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    // Recent orders for chart
    const monthlyOrders = {};
    orders.forEach(order => {
      const month = new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      monthlyOrders[month] = (monthlyOrders[month] || 0) + 1;
    });

    const monthlyData = Object.entries(monthlyOrders)
      .map(([month, count]) => ({ label: month, value: count }))
      .sort((a, b) => new Date(a.label) - new Date(b.label))
      .slice(-6); // Last 6 months

    setAnalytics({
      overview: {
        totalUsers: users.length,
        totalProducts: products.length,
        totalOrders: orders.length,
        totalRevenue: revenue,
        totalReviews: reviews.length,
        growth: {
          users: lastMonthUsers > 0 ? Math.round(((users.length - lastMonthUsers) / lastMonthUsers) * 100) : 0,
          products: lastMonthProducts > 0 ? Math.round(((products.length - lastMonthProducts) / lastMonthProducts) * 100) : 0,
          orders: lastMonthOrders > 0 ? Math.round(((orders.length - lastMonthOrders) / lastMonthOrders) * 100) : 0,
          revenue: lastMonthRevenue > 0 ? Math.round(((revenue - lastMonthRevenue) / lastMonthRevenue) * 100) : 0
        }
      },
      topProducts,
      topFarmers,
      monthlyData
    });
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={Users}
          title="Total Users"
          value={analytics.overview.totalUsers}
          change={analytics.overview.growth.users}
          isIncrease={analytics.overview.growth.users >= 0}
        />
        <StatCard
          icon={Package}
          title="Total Products"
          value={analytics.overview.totalProducts}
          change={analytics.overview.growth.products}
          isIncrease={analytics.overview.growth.products >= 0}
        />
        <StatCard
          icon={ShoppingCart}
          title="Total Orders"
          value={analytics.overview.totalOrders}
          change={analytics.overview.growth.orders}
          isIncrease={analytics.overview.growth.orders >= 0}
        />
        <StatCard
          icon={Star}
          title="Total Reviews"
          value={analytics.overview.totalReviews}
          change={15}
          isIncrease={true}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Card */}
        <StatCard
          icon={DollarSign}
          title="Total Revenue"
          value={`₹${analytics.overview.totalRevenue.toLocaleString()}`}
          change={analytics.overview.growth.revenue}
          isIncrease={analytics.overview.growth.revenue >= 0}
          className="lg:col-span-2"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Orders */}
        <ChartBar
          data={analytics.monthlyData}
          title="Orders by Month"
          color="blue"
        />

        {/* Top Products */}
        <ChartBar
          data={analytics.topProducts}
          title="Top Products by Orders"
          color="green"
        />
      </div>

      {/* Top Farmers */}
      <ChartBar
        data={analytics.topFarmers}
        title="Top Farmers by Products"
        color="purple"
      />

      {/* Additional Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Avg. Order Value</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                ₹{analytics.overview.totalOrders > 0
                  ? Math.round(analytics.overview.totalRevenue / analytics.overview.totalOrders)
                  : 0
                }
              </p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-green-50 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Products per Farmer</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {analytics.overview.totalProducts > 0 && users.filter(u => u.role === 'farmer').length > 0
                  ? Math.round(analytics.overview.totalProducts / users.filter(u => u.role === 'farmer').length)
                  : 0
                }
              </p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-blue-50 flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Reviews per Product</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">
                {analytics.overview.totalProducts > 0
                  ? Math.round(analytics.overview.totalReviews / analytics.overview.totalProducts * 10) / 10
                  : 0
                }
              </p>
            </div>
            <div className="h-12 w-12 rounded-lg bg-purple-50 flex items-center justify-center">
              <Star className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

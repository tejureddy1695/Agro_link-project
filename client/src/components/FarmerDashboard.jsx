import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Sprout, LogOut, Edit2, Save, X, Package, TrendingUp, Users, Settings, CloudRain } from 'lucide-react';
import AddProduct from './AddProduct';
import MyProducts from './MyProducts';
import FarmerOrders from './FarmerOrders';
import WeatherAlert from './WeatherAlert';
import { useAuth } from '../context/AuthContext';

const FarmerDashboard = () => {
  const { currentUser, updateUser, logout } = useAuth();
  const userData = currentUser || {};
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [productCount, setProductCount] = useState(0);
  
  // Profile data state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    acres: 0,
    cropsGrown: [],
    farmingExperience: 0
  });
  
  const [tempProfileData, setTempProfileData] = useState({ ...profileData });

  // Update profile data when user data changes
  useEffect(() => {
    if (userData) {
      // First try to get the most complete user data
      const userFromLocalStorage = JSON.parse(localStorage.getItem('user') || '{}');
      
      // Merge data from different sources with priority to the most recent
      const updatedProfile = {
        name: userData.name || userFromLocalStorage.name || '',
        email: userData.email || userFromLocalStorage.email || '',
        phone: userData.phone || userFromLocalStorage.phone || '',
        location: userData.location || userFromLocalStorage.location || '',
        acres: userData.acres || userFromLocalStorage.acres || 0,
        cropsGrown: userData.cropsGrown || userFromLocalStorage.cropsGrown || [],
        farmingExperience: userData.farmingExperience || userFromLocalStorage.farmingExperience || 0,
        role: userData.role || userFromLocalStorage.role || '',
        language: userData.language || userFromLocalStorage.language || 'english',
        // Include any other fields
        ...userFromLocalStorage,
        ...userData // currentUser takes precedence
      };
      
      // Update both state variables
      setProfileData(updatedProfile);
      setTempProfileData(updatedProfile);
      
      // Also save to localStorage for persistence
      localStorage.setItem('user', JSON.stringify(updatedProfile));
      
      // If phone, location, or acres is missing, try to fetch from server
      if ((!updatedProfile.phone || !updatedProfile.location || !updatedProfile.acres) && updatedProfile.id) {
        import('../services/authService').then(module => {
          module.default.getProfile().then(fullUser => {
            if (fullUser) {
              setProfileData(fullUser);
              setTempProfileData(fullUser);
            }
          });
        });
      }
    }
  }, [userData]);

  useEffect(() => {
    // Load initial data
    loadProductCount();
    
    // Load user data from localStorage if available
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (savedUser && Object.keys(savedUser).length > 0) {
      setProfileData(savedUser);
      setTempProfileData(savedUser);
      
      // If data is incomplete, fetch from server
      if ((!savedUser.phone || !savedUser.location || !savedUser.acres) && savedUser.id) {
        import('../services/authService').then(module => {
          module.default.getProfile().then(fullUser => {
            if (fullUser) {
              setProfileData(fullUser);
              setTempProfileData(fullUser);
            }
          });
        });
      }
    }
  }, []);

  const loadProductCount = () => {
    const allProducts = JSON.parse(localStorage.getItem('products') || '[]');
    const myProducts = allProducts.filter(p => p.farmerEmail === (userData?.email || profileData?.email));
    setProductCount(myProducts.length);
  };

  const handleProductAdded = () => {
    loadProductCount();
    setActiveTab('my-products');
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  const handleEditProfile = () => {
    setIsEditingProfile(true);
    setTempProfileData({ ...profileData });
  };

  const handleCancelEdit = () => {
    setIsEditingProfile(false);
    setTempProfileData({ ...profileData });
  };

  const handleSaveProfile = async () => {
    try {
      // Update local state
      const updatedProfile = { ...tempProfileData };
      setProfileData(updatedProfile);
      
      // Save to localStorage
      localStorage.setItem('user', JSON.stringify(updatedProfile));
      
      // Update the user data in the authentication context
      if (updateUser) {
        await updateUser(updatedProfile);
      }
      
      setIsEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTempProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Welcome, {profileData.name}!</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stats Cards */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Land</p>
              <p className="text-3xl font-bold mt-1">{profileData.acres || 0}</p>
              <p className="text-green-100 text-sm mt-1">Acres</p>
            </div>
            <Sprout className="w-12 h-12 text-green-100" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Active Listings</p>
              <p className="text-3xl font-bold mt-1">{productCount}</p>
              <p className="text-blue-100 text-sm mt-1">Products</p>
            </div>
            <Package className="w-12 h-12 text-blue-100" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Total Buyers</p>
              <p className="text-3xl font-bold mt-1">0</p>
              <p className="text-purple-100 text-sm mt-1">Connected</p>
            </div>
            <Users className="w-12 h-12 text-purple-100" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => setActiveTab('add-product')}
            className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg border-2 border-green-200 transition-all"
          >
            <Package className="w-6 h-6 text-green-600" />
            <div className="text-left">
              <p className="font-semibold text-gray-800">Add Product</p>
              <p className="text-sm text-gray-600">List new produce for sale</p>
            </div>
          </button>
          <button 
            onClick={() => setActiveTab('my-products')}
            className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-all"
          >
            <TrendingUp className="w-6 h-6 text-blue-600" />
            <div className="text-left">
              <p className="font-semibold text-gray-800">My Products</p>
              <p className="text-sm text-gray-600">View and manage listings</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Your Profile</h2>
        {!isEditingProfile && (
          <button
            onClick={handleEditProfile}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        )}
        {isEditingProfile && (
          <div className="flex gap-2">
            <button
              onClick={handleSaveProfile}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleCancelEdit}
              className="flex items-center gap-2 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-all"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-200">
        <div className="flex items-center gap-6 mb-8 pb-6 border-b border-gray-200">
          <div className="relative group">
            {profileData.profilePicture ? (
              <img
                src={profileData.profilePicture}
                alt={profileData.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-green-500"
              />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {profileData.name.charAt(0).toUpperCase()}
              </div>
            )}
            {isEditingProfile && (
              <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                <span className="text-white text-xs">Change</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setTempProfileData(prev => ({ ...prev, profilePicture: reader.result }));
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </label>
            )}
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">{profileData.name}</h3>
            <p className="text-gray-600">Farmer</p>
            <p className="text-sm text-gray-500 mt-1">{profileData.location}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="inline w-4 h-4 mr-2 text-gray-500" />
              Full Name
            </label>
            {isEditingProfile ? (
              <input
                type="text"
                name="name"
                value={tempProfileData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
              />
            ) : (
              <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.name}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline w-4 h-4 mr-2 text-gray-500" />
              Email Address
            </label>
            <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.email}</p>
            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="inline w-4 h-4 mr-2 text-gray-500" />
              Phone Number
            </label>
            {isEditingProfile ? (
              <input
                type="tel"
                name="phone"
                value={tempProfileData.phone}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
              />
            ) : (
              <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.phone}</p>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="inline w-4 h-4 mr-2 text-gray-500" />
              Location
            </label>
            {isEditingProfile ? (
              <input
                type="text"
                name="location"
                value={tempProfileData.location}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
              />
            ) : (
              <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.location}</p>
            )}
          </div>

          {/* Land Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Sprout className="inline w-4 h-4 mr-2 text-gray-500" />
              Land Area (Acres)
            </label>
            {isEditingProfile ? (
              <input
                type="number"
                name="acres"
                value={tempProfileData.acres}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
                step="0.01"
              />
            ) : (
              <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.acres || 0} acres</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sprout className="w-8 h-8 text-green-600" />
              <h1 className="text-2xl font-bold text-gray-800">AgroLink - Farmer Portal</h1>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-8">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'overview'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('add-product')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'add-product'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Add Product
            </button>
            <button
              onClick={() => setActiveTab('my-products')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'my-products'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Products
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'orders'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('weather')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'weather'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Weather Alerts
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'profile'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Profile
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'add-product' && <AddProduct farmerEmail={userData?.email || profileData?.email} onProductAdded={handleProductAdded} />}
        {activeTab === 'my-products' && <MyProducts farmerEmail={userData?.email || profileData?.email} />}
        {activeTab === 'orders' && <FarmerOrders farmerEmail={userData?.email || profileData?.email} />}
        {activeTab === 'weather' && <WeatherAlert farmerEmail={userData?.email || profileData?.email} location={profileData.location} />}
        {activeTab === 'profile' && renderProfile()}
      </main>
    </div>
  );
};

export default FarmerDashboard;

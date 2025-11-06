import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, ShoppingCart, LogOut, Edit2, Save, X, Package, Search, Heart, Settings } from 'lucide-react';
import BrowseProducts from './BrowseProducts';
import ShoppingCartComponent from './ShoppingCart';
import Checkout from './Checkout';
import BuyerOrders from './BuyerOrders';
import WishlistManager from './WishlistManager';
import { getCart, addToCart, updateCartItem, removeFromCart, clearCart } from '../services/cartService';
import { useAuth } from '../context/AuthContext';

const BuyerDashboard = () => {
  const { currentUser, updateUser, logout } = useAuth();
  const userData = currentUser || {};
  
  // State for UI
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [availableProductsCount, setAvailableProductsCount] = useState(0);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [cartUpdateTrigger, setCartUpdateTrigger] = useState(0);
  
  // Profile data state
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    location: ''
  });
  
  // Temporary profile data for editing
  const [tempProfileData, setTempProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    location: ''
  });
  
  // Fetch available products count
  const fetchProductsCount = async () => {
    try {
      console.log('Fetching products count...');
      const response = await fetch('http://localhost:5000/api/products');
      if (response.ok) {
        const data = await response.json();
        console.log('Products count response:', { success: data.success, count: data.count });
        if (data && data.success) {
          const count = data.count || (Array.isArray(data.data) ? data.data.length : 0);
          console.log('Setting available products count to:', count);
          setAvailableProductsCount(count);
        }
      } else {
        console.error('Failed to fetch products count:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching products count:', error);
    }
  };
  
  // Function to refresh the products count
  const refreshProductsCount = async () => {
    console.log('Refreshing products count...');
    await fetchProductsCount();
  };

  // Initial product count fetch with delay and set up refresh interval
  useEffect(() => {
    // Initial fetch with delay to ensure all updates are processed
    const timer = setTimeout(() => {
      fetchProductsCount();
    }, 1000); // 1 second delay
    
    // Set up refresh interval (every 30 seconds)
    const intervalId = setInterval(fetchProductsCount, 30000);
    
    // Clean up interval and timeout on component unmount
    return () => {
      clearInterval(intervalId);
      clearTimeout(timer);
    };
  }, []);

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
        location: userData.location || userFromLocalStorage.location || ''
      };
      
      // Update both state variables
      setProfileData(updatedProfile);
      setTempProfileData(updatedProfile);
      
      // Also save to localStorage for persistence
      localStorage.setItem('user', JSON.stringify(updatedProfile));
      
      // If phone or location is missing, try to get it from the registration data
      // This handles cases where the user was registered before we added these fields to login response
      if ((!updatedProfile.phone || !updatedProfile.location) && userFromLocalStorage) {
        console.log('Profile data:', updatedProfile);
        console.log('Missing fields - phone:', !updatedProfile.phone, 'location:', !updatedProfile.location);
      }
    }
  }, [userData]);

  useEffect(() => {
    if (userData?.email) {
      console.log('Initializing dashboard for user:', userData.email);
      // Load initial data
      loadProductsCount();
      loadCart();
      loadWishlist();

      // Set up interval to refresh cart
      const interval = setInterval(loadCart, 1000);
      return () => clearInterval(interval);
    }
    
    // Load user data from localStorage if available
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (savedUser && Object.keys(savedUser).length > 0) {
      setProfileData(savedUser);
      setTempProfileData(savedUser);
      
      // If phone or location is missing, try to fetch from server
      if ((!savedUser.phone || !savedUser.location) && savedUser.id) {
        // Import authService dynamically to avoid circular dependency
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

    // Refresh product count periodically
    const interval = setInterval(() => {
      loadProductsCount();
    }, 5000); // Refresh every 5 seconds
    
    return () => clearInterval(interval);
  }, []);

  // Refresh product count when switching to overview or browse-products tab
  useEffect(() => {
    if (activeTab === 'overview' || activeTab === 'browse-products') {
      loadProductsCount();
    }
  }, [activeTab]);

  const loadProductsCount = () => {
    try {
      // Get product index
      const productIndex = JSON.parse(localStorage.getItem('product_index') || '[]');
      
      // Load each product individually and count available ones
      let availableCount = 0;
      for (const item of productIndex) {
        try {
          const productData = localStorage.getItem(`product_${item.id}`);
          if (productData) {
            const product = JSON.parse(productData);
            if (product.status === 'available') {
              availableCount++;
            }
          }
        } catch (error) {
          console.error(`Error loading product ${item.id}:`, error);
        }
      }
      setAvailableProductsCount(availableCount);
    } catch (error) {
      console.error("Error loading products count:", error);
      setAvailableProductsCount(0);
    }
  };

  const loadCart = async () => {
    try {
      if (!userData?.token) {
        console.log('No user token available');
        return;
      }
      
      console.log('Loading cart from server...');
      const response = await getCart(userData.token);
      
      if (response && response.success) {
        // Validate cart items from server
        const validCart = (response.items || []).filter(item => 
          item && 
          item.product && 
          (item.product.id || item.product._id) &&
          typeof item.quantity === 'number' && 
          item.quantity > 0
        );
        
        setCartItems(validCart);
      } else {
        console.log('No cart data found on server');
        setCartItems([]);
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      setCartItems([]);
    }
  };

  const handleAddToCart = async (product, quantity = 1) => {
    try {
      if (!userData?.token) {
        alert('Please login to add items to cart');
        return;
      }

      console.log('Adding to cart:', { productId: product.id || product._id, quantity });
      const response = await addToCart(product.id || product._id, quantity, userData.token);
      
      if (response && response.success) {
        setCartItems(response.items || []);
        setCartUpdateTrigger(prev => prev + 1);
      } else {
        throw new Error(response?.error || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert(error.message || 'Failed to add item to cart');
    }
  };

  const loadWishlist = () => {
    const wishlist = JSON.parse(localStorage.getItem(`wishlist_${userData?.email}`) || '[]');
    setWishlistItems(wishlist);
  };

  const handleCheckout = (items) => {
    setCartItems(items);
    setShowCheckout(true);
  };

  const handleOrderPlaced = (orders) => {
    setShowCheckout(false);
    setCartItems([]);
    
    // Clear cart from all storage locations
    try {
      const cartKeys = [
        `cart_${userData.email}`,
        `minimal_cart_${userData.email}`,
        `cart_backup_${userData.email}`
      ];
      
      // Clear from localStorage
      cartKeys.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (e) {
          console.warn(`Failed to clear ${key} from localStorage:`, e);
        }
      });
      
      // Clear from sessionStorage
      cartKeys.forEach(key => {
        try {
          sessionStorage.removeItem(key);
        } catch (e) {
          console.warn(`Failed to clear ${key} from sessionStorage:`, e);
        }
      });
      
      console.log('Cart cleared successfully after order placement');
    } catch (error) {
      console.error('Error clearing cart after order:', error);
    }

    loadCart();
    loadProductsCount();
    alert(`Order placed successfully!\n${orders.length} order(s) created.`);
    setActiveTab('orders');
  };

  const handleCheckoutCancel = () => {
    setShowCheckout(false);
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
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Orders</p>
              <p className="text-3xl font-bold mt-1">0</p>
              <p className="text-blue-100 text-sm mt-1">Completed</p>
            </div>
            <ShoppingCart className="w-12 h-12 text-blue-100" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Active Orders</p>
              <p className="text-3xl font-bold mt-1">0</p>
              <p className="text-purple-100 text-sm mt-1">In Progress</p>
            </div>
            <Package className="w-12 h-12 text-purple-100" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-pink-100 text-sm">Wishlist Items</p>
              <p className="text-3xl font-bold mt-1">{wishlistItems.length}</p>
              <p className="text-pink-100 text-sm mt-1">Saved</p>
            </div>
            <Heart className="w-12 h-12 text-pink-100" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => setActiveTab('browse-products')}
            className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-blue-200 transition-all"
          >
            <Search className="w-6 h-6 text-blue-600" />
            <div className="text-left">
              <p className="font-semibold text-gray-800">Browse Products</p>
              <p className="text-sm text-gray-600">{availableProductsCount} products available</p>
            </div>
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg border-2 border-purple-200 transition-all"
          >
            <Package className="w-6 h-6 text-purple-600" />
            <div className="text-left">
              <p className="font-semibold text-gray-800">View Orders</p>
              <p className="text-sm text-gray-600">Track your purchases</p>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Activity</h3>
        <div className="text-center py-8 text-gray-500">
          <Package className="w-16 h-16 mx-auto mb-3 text-gray-300" />
          <p>No recent activity yet</p>
          <p className="text-sm mt-1">Start browsing products to see your activity here</p>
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
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
          >
            <Edit2 className="w-4 h-4" />
            Edit Profile
          </button>
        )}
        {isEditingProfile && (
          <div className="flex gap-2">
            <button
              onClick={handleSaveProfile}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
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
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-500"
              />
            ) : (
              <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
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
            <p className="text-gray-600">Buyer</p>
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none"
              />
            ) : (
              <p className="text-gray-800 font-medium px-4 py-2 bg-gray-50 rounded-lg">{profileData.location}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-800">AgroLink - Buyer Portal</h1>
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
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('browse-products')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'browse-products'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Browse Products
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'orders'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              My Orders
            </button>
            <button
              onClick={() => setActiveTab('wishlist')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'wishlist'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Wishlist
            </button>
          <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-2 border-b-2 font-medium transition-all ${
                activeTab === 'profile'
                  ? 'border-blue-600 text-blue-600'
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
        {showCheckout ? (
          <Checkout 
            cartItems={cartItems}
            buyerData={userData}
            onOrderPlaced={handleOrderPlaced}
            onCancel={handleCheckoutCancel}
          />
        ) : (
          <>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'browse-products' && (
              <BrowseProducts 
                buyerEmail={userData?.email}
                onCartUpdate={() => {
                  loadCart();
                  loadProductsCount();
                  setCartUpdateTrigger(prev => prev + 1);
                }}
                onWishlistUpdate={loadWishlist}
                onProductsUpdated={refreshProductsCount}
                key={cartUpdateTrigger}
              />
            )}
            {activeTab === 'orders' && <BuyerOrders buyerEmail={userData?.email} />}
            {activeTab === 'wishlist' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-800">Your Wishlist</h2>
                  <span className="px-4 py-2 bg-pink-100 text-pink-700 rounded-lg font-semibold">
                    {wishlistItems.length} Item{wishlistItems.length !== 1 ? 's' : ''} Saved
                  </span>
                </div>
                <WishlistManager 
                  buyerEmail={userData?.email}
                  onCartUpdate={() => {
                    loadCart();
                    setCartUpdateTrigger(prev => prev + 1);
                  }}
                />
              </div>
            )}
            {activeTab === 'profile' && renderProfile()}
          </>
        )}
      </main>

      {/* Shopping Cart Floating Button */}
      {!showCheckout && (
        <ShoppingCartComponent 
          buyerEmail={userData?.email}
          onCheckout={handleCheckout}
          onCartUpdate={() => {
            loadCart();
            setCartUpdateTrigger(prev => prev + 1);
          }}
        />
      )}
    </div>
  );
};

export default BuyerDashboard;

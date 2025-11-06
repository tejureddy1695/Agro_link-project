import React, { useState, useEffect } from 'react';
import { Search, Filter, Package, ShoppingCart } from 'lucide-react';
import ProductCard from './ProductCard';

const BrowseProducts = ({ buyerEmail, onCartUpdate, onWishlistUpdate, onProductsUpdated }) => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const categories = ['all', 'Vegetables', 'Fruits', 'Grains', 'Pulses', 'Dairy', 'Organic Produce', 'Seeds', 'Other'];

  useEffect(() => {
    loadProducts();
    // Call onProductsUpdated when the component mounts to ensure the count is up to date
    if (onProductsUpdated) {
      onProductsUpdated();
    }
  }, [onProductsUpdated]);

  const loadProducts = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Loading products from API...');
      const response = await fetch('http://localhost:5000/api/products');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Products API response:', data);
      
      // Handle both formats: direct array or { success, data } format
      let productsData = [];
      
      if (Array.isArray(data)) {
        // If the response is directly an array of products
        productsData = data;
      } else if (data && data.success && Array.isArray(data.data)) {
        // If the response is { success: true, data: [...] }
        productsData = data.data;
      } else if (data && Array.isArray(data.products)) {
        // If the response is { products: [...] }
        productsData = data.products;
      }
      
      console.log(`Successfully loaded ${productsData.length} products`);
      
      if (productsData.length > 0) {
        console.log('Sample product:', {
          id: productsData[0]._id || productsData[0].id,
          name: productsData[0].name,
          images: productsData[0].images
        });
      }
      
      // Transform products to ensure they have all required fields
      const formattedProducts = productsData.map(product => ({
        ...product,
        id: product._id || product.id, // Ensure there's always an id
        name: product.name || 'Unnamed Product',
        price: product.price || 0,
        category: product.category || 'Other',
        images: Array.isArray(product.images) ? product.images : [],
        description: product.description || '',
        quantity: product.quantity || 1
      }));
      
      setProducts(formattedProducts);
      
      // Notify parent component that products have been updated
      if (onProductsUpdated) {
        console.log('Calling onProductsUpdated with', formattedProducts.length, 'products');
        onProductsUpdated(formattedProducts);
      }
      
      if (formattedProducts.length === 0) {
        setError('No products found in the database.');
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError(err.message || 'Failed to load products. Please try again later.');
      setProducts([]); // Ensure products is an empty array on error
    } finally {
      setIsLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setCurrentImageIndex(0);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setCurrentImageIndex(0);
  };

  const handleContact = (product) => {
    if (!product?.farmerEmail) {
      alert('Could not find farmer information for this product.');
      return;
    }

    // Get farmer details - try multiple storage formats
    let farmerData = null;
    try {
      // Try all possible storage keys for farmer data
      const possibleKeys = [
        `farmer_${product.farmerEmail}`,
        `user_${product.farmerEmail}`,
        product.farmerEmail
      ];

      for (const key of possibleKeys) {
        const data = localStorage.getItem(key);
        if (data) {
          try {
            const parsed = JSON.parse(data);
            if (parsed && parsed.name) {
              farmerData = parsed;
              break;
            }
          } catch (e) {
            console.warn(`Failed to parse data for key ${key}:`, e);
          }
        }
      }

      // If still not found, try searching in users list
      if (!farmerData) {
        const userList = JSON.parse(localStorage.getItem('users') || '[]');
        farmerData = userList.find(user => user.email === product.farmerEmail);
      }

      // If we found farmer data, show detailed contact info
      if (farmerData) {
        alert(
          `🧑‍🌾 FARMER CONTACT INFORMATION\n` +
          `========================================\n` +
          `👤 Name:     ${farmerData.name || 'N/A'}\n` +
          `📱 Mobile:   ${farmerData.phone || 'N/A'}\n` +
          `----------------------------------------\n` +
          `📧 Email:    ${product.farmerEmail}\n` +
          `📍 Location: ${farmerData.location || 'N/A'}\n` +
          `🗣️ Language: ${farmerData.language || 'English'}\n` +
          `========================================\n` +
          `📦 PRODUCT DETAILS\n` +
          `Category: ${product.category}\n` +
          `Available: ${product.quantity} ${product.unit || 'units'}\n` +
          `Price: ₹${product.price || '0'} per ${product.unit || 'unit'}\n` +
          `----------------------------------------\n` +
          `💡 Quick Response Tip:\n` +
          `For fastest response, contact the farmer\n` +
          `directly via phone call or WhatsApp at:\n` +
          `${farmerData.phone || 'N/A'}`
        );
      } else {
        // Fallback with minimal information
        alert(
          `❗ LIMITED CONTACT INFORMATION\n` +
          `========================================\n` +
          `📧 Farmer Email: ${product.farmerEmail}\n` +
          `========================================\n` +
          `📦 PRODUCT DETAILS\n` +
          `Category: ${product.category || 'N/A'}\n` +
          `Available: ${product.quantity || 'N/A'} ${product.unit || 'units'}\n` +
          `Price: ₹${product.price || '0'} per ${product.unit || 'unit'}\n` +
          `----------------------------------------\n` +
          `💡 Next Steps:\n` +
          `Please email the farmer for more details.`
        );
      }
    } catch (error) {
      console.error('Error fetching farmer details:', error);
      // Minimal fallback
      alert(
        `Contact Information:\n\n` +
        `Email: ${product.farmerEmail}\n\n` +
        `Note: Please email the farmer for more information about "${product.name}".`
      );
    }
  };

  const addToCart = (product, quantity = 1) => {
    try {
      console.log('Adding to cart with buyerEmail:', buyerEmail);
      if (!buyerEmail) {
        alert('Please login as a buyer to add items to cart');
        return;
      }

      // Get product ID - handle both _id and id fields
      const productId = product._id || product.id;
      
      if (!product || !productId) {
        console.error('Invalid product data:', product);
        alert('Invalid product data: Missing product ID');
        return;
      }

      // Log product details for debugging
      console.log('Product to add:', {
        id: productId,
        name: product.name,
        price: product.price,
        quantity: product.quantity,
        unit: product.unit
      });

      // Create cart item with normalized fields
      const cartItem = {
        product: {
          _id: productId,  // Use _id for consistency with MongoDB
          id: productId,   // Keep id for backward compatibility
          name: String(product.name || 'Unknown Product').trim(),
          price: Number(product.price) || 0,
          unit: String(product.unit || 'unit').trim(),
          quantity: Number(product.quantity) || 0,
          category: String(product.category || 'Uncategorized').trim(),
          images: Array.isArray(product.images) ? [...product.images] : [],
          farmerEmail: product.farmerEmail || '',
          harvestDate: product.harvestDate || null,
          seller: product.seller || null
        },
        quantity: Math.max(1, Math.min(Number(quantity) || 1, product.quantity || 1)),
        addedAt: new Date().toISOString()
      };

      // Validate required fields
      if (!cartItem.product.name || isNaN(cartItem.product.price) || cartItem.product.price < 0) {
        console.error('Invalid product data:', cartItem);
        alert('Error: Product information is incomplete or invalid');
        return;
      }
      
      console.log('Cart item to add:', cartItem);

      // Get current cart with proper error handling
      let cart = [];
      try {
        // Clear any corrupted cart data
        const cartKey = `cart_${buyerEmail}`;
        const cartData = localStorage.getItem(cartKey);
        
        if (cartData && cartData !== 'undefined' && cartData !== 'null') {
          try {
            const parsedCart = JSON.parse(cartData);
            
            // Validate cart is an array
            if (Array.isArray(parsedCart)) {
              // Filter out any invalid items and ensure proper structure
              cart = parsedCart.filter(item => {
                return item && 
                       item.product && 
                       (item.product.id || item.product._id) && 
                       item.quantity > 0;
              });
              
              // Update cart in localStorage with cleaned data
              if (cart.length !== parsedCart.length) {
                localStorage.setItem(cartKey, JSON.stringify(cart));
              }
            } else {
              console.warn('Cart data is not an array, resetting cart');
              localStorage.removeItem(cartKey);
            }
          } catch (e) {
            console.error('Error parsing cart data, resetting cart:', e);
            localStorage.removeItem(cartKey);
          }
          console.log('Cart was not an array, resetting');
          cart = [];
        }
      } catch (e) {
        console.error('Error parsing cart:', e);
        // Clear corrupted data
        localStorage.removeItem(`cart_${buyerEmail}`);
        cart = [];
      }

      // Find if product already exists in cart
      const existingItemIndex = cart.findIndex(item => item.product.id === product.id);

      if (existingItemIndex !== -1) {
        // Update existing item
        const newQuantity = cart[existingItemIndex].quantity + quantity;
        if (newQuantity > product.quantity) {
          alert(`Cannot add more. Only ${product.quantity} ${product.unit} available`);
          return;
        }
        cart[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item
        if (quantity > product.quantity) {
          alert(`Cannot add. Only ${product.quantity} ${product.unit} available`);
          return;
        }
        cart.push(cartItem);
      }

      // Try to save the cart
      try {
        // Clear some space if needed
        try {
          // Remove any old or invalid cart data
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('cart_') && key !== `cart_${buyerEmail}`) {
              keysToRemove.push(key);
            }
          }
          keysToRemove.forEach(key => localStorage.removeItem(key));
        } catch (e) {
          console.warn('Failed to clear old cart data:', e);
        }

        // Attempt to save with minimal data
        const cartString = JSON.stringify(cart);
        try {
          localStorage.setItem(`cart_${buyerEmail}`, cartString);
        } catch (e) {
          console.warn('localStorage.setItem failed when saving cart:', e);
          // Try minimal localStorage first
          const minimalCart = cart.map(item => ({ pid: item.product.id, q: item.quantity }));
          try {
            localStorage.setItem(`cart_${buyerEmail}`, JSON.stringify(minimalCart));
            console.log('Saved minimal cart to localStorage as fallback');
          } catch (e2) {
            console.warn('Minimal localStorage write failed:', e2);
            // Try sessionStorage fallback (full cart)
            try {
              sessionStorage.setItem(`cart_${buyerEmail}`, cartString);
              console.log('Saved full cart to sessionStorage as fallback');
            } catch (e3) {
              // Try minimal sessionStorage
              try {
                sessionStorage.setItem(`cart_${buyerEmail}`, JSON.stringify(minimalCart));
                console.log('Saved minimal cart to sessionStorage as fallback');
              } catch (e4) {
                console.error('Failed to persist cart in both localStorage and sessionStorage:', e4);
                throw e4;
              }
            }
          }
        }
        
        // Update UI
        alert(`✓ ${product.name} ${existingItemIndex !== -1 ? 'updated in' : 'added to'} cart!`);
        
        // Force cart refresh
        if (onCartUpdate) {
          console.log('Triggering cart update');
          onCartUpdate();
        }
      } catch (saveError) {
        console.error('Error saving cart:', saveError);
        alert('Failed to save cart. Please try again.');
      }

    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mb-4"></div>
        <p className="text-gray-600">Loading products...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">
              {error}
              <button 
                onClick={loadProducts}
                className="ml-2 bg-red-100 text-red-700 px-3 py-1 rounded text-sm hover:bg-red-200"
              >
                Retry
              </button>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Browse Products</h2>
        <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
          {filteredProducts.length} Product{filteredProducts.length !== 1 ? 's' : ''} Available
        </span>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl p-4 shadow-md border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-200 focus:outline-none"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(product => (
            <div key={product._id || product.id} className="relative group">
              <ProductCard
                product={product}
                onClick={() => handleProductClick(product)}
                buyerEmail={buyerEmail}
                onWishlistUpdate={onWishlistUpdate}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  addToCart(product, 1);
                }}
                className="absolute top-4 right-12 bg-blue-600 text-white p-2.5 rounded-full shadow-lg hover:bg-blue-700 hover:scale-110 transition-all z-10 opacity-0 group-hover:opacity-100 focus:opacity-100"
                title="Add to Cart"
              >
                <ShoppingCart className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Package className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600">
            {products.length === 0 
              ? 'No products available at the moment.' 
              : 'No products match your search criteria. Try adjusting your search or filters.'}
          </p>
          
          {products.length === 0 ? (
            <div className="mt-4">
              <button
                onClick={loadProducts}
                className="bg-green-100 text-green-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-green-200 mr-2"
              >
                Refresh Products
              </button>
              <div className="mt-4 text-sm text-gray-500">
                <p className="font-medium">Troubleshooting tips:</p>
                <ul className="list-disc text-left max-w-md mx-auto mt-2">
                  <li>Check if the backend server is running</li>
                  <li>Verify your internet connection</li>
                  <li>Make sure the API endpoint is correct</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setFilterCategory('all');
                }}
                className="bg-blue-100 text-blue-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-200"
              >
                Clear Filters
              </button>
              
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg text-left max-w-md mx-auto">
                <h4 className="font-medium text-blue-800 mb-2">Filter Information:</h4>
                <p className="text-sm text-blue-700">
                  {searchQuery ? `Search query: "${searchQuery}"` : 'No search query'}<br />
                  Category filter: {filterCategory}
                </p>
                <p className="mt-2 text-sm text-blue-700">
                  Found {products.length} total products but none match your current filters.
                </p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-left max-w-md mx-auto">
              <h4 className="font-medium text-red-800 mb-2">Error Loading Products:</h4>
              <p className="text-sm text-red-700">{error}</p>
              <button 
                onClick={loadProducts}
                className="mt-3 px-4 py-2 bg-red-100 text-red-800 rounded-md text-sm font-medium hover:bg-red-200"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
                    {selectedProduct.category}
                  </span>
                  <h2 className="text-3xl font-bold text-gray-800 mt-2">{selectedProduct.name}</h2>
                </div>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-3xl font-bold"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-6">
                {/* Image Gallery */}
                {selectedProduct.images && selectedProduct.images.length > 0 && selectedProduct.images[currentImageIndex] && !selectedProduct.images[currentImageIndex].startsWith('placeholder_') ? (
                  <div>
                    <div className="relative h-64 bg-gray-100 rounded-lg overflow-hidden mb-3">
                      <img
                        src={selectedProduct.images[currentImageIndex]}
                        alt={selectedProduct.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.innerHTML = '<div class="h-64 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center rounded-lg"><svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg></div>';
                        }}
                      />
                      {selectedProduct.images.length > 1 && (
                        <>
                          <button
                            onClick={() => setCurrentImageIndex((currentImageIndex - 1 + selectedProduct.images.length) % selectedProduct.images.length)}
                            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                          >
                            ←
                          </button>
                          <button
                            onClick={() => setCurrentImageIndex((currentImageIndex + 1) % selectedProduct.images.length)}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                          >
                            →
                          </button>
                          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white text-xs px-3 py-1 rounded-full">
                            {currentImageIndex + 1} / {selectedProduct.images.length}
                          </div>
                        </>
                      )}
                    </div>
                    {selectedProduct.images.length > 1 && (
                      <div className="flex gap-2 overflow-x-auto">
                        {selectedProduct.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`${selectedProduct.name} ${idx + 1}`}
                            onClick={() => setCurrentImageIndex(idx)}
                            className={`w-16 h-16 object-cover rounded cursor-pointer border-2 ${
                              idx === currentImageIndex ? 'border-green-500' : 'border-gray-200'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-64 bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center mb-3">
                    <Package className="w-16 h-16 text-gray-400" />
                  </div>
                )}

                {selectedProduct.description && (
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">Description</h3>
                    <p className="text-gray-600">{selectedProduct.description}</p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Available Quantity</p>
                    <p className="text-2xl font-bold text-gray-800">{selectedProduct.quantity} {selectedProduct.unit}</p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">Price per {selectedProduct.unit}</p>
                    <p className="text-2xl font-bold text-green-600">₹{selectedProduct.price}</p>
                  </div>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">Harvest Date</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(selectedProduct.harvestDate).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => {
                      addToCart(selectedProduct, 1);
                      closeModal();
                    }}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                  <button
                    onClick={() => handleContact(selectedProduct)}
                    className="flex-1 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all"
                  >
                    Contact Farmer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowseProducts;

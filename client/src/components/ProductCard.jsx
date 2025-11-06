import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Package, MapPin, Calendar, DollarSign, Edit2, Trash2, Heart, ShoppingCart } from 'lucide-react';

// Helper function to format date
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    return new Date(dateString).toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  } catch (e) {
    console.error('Error formatting date:', e);
    return 'Invalid date';
  }
};

// Helper function to get category color
const getCategoryColor = (category) => {
  const colors = {
    'fruits': 'bg-blue-100 text-blue-800',
    'vegetables': 'bg-green-100 text-green-800',
    'grains': 'bg-amber-100 text-amber-800',
    'dairy': 'bg-purple-100 text-purple-800',
    'meat': 'bg-red-100 text-red-800',
    'seafood': 'bg-cyan-100 text-cyan-800',
    'herbs': 'bg-lime-100 text-lime-800',
    'other': 'bg-gray-100 text-gray-800',
  };
  return colors[category?.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

const ProductCard = ({ product, showActions = false, onEdit, onDelete, onClick, buyerEmail, onWishlistUpdate }) => {
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isInCart, setIsInCart] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Get product ID with fallback for different ID fields
  const getProductId = useCallback((product) => {
    return product?._id || product?.id || '';
  }, []);

  // Memoize product ID to prevent unnecessary recalculations
  const productId = useMemo(() => getProductId(product), [product, getProductId]);

  // Check if product is in wishlist
  const checkWishlistStatus = useCallback(async () => {
    if (!buyerEmail || !productId) return false;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) return false;
      
      const response = await fetch(`http://localhost:5000/api/wishlist/check?productId=${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.isInWishlist || false;
      }
      return false;
    } catch (error) {
      console.error('Error checking wishlist status:', error);
      return false;
    }
    if (!productId) return false;

    try {
      const wishlistData = localStorage.getItem(`wishlist_${buyerEmail}`) || '[]';
      // Only store IDs in wishlist, not full product data
      const wishlist = JSON.parse(wishlistData);
      if (!Array.isArray(wishlist)) {
        localStorage.removeItem(`wishlist_${buyerEmail}`);
        return false;
      }
      return wishlist.includes(productId);
    } catch (error) {
      console.error('Error checking wishlist status:', error);
      // If there's an error, clear corrupted wishlist
      localStorage.removeItem(`wishlist_${buyerEmail}`);
      return false;
    }
  }, [buyerEmail, product, productId]);

  // Check if product is in cart
  const checkCartStatus = useCallback(() => {
    if (!buyerEmail || !product) return false;
    if (!productId) return false;

    try {
      // Try localStorage first, then sessionStorage
      let cartData = localStorage.getItem(`cart_${buyerEmail}`);
      if (!cartData) {
        cartData = sessionStorage.getItem(`cart_${buyerEmail}`) || '[]';
      }
      
      const cart = JSON.parse(cartData);
      if (!Array.isArray(cart)) {
        console.warn('Cart data is not an array, resetting cart');
        localStorage.removeItem(`cart_${buyerEmail}`);
        sessionStorage.removeItem(`cart_${buyerEmail}`);
        return false;
      }
      
      // Check if product ID exists in cart
      return cart.some(item => {
        if (!item) return false;
        // Support multiple ID formats
        const itemId = item.pid || (item.product && (item.product._id || item.product.id));
        return itemId === productId;
      });
    } catch (e) {
      console.error('Error checking cart status:', e);
      // Clear corrupted cart data
      localStorage.removeItem(`cart_${buyerEmail}`);
      sessionStorage.removeItem(`cart_${buyerEmail}`);
      return false;
    }
  }, [buyerEmail, productId]);

  // Handle adding to cart
  const addToCart = useCallback(async (e) => {
    try {
      // Stop event propagation if event exists
      if (e && typeof e.stopPropagation === 'function') {
        e.stopPropagation();
      }
      
      // Check if user is logged in
      if (!buyerEmail) {
        alert('Please login to add items to cart');
        return;
      }

      // Get and validate product ID
      const productId = getProductId(product);
      if (!product || !productId) {
        console.error('Invalid product data:', product);
        alert('Invalid product data');
        return;
      }
      
      // Ensure we have complete product data
      if (!product.name || product.price === undefined) {
        console.error('Incomplete product data:', product);
        alert('Product information is incomplete');
        return;
      }

      // Prepare the product data for cart
      const productData = {
        _id: productId,
        id: productId, // For backward compatibility
        name: product.name || 'Unknown Product',
        price: Number(product.price) || 0,
        unit: String(product.unit || 'unit'),
        category: product.category || 'Uncategorized',
        quantity: Number(product.quantity) || 0, // Available quantity
        images: Array.isArray(product.images) ? [...product.images] : [],
        seller: product.seller || null,
        farmerEmail: product.farmerEmail || null,
        harvestDate: product.harvestDate || null,
        description: product.description || '',
        createdAt: product.createdAt || new Date().toISOString()
      };

      // Store complete product details in localStorage for future reference
      const productKey = `product_${productId}`;
      try {
        localStorage.setItem(productKey, JSON.stringify(productData));
      } catch (e) {
        console.warn('Failed to save product to localStorage:', e);
      }

      // Prepare cart key and get current cart
      const cartKey = `cart_${buyerEmail}`;
      let currentCart = [];
      
      try {
        currentCart = JSON.parse(localStorage.getItem(cartKey) || '[]');
        if (!Array.isArray(currentCart)) {
          console.warn('Invalid cart data found, resetting cart');
          currentCart = [];
        }
      } catch (e) {
        console.error('Error parsing cart data:', e);
        currentCart = [];
      }
      
      // Check if product already exists in cart
      const existingItemIndex = currentCart.findIndex(
        item => getProductId(item.product) === productId || getProductId(item._product) === productId
      );
      
      if (existingItemIndex >= 0) {
        // Item exists, update quantity
        const updatedCart = [...currentCart];
        updatedCart[existingItemIndex].quantity = (updatedCart[existingItemIndex].quantity || 0) + 1;
        updatedCart[existingItemIndex].updatedAt = new Date().toISOString();
        
        // Ensure product data is up to date
        if (updatedCart[existingItemIndex]._product) {
          updatedCart[existingItemIndex]._product = { ...productData };
        } else if (updatedCart[existingItemIndex].product) {
          updatedCart[existingItemIndex].product = { ...productData };
        }
        
        localStorage.setItem(cartKey, JSON.stringify(updatedCart));
        setIsInCart(true);
        alert('✓ Quantity updated in cart!');
      } else {
        // Add new item to cart with complete data structure
        const cartItem = {
          _product: { ...productData }, // Main product data
          product: { ...productData },  // For backward compatibility
          pid: productId,               // For backward compatibility
          quantity: 1,                  // Initial quantity
          addedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        const newCart = [...currentCart, cartItem];
        
        try {
          // First try to save to the database if user is logged in
          const token = localStorage.getItem('token');
          if (token) {
            const response = await fetch('http://localhost:5000/api/cart', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ 
                productId,
                quantity: 1,
                product: productData
              })
            });

            if (!response.ok) {
              const errorData = await response.json().catch(() => ({}));
              throw new Error(errorData.message || 'Failed to update cart on server');
            }
          }
          
          // Update local storage
          localStorage.setItem(cartKey, JSON.stringify(newCart));
          setIsInCart(true);
          alert('✓ Added to cart!');
          
        } catch (error) {
          console.error('Failed to update server cart, falling back to local storage:', error);
          
          // Fallback to local storage if server update fails
          try {
            localStorage.setItem(cartKey, JSON.stringify(newCart));
            setIsInCart(true);
            alert('✓ Added to cart! (saved in session)');
          } catch (e2) {
            console.error('Failed to persist cart:', e2);
            alert('Failed to add item to cart: ' + (e2.message || 'Unknown error'));
          }
        }
      }
    } catch (error) {
      console.error('Error in addToCart:', error);
      alert('Failed to add item to cart: ' + (error.message || 'Unknown error'));
    }
  }, [buyerEmail, product, getProductId]);

  
  // Toggle wishlist status
  const handleWishlistToggle = useCallback(async (e) => {
    if (e) e.stopPropagation();
    
    if (!buyerEmail) {
      alert('Please login to add to wishlist');
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Please login to continue');
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/wishlist/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ productId })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update wishlist');
      }
      
      const data = await response.json();
      setIsInWishlist(data.isInWishlist);
      
      // Notify parent component if needed
      if (onWishlistUpdate) {
        onWishlistUpdate();
      }
      
    } catch (error) {
      console.error('Error toggling wishlist:', error);
      alert(error.message || 'Failed to update wishlist. Please try again.');
    }
  }, [buyerEmail, onWishlistUpdate, productId]);

  // Check wishlist status on component mount and when productId changes
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const status = await checkWishlistStatus();
        setIsInWishlist(status);
      } catch (error) {
        console.error('Error checking wishlist status:', error);
      }
    };

    checkStatus();
  }, [checkWishlistStatus, productId]);

  // Handle image loading errors
  const handleImageError = useCallback((e) => {
    console.error('Error loading product image:', e);
    setImageError(true);
    setIsLoading(false);
  }, []);

  // Check wishlist and cart status when component mounts or dependencies change
  useEffect(() => {
    const checkStatus = async () => {
      if (buyerEmail && product) {
        const wishlistStatus = checkWishlistStatus();
        setIsInWishlist(wishlistStatus);
        
        const cartStatus = checkCartStatus();
        setIsInCart(cartStatus);
      }
    };
    
    checkStatus();
  }, [buyerEmail, product, checkWishlistStatus, checkCartStatus]);

  // Memoize the category color for the current product
  const categoryColor = useMemo(() => 
    getCategoryColor(product?.category)
  , [product?.category]);
  
  // Safely get the first image URL
  const getImageUrl = useCallback(() => {
    if (!product?.images?.length) return '';
    const firstImage = product.images[0];
    if (!firstImage) return '';
    
    if (typeof firstImage === 'string') {
      return firstImage.startsWith('http') || firstImage.startsWith('data:image/') 
        ? firstImage 
        : `http://localhost:5000${firstImage.startsWith('/') ? '' : '/'}${firstImage}`;
    }
    return '';
  }, [product?.images]);
  
  const imageUrl = useMemo(() => getImageUrl(), [getImageUrl]);

  return (
    <div 
      className={`bg-white rounded-xl overflow-hidden shadow-md border border-gray-200 hover:shadow-xl transition-all relative ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Product Image */}
      <div className="relative">
        {isLoading ? (
          <div className="h-48 bg-gray-100 animate-pulse"></div>
        ) : (product?.images?.length > 0 && !imageError) ? (
          <div className="h-48 bg-gray-100 relative">
            <img
              src={imageUrl}
              alt={product?.name || 'Product image'}
              className="w-full h-full object-cover"
              onLoad={() => setIsLoading(false)}
              onError={handleImageError}
              loading="lazy"
            />
            {product.images.length > 1 && (
              <span className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                +{product.images.length - 1} more
              </span>
            )}
          </div>
        ) : (
          <div className="h-48 bg-gradient-to-br from-green-100 to-blue-100 flex flex-col items-center justify-center p-4">
            <Package className="w-12 h-12 text-gray-400 mb-2" />
            <span className="text-sm text-gray-600 text-center">
              {imageError ? 'Error loading image' : 'No image available'}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col">
        {/* Header with category badge */}
        <div className="flex items-start justify-between mb-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${categoryColor}`}>
            {product.category || 'Uncategorized'}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700">
            Available: {Number(product.quantity || 0).toLocaleString()} {product.unit || 'unit'}{product.quantity !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Product Name */}
        <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1" title={product.name}>
          {product.name || 'Unnamed Product'}
        </h3>

        {/* Price */}
        <div className="text-xl font-bold text-green-600 mb-3">
          ₹{Number(product.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          <span className="text-sm font-normal text-gray-500 ml-1">per {product.unit || 'unit'}</span>
        </div>

        {/* Description */}
        {product.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2" title={product.description}>
            {product.description}
          </p>
        )}

        {/* Additional Product Details */}
        <div className="space-y-2 mb-4 mt-auto">
          {product.harvestDate && (
            <div className="flex items-center text-sm text-gray-700">
              <Calendar className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span>Harvested: {formatDate(product.harvestDate)}</span>
            </div>
          )}
          
          {product.farmerEmail && (
            <div className="flex items-center text-sm text-gray-700">
              <MapPin className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span className="truncate" title={`Seller: ${product.farmerEmail}`}>
                {product.farmerEmail}
              </span>
            </div>
          )}

          {product.harvestDate && (
            <div className="flex items-center text-sm text-gray-700">
              <Calendar className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
              <span>Harvested: {formatDate(product.harvestDate)}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2 pt-3 border-t border-gray-200">
          {/* Farmer's actions */}
          {showActions && (
            <div className="flex gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(product);
                }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all"
              >
                <Edit2 className="w-4 h-4" />
                <span className="font-medium">Edit</span>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(product);
                }}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
                <span className="font-medium">Delete</span>
              </button>
            </div>
          )}

          {/* Buyer actions - only show if not in My Products page */}
          {!showActions && (
            <div>
              <div className="space-y-3">
                {/* Wishlist button */}
                <button
                  onClick={handleWishlistToggle}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isInWishlist 
                      ? 'bg-pink-500 text-white hover:bg-pink-600' 
                      : 'bg-pink-50 text-pink-600 hover:bg-pink-100'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
                  {isInWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                </button>

                {/* Add to Cart button */}
                <button
                  onClick={addToCart}
                  disabled={isInCart}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    isInCart
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {isInCart ? 'In Cart' : 'Add to Cart'}
                </button>
                
                {/* More Details button */}
                {onClick && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onClick();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                      <circle cx="11" cy="11" r="8"></circle>
                      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    More Details
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
import React, { useState, useEffect } from 'react';
import { Heart, Package, DollarSign, ShoppingCart, Trash2 } from 'lucide-react';

const WishlistManager = ({ buyerEmail, onCartUpdate }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWishlist();
  }, [buyerEmail]);

  const loadWishlist = () => {
    if (!buyerEmail) {
      setWishlistItems([]);
      setLoading(false);
      return;
    }

    try {
      const wishlist = JSON.parse(localStorage.getItem(`wishlist_${buyerEmail}`) || '[]');
      // Validate each item and hydrate with latest product data
      const validatedWishlist = wishlist.map(item => {
        try {
          if (!item.id) return null;
          const productData = localStorage.getItem(`product_${item.id}`);
          if (!productData) return null;
          const product = JSON.parse(productData);
          return {
            ...product,
            price: Number(product.price) || 0,
            quantity: Number(product.quantity) || 0
          };
        } catch (e) {
          console.warn('Error validating wishlist item:', e);
          return null;
        }
      }).filter(Boolean);

      setWishlistItems(validatedWishlist);
    } catch (error) {
      console.error('Error loading wishlist:', error);
      setWishlistItems([]);
    }
    setLoading(false);
  };

  const removeFromWishlist = (productId) => {
    try {
      const wishlist = JSON.parse(localStorage.getItem(`wishlist_${buyerEmail}`) || '[]');
      const updatedWishlist = wishlist.filter(item => item.id !== productId);
      localStorage.setItem(`wishlist_${buyerEmail}`, JSON.stringify(updatedWishlist));
      loadWishlist(); // Reload to update UI
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      alert('Failed to remove item from wishlist');
    }
  };

  const addToCart = (product) => {
    try {
      if (!buyerEmail) {
        alert('Please login to add items to cart');
        return;
      }

      // Create cart item
      const cartItem = {
        product: {
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          unit: product.unit || '',
          quantity: Number(product.quantity) || 0,
          category: product.category || '',
          image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : null,
          farmerEmail: product.farmerEmail
        },
        quantity: 1
      };

      // Get current cart
      let cart = [];
      try {
        const cartData = localStorage.getItem(`cart_${buyerEmail}`);
        if (cartData) {
          cart = JSON.parse(cartData);
          if (!Array.isArray(cart)) cart = [];
        }
      } catch (e) {
        console.error('Error parsing cart:', e);
        cart = [];
      }

      // Check if product already in cart
      const existingItemIndex = cart.findIndex(item => item.product.id === product.id);
      if (existingItemIndex !== -1) {
        // Update quantity
        const newQuantity = cart[existingItemIndex].quantity + 1;
        if (newQuantity > product.quantity) {
          alert(`Cannot add more. Only ${product.quantity} ${product.unit} available`);
          return;
        }
        cart[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item
        if (1 > product.quantity) {
          alert(`Cannot add. Only ${product.quantity} ${product.unit} available`);
          return;
        }
        cart.push(cartItem);
      }

      // Try to save cart
      try {
        localStorage.setItem(`cart_${buyerEmail}`, JSON.stringify(cart));
      } catch (e) {
        // Try minimal format as fallback
        const minimalCart = cart.map(item => ({ pid: item.product.id, q: item.quantity }));
        try {
          localStorage.setItem(`cart_${buyerEmail}`, JSON.stringify(minimalCart));
        } catch (e2) {
          // Try sessionStorage as final fallback
          try {
            sessionStorage.setItem(`cart_${buyerEmail}`, JSON.stringify(minimalCart));
          } catch (e3) {
            console.error('Failed to persist cart:', e3);
            throw e3;
          }
        }
      }

      alert('✓ Added to cart!');
      if (onCartUpdate) onCartUpdate();

    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (wishlistItems.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Your Wishlist is Empty</h3>
        <p className="text-gray-600">Browse products and add items to your wishlist</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {wishlistItems.map(product => (
        <div key={product.id} className="bg-white rounded-xl p-4 shadow-md border border-gray-200">
          <div className="flex items-start gap-4">
            {/* Product Image */}
            <div className="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
              {product.images && product.images.length > 0 && !product.images[0].startsWith('placeholder_') ? (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = '<div class="w-full h-full bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center"><svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path></svg></div>';
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center">
                  <Package className="w-8 h-8 text-gray-400" />
                </div>
              )}
            </div>

            {/* Product Details */}
            <div className="flex-grow">
              <div className="flex items-start justify-between mb-2">
                <h3 className="text-lg font-semibold text-gray-800">{product.name}</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => addToCart(product)}
                    className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all"
                    title="Add to Cart"
                  >
                    <ShoppingCart className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-all"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-600 mb-2">{product.description}</div>

              <div className="flex items-center gap-4">
                <div className="flex items-center text-sm text-gray-700">
                  <Package className="w-4 h-4 mr-1 text-gray-500" />
                  <span>{product.quantity} {product.unit}</span>
                </div>
                <div className="flex items-center text-sm text-gray-700">
                  <DollarSign className="w-4 h-4 mr-1 text-gray-500" />
                  <span>₹{product.price} per {product.unit}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WishlistManager;
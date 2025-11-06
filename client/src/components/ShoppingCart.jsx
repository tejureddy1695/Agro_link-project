import React, { useState, useEffect, useCallback } from 'react';
import { ShoppingCart as CartIcon, Trash2, Plus, Minus, Package, X } from 'lucide-react';

const ShoppingCart = ({ buyerEmail, onCheckout, cartItems: propCartItems = [], onUpdateCart }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Process and normalize cart item
  const processCartItem = (item) => {
    try {
      // Handle both client-side and server-side item formats
      const product = item._product || item.product || {};
      const productId = product._id || product.id || item.pid || item._id || `item-${Math.random().toString(36).substr(2, 9)}`;
      
      // Ensure we have valid product data
      const productData = typeof product === 'object' ? product : {};
      
      // Handle different product data structures
      const productName = productData.name || productData.productName || 'Unknown Product';
      const productPrice = Math.max(0, Number(productData.price) || 0);
      const productUnit = String(productData.unit || 'unit');
      const productCategory = productData.category || 'Uncategorized';
      const productQuantity = Math.max(0, Number(productData.quantity) || 0);
      const productImages = Array.isArray(productData.images) ? productData.images : [];
      
      return {
        _id: item._id || productId,
        pid: productId,
        quantity: Math.max(1, Number(item.quantity || item.q || 1)),
        _product: {
          _id: productId,
          id: productId,
          name: productName,
          price: productPrice,
          unit: productUnit,
          category: productCategory,
          quantity: productQuantity,
          images: productImages
        }
      };
    } catch (error) {
      console.error('Error processing cart item:', error, item);
      // Return a safe default item
      return {
        _id: `error-${Math.random().toString(36).substr(2, 9)}`,
        pid: `error-${Math.random().toString(36).substr(2, 9)}`,
        quantity: 1,
        _product: {
          _id: 'error',
          id: 'error',
          name: 'Error Loading Product',
          price: 0,
          unit: 'unit',
          category: 'Error',
          quantity: 0,
          images: []
        }
      };
    }
  };

  // Validate cart item structure
  const isValidCartItem = (item) => {
    return (
      item &&
      item._product &&
      (item._product.id || item.pid) &&
      item._product.name &&
      typeof item.quantity === 'number' &&
      item.quantity > 0
    );
  };

  // Save cart to storage
  const saveCart = useCallback((items) => {
    if (!buyerEmail) return;
    
    try {
      // Prepare cart data for storage
      const cartForStorage = items.map(item => {
        const product = item._product || {};
        const productId = product.id || product._id || item.pid;
        
        // Save product data for reference
        const productData = {
          id: productId,
          _id: productId,
          name: product.name || 'Unknown Product',
          price: Math.max(0, Number(product.price) || 0),
          unit: String(product.unit || 'unit'),
          category: product.category || 'Uncategorized',
          quantity: Math.max(0, Number(product.quantity) || 0),
          images: Array.isArray(product.images) ? product.images : []
        };

        // Try to save product data to storage
        if (productId) {
          const productKey = `product_${productId}`;
          try {
            localStorage.setItem(productKey, JSON.stringify(productData));
          } catch (e) {
            console.warn('Failed to save product to localStorage, trying sessionStorage');
            try {
              sessionStorage.setItem(productKey, JSON.stringify(productData));
            } catch (err) {
              console.error('Failed to save product to sessionStorage:', err);
            }
          }
        }

        return {
          pid: productId,
          q: Number(item.quantity) || 1,
          _product: productData
        };
      });

      // Save cart data
      const cartData = JSON.stringify(cartForStorage);
      try {
        localStorage.setItem(`cart_${buyerEmail}`, cartData);
        sessionStorage.setItem(`cart_${buyerEmail}`, cartData);
      } catch (e) {
        console.error('Failed to save cart data:', e);
        throw e;
      }

      setCartItems(items);
      return true;
    } catch (error) {
      console.error('Error saving cart:', error);
      return false;
    }
  }, [buyerEmail]);

  // Memoize processCartItem to prevent recreation on every render
  const processCartItemMemoized = useCallback((item) => processCartItem(item), []);

  // Load cart from props or storage
  const loadCart = useCallback(() => {
    try {
      // If cart items are passed as props, use them directly
      if (Array.isArray(propCartItems) && propCartItems.length > 0) {
        return propCartItems.map(processCartItemMemoized);
      }
      
      // Fallback to localStorage/sessionStorage if no props provided
      if (!buyerEmail) return [];
      
      const cartData = localStorage.getItem(`cart_${buyerEmail}`) || 
                      sessionStorage.getItem(`cart_${buyerEmail}`);
      
      if (!cartData) return [];
      
      const parsedCart = JSON.parse(cartData);
      return Array.isArray(parsedCart) ? parsedCart.map(processCartItemMemoized) : [];
    } catch (error) {
      console.error('Error loading cart:', error);
      setError('Failed to load cart. Please try again.');
      return [];
    }
  }, [buyerEmail, propCartItems, processCartItemMemoized]);
  
  // Memoize the update function to prevent unnecessary re-renders
  const handleUpdateCart = useCallback(async (updatedItems) => {
    if (typeof onUpdateCart === 'function') {
      try {
        await onUpdateCart(updatedItems);
      } catch (error) {
        console.error('Error updating cart:', error);
        setError('Failed to update cart');
      }
    }
  }, [onUpdateCart]);

  // Memoize the update cart callback
  const updateCartCallback = useCallback(async (items) => {
    if (typeof onUpdateCart === 'function') {
      try {
        await onUpdateCart(items);
      } catch (error) {
        console.error('Error in onUpdateCart callback:', error);
      }
    }
  }, [onUpdateCart]);

  // Initialize cart - only run when buyerEmail or propCartItems change
  useEffect(() => {
    let isMounted = true;
    
    const loadAndSetCart = async () => {
      if (!isMounted) return;
      
      try {
        setIsLoading(true);
        const items = loadCart();
        
        // Only update state if component is still mounted
        if (isMounted) {
          setCartItems(items);
          
          // Update parent component if needed
          if (typeof onUpdateCart === 'function') {
            await updateCartCallback(items);
          }
        }
      } catch (error) {
        console.error('Error initializing cart:', error);
        if (isMounted) {
          setError('Failed to initialize cart');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    
    // Only load cart if we have a buyer email or propCartItems
    const shouldLoadCart = buyerEmail || (Array.isArray(propCartItems) && propCartItems.length > 0);
    if (shouldLoadCart) {
      loadAndSetCart();
    }
    
    // Cleanup function
    return () => {
      isMounted = false;
    };
  }, [buyerEmail, propCartItems, loadCart, updateCartCallback]);

  // Handle quantity update
  const updateQuantity = async (productId, newQuantity) => {
    try {
      setIsLoading(true);
      const updatedItems = cartItems.map(item => 
        item._id === productId || item.pid === productId
          ? { ...item, quantity: Math.max(1, newQuantity) }
          : item
      );
      
      setCartItems(updatedItems);
      
      // Use handleUpdateCart if onUpdateCart is provided, otherwise use saveCart
      if (typeof onUpdateCart === 'function') {
        await handleUpdateCart(updatedItems);
      } else if (buyerEmail) {
        // Fallback to local storage
        saveCart(updatedItems);
      }
    } catch (error) {
      console.error('Error updating cart item quantity:', error);
      setError('Failed to update cart item quantity');
      // Revert to previous state on error
      loadCart();
    } finally {
      setIsLoading(false);
    }
  };

  // Handle remove item
  const removeItem = async (productId) => {
    try {
      setIsLoading(true);
      const updatedItems = cartItems.filter(item => item._id !== productId && item.pid !== productId);
      
      // If we have an onUpdateCart prop, call it with the updated items
      if (typeof onUpdateCart === 'function') {
        await onUpdateCart(updatedItems);
      } else {
        // Fallback to local storage
        saveCart(updatedItems);
      }
      
      setCartItems(updatedItems);
    } catch (error) {
      console.error('Error removing item from cart:', error);
      setError('Failed to remove item from cart');
      // Revert to previous state on error
      loadCart();
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate total price
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const price = Number(item._product?.price || 0);
      const quantity = Number(item.quantity || 0);
      return total + (price * quantity);
    }, 0).toFixed(2);
  };

  // Handle checkout
  const handleCheckout = () => {
    if (cartItems.length === 0) {
      setError('Your cart is empty');
      return;
    }
    
    if (onCheckout) {
      onCheckout(cartItems);
    }
    setIsOpen(false);
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition-colors relative"
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="h-6 w-6 flex items-center justify-center">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
          </div>
        ) : (
          <>
            <CartIcon className="h-6 w-6" />
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartItems.reduce((total, item) => total + (item.quantity || 0), 0)}
              </span>
            )}
          </>
        )}
      </button>

      {/* Cart Item Count Label */}
      {totalItems > 0 && (
        <div className="fixed top-36 right-6 bg-blue-600 text-white text-xs px-3 py-1 rounded-full shadow-lg z-50">
          {totalItems} {totalItems === 1 ? 'item' : 'items'}
        </div>
      )}

      {/* Cart Sidebar */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-[999]"
            onClick={() => setIsOpen(false)}
          />

          {/* Sidebar */}
          <div className="fixed right-0 top-0 h-full w-full md:w-96 bg-white shadow-2xl z-[1000] flex flex-col">
            <div className="absolute bottom-full right-0 mb-2 w-80 bg-white rounded-lg shadow-xl overflow-hidden">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold text-lg">Shopping Cart</h3>
                <div className="flex items-center space-x-2">
                  {isLoading && (
                    <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                  )}
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="text-gray-500 hover:text-gray-700"
                    disabled={isLoading}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
              
              {cartItems.length === 0 ? (
                <div className="p-6 text-center">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 font-medium">Your cart is empty</p>
                  <p className="text-sm text-gray-500 mt-1">Add products to get started</p>
                </div>
              ) : (
                <div className="p-4 space-y-4">
                  {cartItems.map((item, index) => {
                    // Debug log the raw item
                    console.log('Cart item raw data:', JSON.stringify(item, null, 2));
                    
                    const product = item._product || item.product || {};
                    const productId = product.id || product._id || `item-${index}`;
                    const productName = product.name || 'Unknown Product';
                    const productPrice = Number(product.price) || 0;
                    const productUnit = product.unit || 'unit';
                    const productCategory = product.category || 'Uncategorized';
                    const productQuantity = Number(product.quantity) || 0;
                    const itemQuantity = Number(item.quantity) || 1;
                    
                    // Debug log the processed product data
                    console.log('Processed product data:', {
                      productId,
                      productName,
                      productPrice,
                      productUnit,
                      productCategory,
                      productQuantity,
                      itemQuantity
                    });
                    
                    return (
                      <div key={productId} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-800">{productName}</h3>
                            <p className="text-sm text-gray-600">{productCategory}</p>
                            <p className="text-sm font-medium text-green-600 mt-1">
                              ₹{productPrice.toFixed(2)} per {productUnit}
                            </p>
                          </div>
                          <button
                            onClick={() => removeItem(productId)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(productId, Math.max(1, itemQuantity - 1))}
                              className="bg-white border border-gray-300 rounded p-1 hover:bg-gray-100"
                              disabled={itemQuantity <= 1}
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-12 text-center font-medium">
                              {itemQuantity} {productUnit}
                            </span>
                            <button
                              onClick={() => updateQuantity(productId, itemQuantity + 1)}
                              className="bg-white border border-gray-300 rounded p-1 hover:bg-gray-100"
                              disabled={itemQuantity >= productQuantity}
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                          <span className="font-bold text-gray-800">
                            ₹{(productPrice * itemQuantity).toFixed(2)}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-2">
                          Available: {productQuantity} {productUnit}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {cartItems.length > 0 && (
              <div className="border-t border-gray-200 p-4 bg-white">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-semibold text-gray-800">Total:</span>
                  <span className="text-2xl font-bold text-green-600">₹{calculateTotal()}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all shadow-lg"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default ShoppingCart;

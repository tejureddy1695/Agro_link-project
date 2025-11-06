import React, { useState } from 'react';
import { MapPin, Phone, CreditCard, CheckCircle } from 'lucide-react';

const Checkout = ({ cartItems, buyerData, onOrderPlaced, onCancel }) => {
  const [deliveryAddress, setDeliveryAddress] = useState(buyerData?.location || '');
  const [phone, setPhone] = useState(buyerData?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0).toFixed(2);
  };

  const handlePlaceOrder = async () => {
    try {
      setIsProcessing(true);

      // Validate input fields
      if (!deliveryAddress.trim()) {
        alert('Please enter delivery address');
        return;
      }

      if (!phone.trim()) {
        alert('Please enter phone number');
        return;
      }

      // Validate phone number format
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
        alert('Please enter a valid 10-digit phone number');
        return;
      }

      // Validate cart items
      if (cartItems.length === 0) {
        alert('Your cart is empty');
        return;
      }

      // Verify product availability and quantities
      for (const item of cartItems) {
        const productData = localStorage.getItem(`product_${item.product.id}`);
        if (!productData) {
          alert(`Product "${item.product.name}" is no longer available`);
          return;
        }

        const currentProduct = JSON.parse(productData);
        if (currentProduct.status !== 'available') {
          alert(`Product "${item.product.name}" is no longer available`);
          return;
        }

        if (currentProduct.quantity < item.quantity) {
          alert(`Only ${currentProduct.quantity} ${currentProduct.unit} of "${currentProduct.name}" are available`);
          return;
        }
      }

      // Create order for each unique farmer
      const farmerOrders = {};
      
      cartItems.forEach(item => {
        const farmerEmail = item.product.farmerEmail;
        if (!farmerOrders[farmerEmail]) {
          farmerOrders[farmerEmail] = {
            items: [],
            total: 0
          };
        }
        farmerOrders[farmerEmail].items.push(item);
        farmerOrders[farmerEmail].total += item.product.price * item.quantity;
      });

      // Create orders
      const orders = Object.keys(farmerOrders).map(farmerEmail => {
        const orderData = farmerOrders[farmerEmail];
        return {
          id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          buyerEmail: buyerData.email,
          buyerName: buyerData.name,
          farmerEmail: farmerEmail,
          items: orderData.items,
          total: orderData.total.toFixed(2),
          deliveryAddress,
          phone,
          paymentMethod,
          notes,
          status: 'pending',
          createdAt: new Date().toISOString()
        };
      });

      // Save orders to localStorage
      try {
        // Save each order separately
        orders.forEach(order => {
          // Store individual order
          localStorage.setItem(`order_${order.id}`, JSON.stringify(order));
          
          // Add to buyer's orders
          const buyerOrders = JSON.parse(localStorage.getItem(`orders_${buyerData.email}`) || '[]');
          buyerOrders.push(order.id);
          localStorage.setItem(`orders_${buyerData.email}`, JSON.stringify(buyerOrders));
          
          // Add to farmer's orders
          const farmerOrders = JSON.parse(localStorage.getItem(`orders_${order.farmerEmail}`) || '[]');
          farmerOrders.push(order.id);
          localStorage.setItem(`orders_${order.farmerEmail}`, JSON.stringify(farmerOrders));
        });

        // Add to global order index
        const orderIndex = JSON.parse(localStorage.getItem('order_index') || '[]');
        const orderIndexEntries = orders.map(order => ({
          id: order.id,
          buyerEmail: order.buyerEmail,
          farmerEmail: order.farmerEmail,
          status: order.status,
          createdAt: order.createdAt
        }));
        orderIndex.push(...orderIndexEntries);
        localStorage.setItem('order_index', JSON.stringify(orderIndex));
      } catch (error) {
        console.error('Error saving orders:', error);
        throw new Error('Failed to save orders. Please try again.');
      }

      // Update product quantities
      for (const item of cartItems) {
        try {
          // Get the product data
          const productData = localStorage.getItem(`product_${item.product.id}`);
          if (productData) {
            const product = JSON.parse(productData);
            // Calculate new quantity
            const newQuantity = product.quantity - item.quantity;
            
            // Update product data
            const updatedProduct = {
              ...product,
              quantity: newQuantity,
              status: newQuantity <= 0 ? 'sold' : 'available'
            };
            
            // Save updated product
            localStorage.setItem(`product_${item.product.id}`, JSON.stringify(updatedProduct));
            
            // Update product index if status changed
            if (updatedProduct.status === 'sold') {
              const productIndex = JSON.parse(localStorage.getItem('product_index') || '[]');
              const updatedIndex = productIndex.map(p => {
                if (p.id === item.product.id) {
                  return { ...p, status: 'sold' };
                }
                return p;
              });
              localStorage.setItem('product_index', JSON.stringify(updatedIndex));
            }
          }
        } catch (error) {
          console.error(`Error updating product ${item.product.id}:`, error);
          throw new Error('Failed to update product quantities. Please try again.');
        }
      }

      // Clear cart from both localStorage and sessionStorage
      try {
        localStorage.removeItem(`cart_${buyerData.email}`);
        sessionStorage.removeItem(`cart_${buyerData.email}`);
        
        // Clear any minimal cart data too
        const minimalCart = [];
        localStorage.setItem(`cart_${buyerData.email}`, JSON.stringify(minimalCart));
        
        console.log('Cart cleared successfully');
      } catch (error) {
        console.error('Error clearing cart:', error);
        // Don't throw here, cart can be cleared later
      }

      // Notify parent component
      onOrderPlaced(orders);
    } catch (error) {
      console.error('Error placing order:', error);
      alert(error.message || 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
          <h2 className="text-2xl font-bold">Checkout</h2>
          <p className="text-green-100 mt-1">Complete your order</p>
        </div>

        <div className="p-6 space-y-6">
          {/* Order Summary */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Summary</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              {cartItems.map(item => (
                <div key={item.product.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800">{item.product.name}</p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} {item.product.unit} × ₹{item.product.price}
                    </p>
                  </div>
                  <p className="font-semibold text-gray-800">
                    ₹{(item.product.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
              <div className="border-t border-gray-200 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800">Total:</span>
                  <span className="text-2xl font-bold text-green-600">₹{calculateTotal()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Delivery Details */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Delivery Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <MapPin className="inline w-4 h-4 mr-1" />
                  Delivery Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
                  placeholder="Enter full delivery address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Phone className="inline w-4 h-4 mr-1" />
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
                  placeholder="Enter phone number"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              <CreditCard className="inline w-5 h-5 mr-1" />
              Payment Method
            </h3>
            <div className="space-y-2">
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-300 transition-all">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <p className="font-medium text-gray-800">Cash on Delivery</p>
                  <p className="text-sm text-gray-600">Pay when you receive the order</p>
                </div>
              </label>

              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-300 transition-all">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <div>
                  <p className="font-medium text-gray-800">Online Payment</p>
                  <p className="text-sm text-gray-600">UPI / Card / Net Banking</p>
                </div>
              </label>
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Notes (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows="2"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none"
              placeholder="Any special instructions..."
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className={`flex-1 flex items-center justify-center gap-2 py-3 ${
                isProcessing 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-green-600 hover:bg-green-700'
              } text-white rounded-lg font-semibold transition-all shadow-lg`}
            >
              <CheckCircle className="w-5 h-5" />
              {isProcessing ? 'Processing...' : 'Place Order'}
            </button>
            <button
              onClick={onCancel}
              disabled={isProcessing}
              className={`px-6 py-3 ${
                isProcessing 
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              } rounded-lg font-semibold transition-all`}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
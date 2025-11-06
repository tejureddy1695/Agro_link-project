import React, { useState } from 'react';
import { MapPin, Phone, CreditCard, CheckCircle, Loader2 } from 'lucide-react';

const Checkout = ({ cartItems = [], buyerData = {}, onOrderPlaced = () => {}, onCancel = () => {} }) => {
  const [deliveryAddress, setDeliveryAddress] = useState(buyerData?.location || '');
  const [phone, setPhone] = useState(buyerData?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + (item.product.price * item.quantity), 0).toFixed(2);
  };

  const handlePlaceOrder = async () => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      // Basic validation
      if (!deliveryAddress.trim()) throw new Error('Please enter delivery address');
      if (!phone.trim()) throw new Error('Please enter phone number');
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(phone.replace(/[\\s-]/g, ''))) throw new Error('Please enter a valid 10-digit phone number');
      if (!cartItems || cartItems.length === 0) throw new Error('Your cart is empty');

      // Verify availability
      for (const item of cartItems) {
        const productData = localStorage.getItem(`product_${item.product.id}`);
        if (!productData) throw new Error(`Product "${item.product.name}" is no longer available`);
        const currentProduct = JSON.parse(productData);
        if (currentProduct.status !== 'available') throw new Error(`Product "${item.product.name}" is no longer available`);
        if (currentProduct.quantity < item.quantity) throw new Error(`Only ${currentProduct.quantity} ${currentProduct.unit} of "${currentProduct.name}" are available`);
      }

      // Group items by farmer
      const farmerOrders = {};
      cartItems.forEach(item => {
        const farmerEmail = item.product.farmerEmail;
        if (!farmerOrders[farmerEmail]) farmerOrders[farmerEmail] = { items: [], total: 0 };
        farmerOrders[farmerEmail].items.push(item);
        farmerOrders[farmerEmail].total += item.product.price * item.quantity;
      });

      // Build order objects
      const orders = Object.keys(farmerOrders).map(farmerEmail => {
        const orderItems = farmerOrders[farmerEmail].items;
        const total = farmerOrders[farmerEmail].total;
        return {
          id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          buyerEmail: buyerData.email,
          buyerName: buyerData.name,
          farmerEmail,
          items: orderItems,
          total: Number(total).toFixed(2),
          deliveryAddress,
          phone,
          paymentMethod,
          notes,
          status: 'pending',
          createdAt: new Date().toISOString()
        };
      });

      // Save orders and update indices
      const globalOrders = JSON.parse(localStorage.getItem('orders') || '[]');

      for (const order of orders) {
        // Try saving full order object under order_{id}
        try {
          localStorage.setItem(`order_${order.id}`, JSON.stringify(order));
        } catch (e) {
          console.warn(`Could not save full order ${order.id}:`, e);
          // fallback: save minimal
          const minimal = {
            id: order.id,
            buyerEmail: order.buyerEmail,
            buyerName: order.buyerName,
            farmerEmail: order.farmerEmail,
            total: order.total,
            status: order.status,
            createdAt: order.createdAt,
            items: order.items.map(it => ({ pid: it.product.id, q: it.quantity, p: it.product.price }))
          };
          localStorage.setItem(`order_min_${order.id}`, JSON.stringify(minimal));
        }

        // Append to global 'orders' array so FarmerOrders can read it
        try {
          globalOrders.push(order);
        } catch (e) {
          console.warn('Failed to append to global orders array:', e);
        }

        // Update buyer's order list
        try {
          const buyerKey = `orders_${buyerData.email}`;
          const bList = JSON.parse(localStorage.getItem(buyerKey) || '[]');
          bList.push(order.id);
          localStorage.setItem(buyerKey, JSON.stringify(bList.slice(-50)));
        } catch (e) {
          console.warn('Failed to update buyer orders list:', e);
        }

        // Update farmer's order list
        try {
          const farmerKey = `orders_${order.farmerEmail}`;
          const fList = JSON.parse(localStorage.getItem(farmerKey) || '[]');
          fList.push(order.id);
          localStorage.setItem(farmerKey, JSON.stringify(fList.slice(-50)));
        } catch (e) {
          console.warn('Failed to update farmer orders list:', e);
        }

        // Update order_index (lightweight index)
        try {
          const idx = JSON.parse(localStorage.getItem('order_index') || '[]');
          idx.push({ id: order.id, buyerEmail: order.buyerEmail, farmerEmail: order.farmerEmail, status: order.status, createdAt: order.createdAt });
          localStorage.setItem('order_index', JSON.stringify(idx.slice(-100)));
        } catch (e) {
          console.warn('Failed to update order_index:', e);
        }
      }

      // Persist global orders array (trim to recent 200 to avoid quota)
      try {
        localStorage.setItem('orders', JSON.stringify(globalOrders.slice(-200)));
      } catch (e) {
        console.warn('Failed to save global orders array:', e);
      }

      // Update product quantities
      for (const item of cartItems) {
        try {
          const productData = localStorage.getItem(`product_${item.product.id}`);
          if (!productData) throw new Error(`Product "${item.product.name}" data not found`);
          const product = JSON.parse(productData);
          if (product.quantity < item.quantity) throw new Error(`Product "${item.product.name}" quantity changed`);
          const newQuantity = product.quantity - item.quantity;
          const newStatus = newQuantity <= 0 ? 'sold' : 'available';
          const minimalProduct = { id: product.id, name: product.name, price: product.price, unit: product.unit, quantity: newQuantity, status: newStatus, farmerEmail: product.farmerEmail };
          try { localStorage.setItem(`product_${product.id}`, JSON.stringify(minimalProduct)); } catch (e) { localStorage.setItem(`product_min_${product.id}`, JSON.stringify({ id: product.id, q: newQuantity, s: newStatus })); }
        } catch (e) {
          console.error('Error updating product quantities:', e);
        }
      }

      // Clear cart
      try {
        localStorage.removeItem(`cart_${buyerData.email}`);
        sessionStorage.removeItem(`cart_${buyerData.email}`);
        localStorage.setItem(`cart_${buyerData.email}`, JSON.stringify([]));
      } catch (e) { console.warn('Failed to clear cart:', e); }

      // Notify parent with created orders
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
        <div className="bg-gradient-to-r from-green-600 to-blue-600 text-white p-6">
          <h2 className="text-2xl font-bold">Checkout</h2>
          <p className="text-green-100 mt-1">Complete your order</p>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Order Summary</h3>
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              {cartItems.map(item => (
                <div key={item.product.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-gray-800">{item.product.name}</p>
                    <p className="text-sm text-gray-600">{item.quantity} {item.product.unit} × ₹{item.product.price}</p>
                  </div>
                  <p className="font-semibold text-gray-800">₹{(item.product.price * item.quantity).toFixed(2)}</p>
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

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Delivery Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1"><MapPin className="inline w-4 h-4 mr-1" />Delivery Address <span className="text-red-500">*</span></label>
                <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} rows="3" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none" placeholder="Enter full delivery address" disabled={isProcessing} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1"><Phone className="inline w-4 h-4 mr-1" />Contact Number <span className="text-red-500">*</span></label>
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none" placeholder="Enter phone number" disabled={isProcessing} />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-3"><CreditCard className="inline w-5 h-5 mr-1" />Payment Method</h3>
            <div className="space-y-2">
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-300 transition-all">
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" disabled={isProcessing} />
                <div>
                  <p className="font-medium text-gray-800">Cash on Delivery</p>
                  <p className="text-sm text-gray-600">Pay when you receive the order</p>
                </div>
              </label>
              <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-green-300 transition-all">
                <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={(e) => setPaymentMethod(e.target.value)} className="mr-3" disabled={isProcessing} />
                <div>
                  <p className="font-medium text-gray-800">Online Payment</p>
                  <p className="text-sm text-gray-600">UPI / Card / Net Banking</p>
                </div>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="2" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-200 focus:outline-none" placeholder="Any special instructions..." disabled={isProcessing} />
          </div>

          <div className="flex gap-3 pt-4">
            <button onClick={handlePlaceOrder} disabled={isProcessing} className={`flex-1 flex items-center justify-center gap-2 py-3 ${isProcessing ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'} text-white rounded-lg font-semibold transition-all shadow-lg`}>
              {isProcessing ? (<><Loader2 className="w-5 h-5 animate-spin" />Processing...</>) : (<><CheckCircle className="w-5 h-5" />Place Order</>)}
            </button>
            <button onClick={onCancel} disabled={isProcessing} className={`px-6 py-3 ${isProcessing ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'} rounded-lg font-semibold transition-all`}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
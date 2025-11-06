import React, { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck, Calendar, MapPin, Phone } from 'lucide-react';

const BuyerOrders = ({ buyerEmail }) => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [buyerEmail]);

  const loadOrders = () => {
    try {
      // Get the order IDs for this buyer
      const orderIds = JSON.parse(localStorage.getItem(`orders_${buyerEmail}`) || '[]');
      console.log(`Loading ${orderIds.length} orders for ${buyerEmail}`);

      // Load each order
      const loadedOrders = [];
      for (const orderId of orderIds) {
        try {
          // Try to load full order first
          let orderData = localStorage.getItem(`order_${orderId}`);
          let isMinimal = false;

          // If full order not found, try minimal format
          if (!orderData) {
            orderData = localStorage.getItem(`order_min_${orderId}`);
            isMinimal = true;
          }

          if (orderData) {
            const order = JSON.parse(orderData);
            
            // If it's a minimal order, expand it
            if (isMinimal) {
              // Expand the minimal format back to full format
              const expandedOrder = {
                id: order.id,
                buyerEmail: order.bid,
                buyerName: order.bn,
                farmerEmail: order.fid,
                total: order.t,
                status: order.s,
                createdAt: order.d,
                items: order.items.map(item => {
                  // Try to get full product data
                  try {
                    const productData = localStorage.getItem(`product_${item.pid}`);
                    if (productData) {
                      const product = JSON.parse(productData);
                      return {
                        quantity: item.q,
                        product: {
                          ...product,
                          price: item.p // Use the price from the order time
                        }
                      };
                    }
                  } catch (e) {
                    console.warn(`Failed to load product ${item.pid}:`, e);
                  }
                  
                  // Fallback to minimal product data
                  return {
                    quantity: item.q,
                    product: {
                      id: item.pid,
                      price: item.p,
                      name: `Product ${item.pid}`,
                      unit: 'unit'
                    }
                  };
                })
              };
              loadedOrders.push(expandedOrder);
            } else {
              loadedOrders.push(order);
            }
          }
        } catch (e) {
          console.warn(`Failed to load order ${orderId}:`, e);
        }
      }

      // Sort by date, newest first
      loadedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      console.log(`Loaded ${loadedOrders.length} orders successfully`);
      setOrders(loadedOrders);
    } catch (error) {
      console.error('Error loading orders:', error);
      setOrders([]);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'pending': 'bg-yellow-100 text-yellow-700 border-yellow-300',
      'confirmed': 'bg-blue-100 text-blue-700 border-blue-300',
      'shipped': 'bg-purple-100 text-purple-700 border-purple-300',
      'delivered': 'bg-green-100 text-green-700 border-green-300',
      'cancelled': 'bg-red-100 text-red-700 border-red-300'
    };
    return colors[status] || colors['pending'];
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock className="w-5 h-5" />;
      case 'confirmed': return <CheckCircle className="w-5 h-5" />;
      case 'shipped': return <Truck className="w-5 h-5" />;
      case 'delivered': return <CheckCircle className="w-5 h-5" />;
      case 'cancelled': return <XCircle className="w-5 h-5" />;
      default: return <Package className="w-5 h-5" />;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFarmerDetails = (farmerEmail) => {
    const farmerData = JSON.parse(localStorage.getItem(`farmer_${farmerEmail}`) || '{}');
    return farmerData;
  };

  const handleCancelOrder = (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      // Try to load and update full order first
      let orderData = localStorage.getItem(`order_${orderId}`);
      let isMinimal = false;

      // If full order not found, try minimal format
      if (!orderData) {
        orderData = localStorage.getItem(`order_min_${orderId}`);
        isMinimal = true;
      }

      if (orderData) {
        const order = JSON.parse(orderData);
        
        if (isMinimal) {
          // Update minimal format
          const updatedOrder = { ...order, s: 'cancelled' };
          localStorage.setItem(`order_min_${orderId}`, JSON.stringify(updatedOrder));
        } else {
          // Update full format
          const updatedOrder = { ...order, status: 'cancelled' };
          localStorage.setItem(`order_${orderId}`, JSON.stringify(updatedOrder));
        }

        // Update order index
        try {
          const orderIndex = JSON.parse(localStorage.getItem('order_index') || '[]');
          const updatedIndex = orderIndex.map(o => {
            if (o.id === orderId) {
              return { ...o, status: 'cancelled' };
            }
            return o;
          });
          localStorage.setItem('order_index', JSON.stringify(updatedIndex));
        } catch (e) {
          console.warn('Failed to update order index:', e);
        }

        loadOrders();
        alert('Order cancelled successfully');
      } else {
        throw new Error('Order not found');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    }
  };

  const handleDeleteOrder = (orderId) => {
    if (!window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      return;
    }

    try {
      // Remove order from both storage formats
      localStorage.removeItem(`order_${orderId}`);
      localStorage.removeItem(`order_min_${orderId}`);

      // Remove from buyer's order list
      try {
        const buyerOrders = JSON.parse(localStorage.getItem(`orders_${buyerEmail}`) || '[]');
        const updatedBuyerOrders = buyerOrders.filter(id => id !== orderId);
        localStorage.setItem(`orders_${buyerEmail}`, JSON.stringify(updatedBuyerOrders));
      } catch (e) {
        console.warn('Failed to update buyer order list:', e);
      }

      // Update order index
      try {
        const orderIndex = JSON.parse(localStorage.getItem('order_index') || '[]');
        const updatedIndex = orderIndex.filter(o => o.id !== orderId);
        localStorage.setItem('order_index', JSON.stringify(updatedIndex));
      } catch (e) {
        console.warn('Failed to update order index:', e);
      }

      loadOrders();
      alert('Order deleted successfully');
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Failed to delete order. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">My Orders</h2>
        <span className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold">
          {orders.length} Order{orders.length !== 1 ? 's' : ''}
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-md border border-gray-200">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
          <p className="text-gray-600">Start shopping to see your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const farmer = getFarmerDetails(order.farmerEmail);
            return (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all"
              >
                {/* Order Header */}
                <div className="bg-gray-50 p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border-2 flex items-center gap-2 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      <span className="text-sm text-gray-600">Order #{order.id}</span>
                    </div>
                    <div className="flex gap-2">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-lg hover:bg-yellow-200 transition-all font-medium"
                        >
                          Cancel
                        </button>
                      )}
                      {(order.status === 'cancelled' || order.status === 'delivered') && (
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-lg hover:bg-red-200 transition-all font-medium"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                        className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                      >
                        {selectedOrder?.id === order.id ? 'Hide Details' : 'View Details'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm text-gray-600">
                        <Calendar className="inline w-4 h-4 mr-1" />
                        {formatDate(order.createdAt)}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Farmer: <span className="font-medium">{farmer.name || 'Unknown'}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">₹{order.total}</p>
                      <p className="text-sm text-gray-600">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                    </div>
                  </div>

                  {/* Items Preview */}
                  <div className="space-y-2">
                    {order.items.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-700">{item.product.name} ({item.quantity} {item.product.unit})</span>
                        <span className="font-medium text-gray-800">₹{(item.product.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    {order.items.length > 2 && (
                      <p className="text-sm text-gray-500">+ {order.items.length - 2} more item{order.items.length - 2 !== 1 ? 's' : ''}</p>
                    )}
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedOrder?.id === order.id && (
                  <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <h4 className="font-semibold text-gray-800 mb-3">Order Details</h4>
                    
                    {/* All Items */}
                    <div className="bg-white rounded-lg p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Items:</p>
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm py-1">
                          <span className="text-gray-700">
                            {item.product.name} - {item.quantity} {item.product.unit} × ₹{item.product.price}
                          </span>
                          <span className="font-medium text-gray-800">
                            ₹{(item.product.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Delivery Address */}
                    <div className="bg-white rounded-lg p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">
                        <MapPin className="inline w-4 h-4 mr-1" />
                        Delivery Address:
                      </p>
                      <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
                    </div>

                    {/* Contact */}
                    <div className="bg-white rounded-lg p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">
                        <Phone className="inline w-4 h-4 mr-1" />
                        Contact Number:
                      </p>
                      <p className="text-sm text-gray-600">{order.phone}</p>
                    </div>

                    {/* Farmer Contact */}
                    <div className="bg-white rounded-lg p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Farmer Details:</p>
                      <p className="text-sm text-gray-600">Name: {farmer.name || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Phone: {farmer.phone || 'N/A'}</p>
                      <p className="text-sm text-gray-600">Location: {farmer.location || 'N/A'}</p>
                    </div>

                    {/* Payment Method */}
                    <div className="bg-white rounded-lg p-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Payment Method:</p>
                      <p className="text-sm text-gray-600 capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                    </div>

                    {order.notes && (
                      <div className="bg-white rounded-lg p-3 mt-3">
                        <p className="text-sm font-semibold text-gray-700 mb-1">Notes:</p>
                        <p className="text-sm text-gray-600">{order.notes}</p>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-4 pt-4 border-t border-gray-200 flex gap-3">
                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleCancelOrder(order.id)}
                          className="flex-1 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-all font-medium"
                        >
                          Cancel Order
                        </button>
                      )}
                      {(order.status === 'cancelled' || order.status === 'delivered') && (
                        <button
                          onClick={() => handleDeleteOrder(order.id)}
                          className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-medium"
                        >
                          Delete Order
                        </button>
                      )}
                      <button
                        onClick={() => setSelectedOrder(null)}
                        className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BuyerOrders;

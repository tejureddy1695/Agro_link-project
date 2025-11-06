import React, { useState, useEffect } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck, Calendar, MapPin, Phone, Edit } from 'lucide-react';

const FarmerOrders = ({ farmerEmail }) => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [farmerEmail]);

  const loadOrders = () => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const myOrders = allOrders.filter(o => o.farmerEmail === farmerEmail);
    // Sort by date, newest first
    myOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setOrders(myOrders);
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const allOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updatedOrders = allOrders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    loadOrders();
    alert(`Order status updated to ${newStatus}`);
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

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'pending': 'confirmed',
      'confirmed': 'shipped',
      'shipped': 'delivered'
    };
    return statusFlow[currentStatus];
  };

  const getBuyerDetails = (buyerEmail) => {
    const buyerData = JSON.parse(localStorage.getItem(`buyer_${buyerEmail}`) || '{}');
    return buyerData;
  };

  const getOrderStats = () => {
    return {
      total: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      confirmed: orders.filter(o => o.status === 'confirmed').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length
    };
  };

  const stats = getOrderStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Orders Received</h2>
        <span className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-semibold">
          {orders.length} Order{orders.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-yellow-50 rounded-lg p-4 border-2 border-yellow-200">
          <p className="text-sm text-yellow-700 font-medium">Pending</p>
          <p className="text-2xl font-bold text-yellow-800">{stats.pending}</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 border-2 border-blue-200">
          <p className="text-sm text-blue-700 font-medium">Confirmed</p>
          <p className="text-2xl font-bold text-blue-800">{stats.confirmed}</p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4 border-2 border-purple-200">
          <p className="text-sm text-purple-700 font-medium">Shipped</p>
          <p className="text-2xl font-bold text-purple-800">{stats.shipped}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
          <p className="text-sm text-green-700 font-medium">Delivered</p>
          <p className="text-2xl font-bold text-green-800">{stats.delivered}</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-md border border-gray-200">
          <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
          <p className="text-gray-600">Orders from buyers will appear here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const buyer = getBuyerDetails(order.buyerEmail);
            const nextStatus = getNextStatus(order.status);
            
            return (
              <div
                key={order.id}
                className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all"
              >
                {/* Order Header */}
                <div className="bg-gray-50 p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border-2 flex items-center gap-2 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                      <span className="text-sm text-gray-600">Order #{order.id}</span>
                    </div>
                    <div className="flex gap-2">
                      {nextStatus && order.status !== 'delivered' && order.status !== 'cancelled' && (
                        <button
                          onClick={() => updateOrderStatus(order.id, nextStatus)}
                          className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-all flex items-center gap-1"
                        >
                          <Edit className="w-4 h-4" />
                          Mark as {nextStatus}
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
                        Buyer: <span className="font-medium">{order.buyerName}</span>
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

                    {/* Buyer Contact */}
                    <div className="bg-white rounded-lg p-3 mb-3">
                      <p className="text-sm font-semibold text-gray-700 mb-1">Buyer Details:</p>
                      <p className="text-sm text-gray-600">Name: {order.buyerName}</p>
                      <p className="text-sm text-gray-600">Email: {order.buyerEmail}</p>
                      {buyer.phone && <p className="text-sm text-gray-600">Phone: {buyer.phone}</p>}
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

                    {/* Status Update Actions */}
                    {order.status !== 'delivered' && order.status !== 'cancelled' && (
                      <div className="mt-4 flex gap-2">
                        {order.status === 'pending' && (
                          <button
                            onClick={() => updateOrderStatus(order.id, 'cancelled')}
                            className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-all"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    )}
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

export default FarmerOrders;

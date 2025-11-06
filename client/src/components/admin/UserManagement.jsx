import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  UserCheck,
  UserX,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  UserPlus,
  Filter,
  Star,
  MapPin,
  ShoppingBag,
  Home,
  Briefcase,
  Calendar,
  Phone,
  Mail,
  Shield,
  User as UserIcon
} from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load users from localStorage on component mount
  useEffect(() => {
    const loadUsers = () => {
      try {
        // Get all keys from localStorage
        const allKeys = Object.keys(localStorage);
        
        // Filter and get all users (farmers and buyers)
        const allUsers = [];
        
        allKeys.forEach(key => {
          if (key.startsWith('farmer_') || key.startsWith('buyer_')) {
            try {
              const userData = JSON.parse(localStorage.getItem(key));
              if (userData && userData.email) {
                allUsers.push({
                  ...userData,
                  id: key, // Using the storage key as ID
                  role: key.startsWith('farmer_') ? 'farmer' : 'buyer',
                  status: 'active', // Default status
                  isVerified: true, // Assuming verified by default
                  createdAt: userData.createdAt || new Date().toISOString(),
                  lastActive: userData.lastActive || new Date().toISOString()
                });
              }
            } catch (e) {
              console.warn(`Error parsing user data for key ${key}:`, e);
            }
          }
        });
        
        setUsers(allUsers);
        setFilteredUsers(allUsers);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUsers();
  }, []);

  // Filter users based on search term and role
  useEffect(() => {
    let filtered = [...users];

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        (user.name && user.name.toLowerCase().includes(term)) ||
        (user.email && user.email.toLowerCase().includes(term)) ||
        (user.phone && user.phone.includes(term)) ||
        (user.farmName && user.farmName.toLowerCase().includes(term)) ||
        (user.company && user.company.toLowerCase().includes(term))
      );
    }

    // Filter by role
    if (filterRole !== 'all') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, filterRole]);

  // Handle user status changes (verify/unverify, activate/suspend/ban)
  const handleStatusChange = (userId, action) => {
    const updatedUsers = users.map(user => {
      if (user.id === userId) {
        const updatedUser = { ...user };
        
        switch (action) {
          case 'verify':
            updatedUser.isVerified = true;
            break;
          case 'unverify':
            updatedUser.isVerified = false;
            break;
          case 'activate':
            updatedUser.status = 'active';
            break;
          case 'suspend':
            updatedUser.status = 'suspended';
            break;
          case 'ban':
            updatedUser.status = 'banned';
            break;
          default:
            break;
        }
        
        // Update last modified timestamp
        updatedUser.updatedAt = new Date().toISOString();
        return updatedUser;
      }
      return user;
    });

    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    // Show success message
    const user = users.find(u => u.id === userId);
    const actionText = action === 'verify' ? 'verified' : 
                      action === 'unverify' ? 'unverified' :
                      action === 'activate' ? 'activated' :
                      action === 'suspend' ? 'suspended' : 'banned';
    alert(`User ${user?.name || ''} has been ${actionText} successfully.`);
  };

  // Handle user deletion
  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      const updatedUsers = users.filter(user => user.id !== userId);
      setUsers(updatedUsers);
      localStorage.setItem('users', JSON.stringify(updatedUsers));
      alert('User deleted successfully.');
    }
  };

  // Get status badge based on user status
  const getStatusBadge = (user) => {
    if (user.status === 'banned') {
      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Banned</span>;
    }
    if (user.status === 'suspended') {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">Suspended</span>;
    }
    if (user.isVerified) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Verified</span>;
    }
    return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">Pending</span>;
  };

  // View user details in a modal
  const viewUserDetails = (user) => {
    setSelectedUser(user);
    setShowUserDetails(true);
  };

  // Close the user details modal
  const closeUserDetails = () => {
    setShowUserDetails(false);
    setSelectedUser(null);
  };

  // Format date to a readable string
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header with title and add user button */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
          <p className="text-sm text-gray-500">Manage all farmers and buyers in the system</p>
        </div>
        <button 
          className="mt-4 md:mt-0 flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          onClick={() => {
            // TODO: Implement add new user functionality
            alert('Add new user functionality will be implemented here');
          }}
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Add New User
        </button>
      </div>

      {/* Search and filter bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search users by name, email, phone, farm, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="text-gray-500 w-4 h-4" />
            <select
              className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-lg"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Users</option>
              <option value="farmer">Farmers</option>
              <option value="buyer">Buyers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <UserIcon className="h-5 w-5 text-gray-500" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name || 'N/A'}</div>
                          <div className="text-sm text-gray-500">
                            {user.role === 'farmer' ? (
                              <span className="flex items-center">
                                <Home className="h-3.5 w-3.5 mr-1 text-green-600" />
                                {user.farmName || 'Farmer'}
                              </span>
                            ) : user.role === 'buyer' ? (
                              <span className="flex items-center">
                                <Briefcase className="h-3.5 w-3.5 mr-1 text-blue-600" />
                                {user.company || 'Buyer'}
                              </span>
                            ) : (
                              <span className="flex items-center">
                                <Shield className="h-3.5 w-3.5 mr-1 text-purple-600" />
                                Administrator
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        user.role === 'farmer' ? 'bg-green-100 text-green-800' :
                        user.role === 'buyer' ? 'bg-blue-100 text-blue-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {user.role || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{user.email}</div>
                      {user.phone && (
                        <div className="text-sm text-gray-500 flex items-center">
                          <Phone className="h-3.5 w-3.5 mr-1" />
                          {user.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(user)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => viewUserDetails(user)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleStatusChange(user.id, user.isVerified ? 'unverify' : 'verify')}
                        className={`mr-4 ${user.isVerified ? 'text-yellow-600 hover:text-yellow-900' : 'text-green-600 hover:text-green-900'}`}
                        title={user.isVerified ? 'Unverify User' : 'Verify User'}
                      >
                        {user.isVerified ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                      </button>
                      {user.role !== 'admin' && (
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                    No users found. Try adjusting your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">User Details</h3>
                  <p className="text-sm text-gray-500">
                    {selectedUser.role === 'farmer' ? 'Farmer' : selectedUser.role === 'buyer' ? 'Buyer' : 'Admin'} Profile
                  </p>
                </div>
                <button
                  onClick={closeUserDetails}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <span className="sr-only">Close</span>
                  <XCircle className="h-6 w-6" />
                </button>
              </div>

              {/* User Information */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <div className="flex flex-col md:flex-row md:items-center md:space-x-6">
                  <div className="flex-shrink-0 mb-4 md:mb-0">
                    <div className="h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center">
                      <UserIcon className="h-12 w-12 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{selectedUser.name}</h4>
                        <div className="flex items-center mt-1">
                          <Mail className="h-4 w-4 text-gray-500 mr-1.5" />
                          <span className="text-sm text-gray-600">{selectedUser.email}</span>
                        </div>
                        {selectedUser.phone && (
                          <div className="flex items-center mt-1">
                            <Phone className="h-4 w-4 text-gray-500 mr-1.5" />
                            <span className="text-sm text-gray-600">{selectedUser.phone}</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-4 md:mt-0">
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-500 mr-2">Status:</span>
                          {getStatusBadge(selectedUser)}
                        </div>
                        <div className="mt-2 text-sm text-gray-500">
                          <span className="font-medium">Joined:</span>{' '}
                          {formatDate(selectedUser.createdAt)}
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          <span className="font-medium">Last Active:</span>{' '}
                          {formatDate(selectedUser.lastActive)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Role-Specific Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Farmer Details */}
                {selectedUser.role === 'farmer' && (
                  <div className="bg-green-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-green-800 mb-3 flex items-center">
                      <Home className="h-4 w-4 mr-2" />
                      Farmer Information
                    </h4>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs font-medium text-green-700">Farm Name</dt>
                        <dd className="mt-1 text-sm text-gray-900">{selectedUser.farmName || 'Not specified'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-green-700">Location</dt>
                        <dd className="mt-1 text-sm text-gray-900 flex items-center">
                          <MapPin className="h-3.5 w-3.5 mr-1.5 text-green-600" />
                          {selectedUser.location || 'Not specified'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-green-700">Products</dt>
                        <dd className="mt-1">
                          {selectedUser.products && selectedUser.products.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {selectedUser.products.map((product, index) => (
                                <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  {product}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">No products listed</span>
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-green-700">Rating</dt>
                        <dd className="mt-1">
                          {selectedUser.rating ? (
                            <div className="flex items-center">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${star <= Math.round(selectedUser.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                />
                              ))}
                              <span className="ml-1 text-sm text-gray-600">
                                ({selectedUser.rating.toFixed(1)} · {selectedUser.ratingCount || 0} reviews)
                              </span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">No ratings yet</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {/* Buyer Details */}
                {selectedUser.role === 'buyer' && (
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-800 mb-3 flex items-center">
                      <ShoppingBag className="h-4 w-4 mr-2" />
                      Buyer Information
                    </h4>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs font-medium text-blue-700">Company</dt>
                        <dd className="mt-1 text-sm text-gray-900">{selectedUser.company || 'Not specified'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-blue-700">Business Type</dt>
                        <dd className="mt-1 text-sm text-gray-900">{selectedUser.businessType || 'Not specified'}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-blue-700">Purchase History</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {selectedUser.purchaseCount ? (
                            <span>{selectedUser.purchaseCount} completed orders</span>
                          ) : (
                            'No purchase history'
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-blue-700">Member Since</dt>
                        <dd className="mt-1 text-sm text-gray-900">
                          {formatDate(selectedUser.memberSince || selectedUser.createdAt)}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {/* Admin Details */}
                {selectedUser.role === 'admin' && (
                  <div className="bg-purple-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-purple-800 mb-3 flex items-center">
                      <Shield className="h-4 w-4 mr-2" />
                      Administrator Information
                    </h4>
                    <p className="text-sm text-gray-700">
                      This user has administrative privileges and full access to the system.
                    </p>
                    <div className="mt-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Full Access
                      </span>
                    </div>
                  </div>
                )}

                {/* Activity Log (Placeholder) */}
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-800 mb-3 flex items-center">
                    <Calendar className="h-4 w-4 mr-2" />
                    Recent Activity
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center mr-3 mt-0.5">
                        <UserCheck className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-800">
                          Account {selectedUser.isVerified ? 'verified' : 'created'} on {formatDate(selectedUser.createdAt)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {selectedUser.isVerified ? 'Email verification completed' : 'Pending email verification'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-green-100 flex items-center justify-center mr-3 mt-0.5">
                        <Calendar className="h-4 w-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-800">
                          Last active {formatDate(selectedUser.lastActive)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {selectedUser.lastActive ? 'User is active' : 'No recent activity'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-6 border-t border-gray-200 flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                <button
                  type="button"
                  onClick={closeUserDetails}
                  className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Close
                </button>
                {selectedUser.role !== 'admin' && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleStatusChange(
                          selectedUser.id, 
                          selectedUser.status === 'active' ? 'suspend' : 'activate'
                        );
                        closeUserDetails();
                      }}
                      className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                        selectedUser.status === 'active' 
                          ? 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500' 
                          : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
                      } focus:outline-none focus:ring-2 focus:ring-offset-2`}
                    >
                      {selectedUser.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Are you sure you want to delete ${selectedUser.name}'s account? This action cannot be undone.`)) {
                          handleDeleteUser(selectedUser.id);
                          closeUserDetails();
                        }
                      }}
                      className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                      Delete Account
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;

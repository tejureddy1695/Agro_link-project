import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Filter,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flag,
  User,
  Star,
  Calendar,
  Package
} from 'lucide-react';

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [filteredReviews, setFilteredReviews] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [selectedReview, setSelectedReview] = useState(null);
  const [showReviewDetails, setShowReviewDetails] = useState(false);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadReviews();
    loadProducts();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, searchTerm, filterStatus, filterRating]);

  const loadReviews = () => {
    const reviewsData = JSON.parse(localStorage.getItem('product_reviews') || '[]');
    setReviews(reviewsData);
  };

  const loadProducts = () => {
    const productsData = JSON.parse(localStorage.getItem('products') || '[]');
    setProducts(productsData);
  };

  const filterReviews = () => {
    let filtered = reviews;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(review =>
        review.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.buyerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(review => {
        switch (filterStatus) {
          case 'flagged':
            return review.isFlagged;
          case 'reported':
            return review.reports && review.reports.length > 0;
          case 'verified':
            return review.isVerified;
          default:
            return true;
        }
      });
    }

    // Filter by rating
    if (filterRating !== 'all') {
      filtered = filtered.filter(review => review.rating === parseInt(filterRating));
    }

    setFilteredReviews(filtered);
  };

  const handleStatusChange = (reviewId, action) => {
    const updatedReviews = reviews.map(review => {
      if (review.id === reviewId) {
        switch (action) {
          case 'approve':
            return { ...review, isApproved: true, isFlagged: false };
          case 'flag':
            return { ...review, isFlagged: true };
          case 'unflag':
            return { ...review, isFlagged: false };
          case 'delete':
            return { ...review, isDeleted: true };
          default:
            return review;
        }
      }
      return review;
    });

    setReviews(updatedReviews);
    localStorage.setItem('product_reviews', JSON.stringify(updatedReviews));
  };

  const handleReportReview = (reviewId, reason) => {
    const updatedReviews = reviews.map(review => {
      if (review.id === reviewId) {
        const reports = review.reports || [];
        return {
          ...review,
          reports: [...reports, {
            reason,
            reportedBy: 'admin',
            date: new Date().toISOString()
          }],
          isFlagged: true
        };
      }
      return review;
    });

    setReviews(updatedReviews);
    localStorage.setItem('product_reviews', JSON.stringify(updatedReviews));
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };

  const getStatusBadge = (review) => {
    if (review.isDeleted) {
      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Deleted</span>;
    }
    if (review.isFlagged) {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">Flagged</span>;
    }
    if (review.isApproved) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Approved</span>;
    }
    return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">Pending</span>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${
          index < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Review Management</h2>
        <div className="flex items-center space-x-3">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
            {filteredReviews.length} Reviews
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search reviews by text or reviewer name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="md:w-48">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="flagged">Flagged</option>
              <option value="reported">Reported</option>
              <option value="verified">Verified</option>
            </select>
          </div>
          <div className="md:w-48">
            <select
              value={filterRating}
              onChange={(e) => setFilterRating(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {filteredReviews.map((review) => (
          <div key={review.id} className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 ${review.isDeleted ? 'opacity-60' : ''}`}>
            <div className="flex justify-between items-start">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-gray-900">{review.buyerName}</h4>
                    {getStatusBadge(review)}
                    {review.reports && review.reports.length > 0 && (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                        {review.reports.length} Report{review.reports.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-4 mb-3">
                    <div className="flex items-center">
                      {renderStars(review.rating)}
                      <span className="ml-1 text-sm text-gray-600">({review.rating})</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-4 h-4 mr-1" />
                      {formatDate(review.date)}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Package className="w-4 h-4 mr-1" />
                      {getProductName(review.productId)}
                    </div>
                  </div>

                  <p className="text-gray-700 mb-3">{review.text}</p>

                  {review.isEdited && (
                    <p className="text-xs text-gray-400 italic">Edited</p>
                  )}

                  {review.reports && review.reports.length > 0 && (
                    <div className="mt-3 p-3 bg-red-50 rounded-lg">
                      <h5 className="text-sm font-medium text-red-800 mb-1">Reports:</h5>
                      {review.reports.map((report, index) => (
                        <p key={index} className="text-xs text-red-700">
                          • {report.reason} (reported {formatDate(report.date)})
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    setSelectedReview(review);
                    setShowReviewDetails(true);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>

                {!review.isApproved && !review.isDeleted && (
                  <button
                    onClick={() => handleStatusChange(review.id, 'approve')}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                    title="Approve"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}

                {!review.isFlagged && !review.isDeleted && (
                  <button
                    onClick={() => handleStatusChange(review.id, 'flag')}
                    className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                    title="Flag for Review"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                )}

                {review.isFlagged && !review.isDeleted && (
                  <button
                    onClick={() => handleStatusChange(review.id, 'unflag')}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Remove Flag"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}

                {!review.isDeleted && (
                  <button
                    onClick={() => handleStatusChange(review.id, 'delete')}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredReviews.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h3>
          <p className="text-gray-500">Try adjusting your search or filter criteria</p>
        </div>
      )}

      {/* Review Details Modal */}
      {showReviewDetails && selectedReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-800">Review Details</h3>
                <button
                  onClick={() => setShowReviewDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Reviewer Info */}
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedReview.buyerName}</h4>
                    <p className="text-sm text-gray-500">{selectedReview.buyerEmail}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusBadge(selectedReview)}
                    </div>
                  </div>
                </div>

                {/* Review Content */}
                <div>
                  <div className="flex items-center mb-3">
                    {renderStars(selectedReview.rating)}
                    <span className="ml-2 text-sm text-gray-600">({selectedReview.rating}/5)</span>
                  </div>
                  <p className="text-gray-700 mb-2">{selectedReview.text}</p>
                  <p className="text-xs text-gray-400">
                    Posted on {formatDate(selectedReview.date)}
                    {selectedReview.isEdited && ' • Edited'}
                  </p>
                </div>

                {/* Product Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h5 className="font-medium text-gray-900 mb-2">Product</h5>
                  <p className="text-gray-700">{getProductName(selectedReview.productId)}</p>
                </div>

                {/* Reports */}
                {selectedReview.reports && selectedReview.reports.length > 0 && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <h5 className="font-medium text-red-900 mb-2">Reports ({selectedReview.reports.length})</h5>
                    {selectedReview.reports.map((report, index) => (
                      <div key={index} className="mb-2 last:mb-0">
                        <p className="text-sm text-red-800 font-medium">{report.reason}</p>
                        <p className="text-xs text-red-600">Reported on {formatDate(report.date)}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setShowReviewDetails(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Close
                  </button>

                  {!selectedReview.isApproved && !selectedReview.isDeleted && (
                    <button
                      onClick={() => {
                        handleStatusChange(selectedReview.id, 'approve');
                        setShowReviewDetails(false);
                      }}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Approve Review
                    </button>
                  )}

                  {!selectedReview.isDeleted && (
                    <button
                      onClick={() => {
                        handleStatusChange(selectedReview.id, 'delete');
                        setShowReviewDetails(false);
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                    >
                      Delete Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewManagement;

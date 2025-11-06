import { useState, useEffect } from 'react';
import { User, MessageSquare, Calendar, X, Edit2, Trash2, Check } from 'lucide-react';
import StarRating from './StarRating';

const ProductReview = ({ productId, buyerEmail, buyerName }) => {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load reviews for this product
  useEffect(() => {
    loadReviews();
  }, [productId]);

  const loadReviews = () => {
    const allReviews = JSON.parse(localStorage.getItem('product_reviews') || '[]');
    const productReviews = allReviews.filter(r => r.productId === productId);
    setReviews(productReviews);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating || !reviewText.trim()) return;
    
    setIsSubmitting(true);
    
    const allReviews = JSON.parse(localStorage.getItem('product_reviews') || '[]');
    const newReview = {
      id: Date.now().toString(),
      productId,
      buyerEmail,
      buyerName: buyerName || 'Anonymous',
      rating,
      text: reviewText,
      date: new Date().toISOString(),
      isEdited: false
    };

    if (editingReviewId) {
      // Update existing review
      const updatedReviews = allReviews.map(r => 
        r.id === editingReviewId 
          ? { ...newReview, id: editingReviewId, isEdited: true }
          : r
      );
      localStorage.setItem('product_reviews', JSON.stringify(updatedReviews));
      setEditingReviewId(null);
    } else {
      // Add new review
      localStorage.setItem('product_reviews', JSON.stringify([...allReviews, newReview]));
    }

    // Reset form
    setRating(0);
    setReviewText('');
    loadReviews();
    setIsSubmitting(false);
  };

  const handleEdit = (review) => {
    setEditingReviewId(review.id);
    setRating(review.rating);
    setReviewText(review.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      const allReviews = JSON.parse(localStorage.getItem('product_reviews') || '[]');
      const updatedReviews = allReviews.filter(r => r.id !== reviewId);
      localStorage.setItem('product_reviews', JSON.stringify(updatedReviews));
      loadReviews();
    }
  };

  // Calculate average rating
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 0;

  // Check if current user has already reviewed
  const userReview = reviews.find(r => r.buyerEmail === buyerEmail);

  return (
    <div className="space-y-6 mt-8">
      {/* Review Summary */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Customer Reviews</h3>
        
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Average Rating */}
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-800">{averageRating}</div>
            <StarRating 
              rating={parseFloat(averageRating)} 
              readOnly 
              showAverage={false}
              className="justify-center my-2"
            />
            <p className="text-sm text-gray-500">
              Based on {reviews.length} review{reviews.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          {/* Rating Distribution */}
          <div className="flex-1 w-full">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = reviews.filter(r => Math.round(r.rating) === star).length;
              const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              
              return (
                <div key={star} className="flex items-center mb-2">
                  <span className="w-8 text-sm font-medium text-gray-700">{star} star</span>
                  <div className="flex-1 h-2.5 bg-gray-200 rounded-full mx-2">
                    <div 
                      className="h-full bg-yellow-400 rounded-full" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add/Edit Review Form */}
      {(!userReview || editingReviewId) && buyerEmail && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">
            {editingReviewId ? 'Edit Your Review' : 'Write a Review'}
          </h4>
          
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Rating
              </label>
              <StarRating 
                rating={rating} 
                onRatingChange={setRating}
                readOnly={false}
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-2">
                Your Review
              </label>
              <textarea
                id="review"
                rows="4"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Share your experience with this product..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                required
              />
            </div>
            
            <div className="flex justify-end space-x-3">
              {editingReviewId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingReviewId(null);
                    setRating(0);
                    setReviewText('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={isSubmitting || !rating || !reviewText.trim()}
                className={`px-6 py-2 rounded-lg font-medium ${
                  isSubmitting || !rating || !reviewText.trim()
                    ? 'bg-blue-300 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">
                      {review.buyerName}
                    </h5>
                    <div className="flex items-center text-sm text-gray-500">
                      <Calendar className="w-3.5 h-3.5 mr-1" />
                      {new Date(review.date).toLocaleDateString()}
                      {review.isEdited && (
                        <span className="ml-2 text-xs text-gray-400">(edited)</span>
                      )}
                    </div>
                  </div>
                </div>
                
                {review.buyerEmail === buyerEmail && (
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEdit(review)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full"
                      title="Edit review"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(review.id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full"
                      title="Delete review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="mt-3">
                <StarRating rating={review.rating} readOnly size="sm" showAverage={false} />
                <p className="mt-2 text-gray-700">{review.text}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm border border-gray-100">
            <MessageSquare className="w-10 h-10 mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500">No reviews yet. Be the first to review this product!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductReview;

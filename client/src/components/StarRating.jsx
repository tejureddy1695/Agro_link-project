import { useState, useEffect } from 'react';
import { Star, StarHalf } from 'lucide-react';

const StarRating = ({ 
  rating = 0, 
  onRatingChange, 
  size = 5, 
  readOnly = false,
  showAverage = true
}) => {
  const [hoverRating, setHoverRating] = useState(0);
  const [currentRating, setCurrentRating] = useState(rating);
  
  useEffect(() => {
    setCurrentRating(rating);
  }, [rating]);

  const handleClick = (value) => {
    if (!readOnly) {
      setCurrentRating(value);
      if (onRatingChange) onRatingChange(value);
    }
  };

  const handleMouseEnter = (value) => {
    if (!readOnly) setHoverRating(value);
  };

  const handleMouseLeave = () => {
    if (!readOnly) setHoverRating(0);
  };

  const renderStar = (index) => {
    const ratingValue = index + 1;
    const displayRating = hoverRating || currentRating;
    const isFilled = ratingValue <= displayRating;
    const isHalfFilled = !isFilled && ratingValue - 0.5 <= displayRating && displayRating < ratingValue;

    return (
      <span
        key={index}
        className={`${!readOnly ? 'cursor-pointer' : 'cursor-default'}`}
        onClick={() => handleClick(ratingValue)}
        onMouseEnter={() => handleMouseEnter(ratingValue)}
        onMouseLeave={handleMouseLeave}
      >
        {isFilled ? (
          <Star className={`${!readOnly ? 'text-yellow-400' : 'text-yellow-400'} ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} fill="currentColor" />
        ) : isHalfFilled ? (
          <StarHalf className={`text-yellow-400 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} fill="currentColor" />
        ) : (
          <Star className={`text-gray-300 ${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'}`} fill="currentColor" />
        )}
      </span>
    );
  };

  return (
    <div className="flex items-center">
      <div className="flex">
        {[...Array(5)].map((_, index) => renderStar(index))}
      </div>
      {showAverage && currentRating > 0 && (
        <span className="ml-2 text-sm text-gray-600">
          {currentRating.toFixed(1)} {readOnly && '(from reviews)'}
        </span>
      )}
    </div>
  );
};

export default StarRating;

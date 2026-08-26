import React, { useState } from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({ currentRating, onRatingSubmit, readonly = false, size = "w-6 h-6" }) => {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex items-center space-x-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={`${readonly ? 'cursor-default' : 'cursor-pointer focus:outline-none transform hover:scale-110'} transition-transform duration-150 p-0.5`}
          onClick={() => !readonly && onRatingSubmit && onRatingSubmit(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          title={readonly ? `Rating: ${currentRating}` : `Rate ${star} star${star > 1 ? 's' : ''}`}
        >
          <Star
            className={`${size} ${
              star <= (hover || currentRating)
                ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                : 'text-slate-600 fill-slate-800'
            } transition-colors duration-150`}
          />
        </button>
      ))}
    </div>
  );
};

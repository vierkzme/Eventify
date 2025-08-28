import React, { useState } from 'react';
import { CalendarIcon } from './Icons';

interface EventImageProps {
  imageUrl?: string;
  eventName: string;
  className?: string;
  fallbackIcon?: React.ReactNode;
  showLoadingState?: boolean;
}

const EventImage: React.FC<EventImageProps> = ({
  imageUrl,
  eventName,
  className = "h-40 w-full object-cover",
  fallbackIcon,
  showLoadingState = true
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  // Construct proper image URL
  const getImageUrl = (url: string) => {
    if (url.startsWith('http')) {
      return url;
    }
    return `http://localhost:3002${url}`;
  };

  // Show fallback if no image URL or error occurred
  if (!imageUrl || hasError) {
    return (
      <div className={`bg-slate-200 dark:bg-slate-700 flex items-center justify-center ${className}`}>
        {fallbackIcon || <CalendarIcon className="w-16 h-16 text-slate-400 dark:text-slate-500" />}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className.includes('h-') ? '' : 'h-40'} ${className.includes('w-') ? '' : 'w-full'}`}>
      {/* Loading state */}
      {isLoading && showLoadingState && (
        <div className="absolute inset-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center animate-pulse">
          <div className="w-8 h-8 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      
      {/* Actual image */}
      <img
        src={getImageUrl(imageUrl)}
        alt={eventName}
        className={className}
        onLoad={handleImageLoad}
        onError={handleImageError}
        style={{ display: hasError ? 'none' : 'block' }}
      />
      
      {/* Fallback shown on error */}
      {hasError && (
        <div className={`absolute inset-0 bg-slate-200 dark:bg-slate-700 flex items-center justify-center ${className}`}>
          {fallbackIcon || <CalendarIcon className="w-16 h-16 text-slate-400 dark:text-slate-500" />}
        </div>
      )}
    </div>
  );
};

export default EventImage;

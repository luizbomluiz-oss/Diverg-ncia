import React, { useState } from 'react';
import { getIndustryImage } from '../data/industryImages';

interface IndustryCardImageProps {
  id: string;
  name?: string;
  category?: string;
  fallbackIcon?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  showBadgeIcon?: boolean;
  aspectRatio?: 'square' | 'video' | 'wide';
}

export const IndustryCardImage: React.FC<IndustryCardImageProps> = ({
  id,
  name,
  category,
  fallbackIcon = '🏭',
  className = '',
  size = 'md',
  showBadgeIcon = false,
  aspectRatio = 'square'
}) => {
  const [hasError, setHasError] = useState(false);
  const imageUrl = getIndustryImage(id || name || '', category);

  const sizeClasses = {
    sm: 'w-10 h-10 min-w-10',
    md: 'w-14 h-14 min-w-14',
    lg: 'w-20 h-20 min-w-20',
    hero: 'w-full h-36'
  }[size];

  const aspectClass = aspectRatio === 'video' ? 'aspect-video' : aspectRatio === 'wide' ? 'aspect-[16/9]' : 'aspect-square';

  if (hasError || !imageUrl) {
    return (
      <div 
        className={`${sizeClasses} ${className} bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center text-xl shadow-inner shrink-0 relative overflow-hidden`}
        title={name || id}
      >
        <span className="select-none">{fallbackIcon}</span>
      </div>
    );
  }

  return (
    <div 
      className={`relative shrink-0 overflow-hidden rounded-lg border border-slate-700/60 bg-slate-950 shadow-md group ${sizeClasses} ${className}`}
      title={name || id}
    >
      <img
        src={imageUrl}
        alt={name || id}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${aspectClass}`}
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent pointer-events-none" />
      {showBadgeIcon && fallbackIcon && (
        <span className="absolute bottom-1 right-1 text-[11px] bg-slate-900/90 backdrop-blur-xs px-1 py-0.5 rounded border border-slate-700/80 shadow leading-none select-none">
          {fallbackIcon}
        </span>
      )}
    </div>
  );
};

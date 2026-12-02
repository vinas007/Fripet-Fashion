import React, { useState, useEffect } from 'react';
import { cn } from '../../lib/utils';
import { ImageIcon } from 'lucide-react';

interface SmartImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide' | 'auto';
  fallback?: 'placeholder' | 'gradient' | 'none';
  onClick?: () => void;
}

const aspectMap = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[16/9]',
  auto: '',
};

export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  loading = 'lazy',
  aspectRatio = 'auto',
  fallback = 'placeholder',
  onClick,
}: SmartImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isInView, setIsInView] = useState(loading === 'eager');

  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (loading === 'eager' || isInView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [loading, isInView]);

  const showImage = src && !hasError && isInView;
  const showPlaceholder = (!src || hasError) && fallback === 'placeholder';
  const showGradient = (!src || hasError) && fallback === 'gradient';

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative overflow-hidden',
        aspectMap[aspectRatio],
        className,
      )}
      onClick={onClick}
    >
      {/* Loading shimmer */}
      {showImage && !isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-neutral-200/70" aria-hidden="true" />
      )}

      {/* Actual image */}
      {showImage && (
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => setHasError(true)}
          className={cn(
            'w-full h-full object-cover transition-opacity duration-500',
            isLoaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}

      {/* Elegant placeholder when no image */}
      {showPlaceholder && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-neutral-100 to-neutral-200">
          <div className="w-12 h-12 rounded-xl bg-white/60 flex items-center justify-center">
            <ImageIcon className="w-6 h-6 text-neutral-400" strokeWidth={1} />
          </div>
          <span className="mt-2 text-xs text-neutral-400 font-medium tracking-wide">FRIPET</span>
        </div>
      )}

      {/* Gradient fallback */}
      {showGradient && (
        <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-neutral-900" />
      )}
    </div>
  );
}

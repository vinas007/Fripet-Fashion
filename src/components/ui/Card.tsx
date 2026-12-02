import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  variant?: 'default' | 'glass' | 'elevated' | 'outline';
  hover?: boolean;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const variantStyles = {
  default: 'bg-white shadow-soft',
  glass: 'glass',
  elevated: 'bg-white shadow-soft-xl',
  outline: 'bg-white border border-neutral-200',
};

export function Card({
  variant = 'default',
  hover = true,
  children,
  className,
  onClick,
}: CardProps) {
  return (
    <div
      className={cn(
        'relative rounded-xl overflow-hidden',
        'transition-all duration-500 ease-out',
        variantStyles[variant],
        hover && 'hover:shadow-soft-xl hover:-translate-y-1',
        onClick && 'cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface CardImageProps {
  src: string;
  alt: string;
  aspectRatio?: 'square' | 'video' | 'portrait' | 'wide';
  className?: string;
}

const aspectStyles = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[16/9]',
};

export function CardImage({
  src,
  alt,
  aspectRatio = 'portrait',
  className,
}: CardImageProps) {
  return (
    <div className={cn('relative overflow-hidden', aspectStyles[aspectRatio], className)}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover img-zoom"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export function CardContent({ children, className }: CardContentProps) {
  return <div className={cn('p-5', className)}>{children}</div>;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
  as?: 'h2' | 'h3' | 'h4';
}

export function CardTitle({ children, className, as: Tag = 'h3' }: CardTitleProps) {
  return (
    <Tag className={cn('font-display text-lg font-semibold text-neutral-900', className)}>
      {children}
    </Tag>
  );
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function CardDescription({ children, className }: CardDescriptionProps) {
  return (
    <p className={cn('text-sm text-neutral-600 mt-1', className)}>{children}</p>
  );
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function CardFooter({ children, className }: CardFooterProps) {
  return (
    <div className={cn('px-5 pb-5 pt-0', className)}>{children}</div>
  );
}

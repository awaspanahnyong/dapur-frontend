import { useState, type ImgHTMLAttributes } from 'react';
import { FALLBACK_FOOD_IMAGE } from '@/utils/format';

interface FallbackImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  fallbackSrc?: string;
}

export function FallbackImage({
  src,
  fallbackSrc = FALLBACK_FOOD_IMAGE,
  alt,
  className = '',
  ...rest
}: FallbackImageProps) {
  const [hasError, setHasError] = useState(false);

  const effectiveSrc = !src || hasError ? fallbackSrc : src;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      onError={() => {
        if (!hasError) setHasError(true);
      }}
      className={className}
      loading="lazy"
      {...rest}
    />
  );
}

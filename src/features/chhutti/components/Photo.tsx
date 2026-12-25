import { PHOTOS, type Photo as PhotoFile, type PhotoId } from '../photos';

interface PhotoProps {
  id: PhotoId;
  /** How wide it is on screen, so phones fetch the small copy. */
  sizes?: string;
  /** For the one photo on the first screen. */
  isFirst?: boolean;
  className?: string;
}

/** One of the page's photos, at the right size for the screen. */
export function Photo({ id, sizes = '100vw', isFirst = false, className }: PhotoProps) {
  const photo: PhotoFile = PHOTOS[id];
  return (
    <img
      src={photo.src}
      srcSet={photo.phone && `${photo.phone.src} ${photo.phone.width}w, ${photo.src} ${photo.width}w`}
      sizes={photo.phone && sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={isFirst ? 'eager' : 'lazy'}
      fetchPriority={isFirst ? 'high' : undefined}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

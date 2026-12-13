import { useImageLightbox } from './image-lightbox';
import { getOptimizedImageUrl, getImageSrcSet } from '../../../lib/image-utils';

interface PreviewImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt: string;
    width?: number;
    sizes?: string;
}

/**
 * Drop-in replacement for <img> that opens a fullscreen lightbox on click.
 * All standard img props (loading, decoding, width, height, className…) are forwarded.
 */
export function PreviewImage({ src, alt, className = '', style, width, sizes = "100vw", ...props }: PreviewImageProps) {
    const { openImage } = useImageLightbox();

    const optimizedSrc = getOptimizedImageUrl(src, width);
    const srcSet = getImageSrcSet(src);

    const handleClick = () => openImage(src, alt);
    const handleKeyDown = (e: React.KeyboardEvent<HTMLImageElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openImage(src, alt);
        }
    };

    return (
        <img
            {...props}
            src={optimizedSrc}
            srcSet={srcSet || undefined}
            sizes={srcSet ? sizes : undefined}
            alt={alt}
            className={`cursor-zoom-in hover:brightness-95 transition-[filter] duration-200 ${className}`}
            style={style}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`View ${alt} in fullscreen`}
        />
    );
}

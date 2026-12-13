/**
 * Utility to generate optimized image URLs.
 * For Unsplash images, it adds auto-formatting and resizing parameters.
 * For local images, it ensures they use the .webp format if intended.
 */
export function getOptimizedImageUrl(src: string, width?: number, quality = 75): string {
    if (!src) return '';

    // Handle Unsplash images
    if (src.includes('images.unsplash.com')) {
        const url = new URL(src);
        url.searchParams.set('auto', 'format');
        url.searchParams.set('fit', 'crop');
        url.searchParams.set('q', quality.toString());
        if (width) {
            url.searchParams.set('w', width.toString());
        }
        return url.toString();
    }

    // Handle local images (assuming they are already WebP or should be treated as such)
    return src;
}

/**
 * Generates a srcset string for responsive images.
 */
export function getImageSrcSet(src: string, widths = [640, 750, 828, 1080, 1200, 1920]): string {
    if (!src.includes('images.unsplash.com')) return '';

    return widths
        .map((w) => `${getOptimizedImageUrl(src, w)} ${w}w`)
        .join(', ');
}

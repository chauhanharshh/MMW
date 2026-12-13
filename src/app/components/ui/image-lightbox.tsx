import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

// ─── Context ──────────────────────────────────────────────────────────────────

interface LightboxState {
    src: string;
    alt: string;
}

interface LightboxContextValue {
    openImage: (src: string, alt: string) => void;
}

const LightboxContext = createContext<LightboxContextValue>({
    openImage: () => { },
});

export function useImageLightbox(): LightboxContextValue {
    return useContext(LightboxContext);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ImageLightboxProvider({ children }: { children: ReactNode }) {
    const [image, setImage] = useState<LightboxState | null>(null);

    const openImage = useCallback((src: string, alt: string) => {
        setImage({ src, alt });
    }, []);

    const closeImage = useCallback(() => {
        setImage(null);
    }, []);

    // Escape key to close
    useEffect(() => {
        if (!image) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeImage();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [image, closeImage]);

    // Prevent background scroll while modal is open
    useEffect(() => {
        if (image) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [image]);

    return (
        <LightboxContext.Provider value={{ openImage }}>
            {children}
            {image && (
                <>
                    {createPortal(
                        <div
                            className="fixed inset-0 z-[9999] flex items-center justify-center"
                            role="dialog"
                            aria-modal="true"
                            aria-label={`Image preview: ${image.alt}`}
                        >
                            {/* Blurred dark backdrop — click to close */}
                            <div
                                className="absolute inset-0 bg-black/85 backdrop-blur-sm"
                                onClick={closeImage}
                                aria-hidden="true"
                            />

                            {/* Image container */}
                            <div className="relative z-10 flex items-center justify-center p-6 max-w-[95vw] max-h-[95vh]">
                                <img
                                    src={image.src}
                                    alt={image.alt}
                                    className="max-w-full max-h-[90vh] w-auto h-auto object-contain rounded-xl shadow-2xl"
                                    style={{ minWidth: 0 }}
                                />

                                {/* Close button */}
                                <button
                                    onClick={closeImage}
                                    className="absolute top-2 right-2 w-9 h-9 rounded-full bg-black/50 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                                    aria-label="Close image preview"
                                >
                                    <X className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>
                        </div>,
                        document.body,
                    )}
                </>
            )}
        </LightboxContext.Provider>
    );
}

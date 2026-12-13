import React, { useMemo, useEffect, useState } from 'react';
import SplitText from './SplitText';
import RotatingText from './RotatingText';

// Parallax Layers Data
const layersData = [
  { className: 'layer-6', speed: '240s', size: '222px', zIndex: 1, image: '6', brightness: [0.8, 0.4, 0.8, 0.5, 0.3] }, // order: DAWN, MORNING, AFTERNOON, EVENING, NIGHT
  { className: 'layer-5', speed: '190s', size: '311px', zIndex: 1, image: '5', brightness: [0.7, 0.5, 1.0, 0.4, 0.2] },
  { className: 'layer-4', speed: '150s', size: '468px', zIndex: 1, image: '4', brightness: [0.6, 0.6, 1.0, 0.3, 0.15] },
  { className: 'bike-1', speed: '20s', size: '75px', zIndex: 2, image: 'bike', animation: 'parallax_bike', bottom: '100px', noRepeat: true, brightness: [0, 0, 0, 0, 0] },
  { className: 'bike-2', speed: '30s', size: '75px', zIndex: 2, image: 'bike', animation: 'parallax_bike', bottom: '100px', noRepeat: true, brightness: [0, 0, 0, 0, 0] },
  { className: 'layer-3', speed: '110s', size: '158px', zIndex: 3, image: '3', brightness: [0.5, 0.7, 1.0, 0.2, 0.1] },
  { className: 'layer-2', speed: '60s', size: '145px', zIndex: 4, image: '2', brightness: [0.4, 0.8, 1.0, 0.15, 0.05] },
  { className: 'layer-1', speed: '40s', size: '136px', zIndex: 5, image: '1', brightness: [0.3, 1.0, 1.0, 0.1, 0] },
];

const THEMES = {
  DAWN: {
    skyTop: '#ff9a9e',
    skyBottom: '#fad0c4',
    skyGradient: 'linear-gradient(to bottom, #2c3e50, #ff9a9e, #fad0c4)',
    treeFilter: 'sepia(0.3) brightness(0.7)',
    textColor: '#1e293b',
    subtitleColor: '#475569',
    showStars: false,
    mistOpacity: 0.2,
    starOpacity: 0,
    indexIdx: 0
  },
  MORNING: {
    skyTop: '#89f7fe',
    skyBottom: '#66a6ff',
    skyGradient: 'linear-gradient(to bottom, #89f7fe, #66a6ff)',
    treeFilter: 'saturate(0.8) brightness(0.9)',
    textColor: '#0f172a',
    subtitleColor: '#334155',
    showStars: false,
    mistOpacity: 0.1,
    starOpacity: 0,
    indexIdx: 1
  },
  AFTERNOON: {
    skyTop: '#c8e6f5',
    skyBottom: '#c8e6f5',
    skyGradient: 'linear-gradient(to bottom, #c8e6f5, #e0f2fe)',
    treeFilter: '',
    textColor: '#0f172a',
    subtitleColor: '#334155',
    showStars: false,
    mistOpacity: 0.05,
    starOpacity: 0,
    indexIdx: 2
  },
  EVENING: {
    skyTop: '#1a1a2e',
    skyBottom: '#fa709a',
    skyGradient: 'linear-gradient(to bottom, #1a1a2e, #fa709a, #fee140)',
    treeFilter: 'sepia(0.6) saturate(1.5) brightness(0.6) contrast(1.1)',
    textColor: '#ffffff',
    subtitleColor: '#f1f5f9',
    showStars: true,
    mistOpacity: 0.3,
    starOpacity: 0.4,
    indexIdx: 3
  },
  NIGHT: {
    skyTop: '#02020a',
    skyBottom: '#1a1a3a',
    skyGradient: 'linear-gradient(to bottom, #02020a 0%, #05051a 30%, #0c0c2a 60%, #150c30 100%)',
    treeFilter: 'brightness(0) grayscale(1)',
    textColor: '#ffffff',
    subtitleColor: '#94a3b8',
    showStars: true,
    mistOpacity: 0.5,
    starOpacity: 1,
    indexIdx: 4
  }
};

const baseCss = `
  .hero-container {
    position: relative;
    width: 100%;
    height: 100vh;
    margin-top: -56px; /* Pull hero up to merge with header */
    padding-top: 56px; /* Offset content from header */
    overflow: hidden;
    background: var(--sky-gradient);
    transition: background 2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  @media (max-width: 640px) {
    .hero-container {
      height: 85vh;
      min-height: 550px;
    }
  }

  /* Warm Horizon Glow */
  .hero-container::before {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 30vh;
    background: linear-gradient(to top, rgba(255, 165, 0, 0.1), transparent);
    z-index: 1;
    opacity: var(--glow-opacity, 0);
    transition: opacity 2s ease;
    pointer-events: none;
  }

  @media (max-width: 640px) {
    .hero-container::before {
      opacity: calc(var(--glow-opacity, 0) * 0.4);
      height: 20vh;
    }
  }

  .hero-container::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    width: 100%;
    height: var(--fade-height, 25vh);
    min-height: 150px;
    background: linear-gradient(to bottom, transparent 0%, var(--section-bg) 100%);
    z-index: 15;
    pointer-events: none;
    transition: height 1s ease;
  }

  .parallax-layer {
    position: absolute;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    background-repeat: repeat-x;
    background-position: bottom;
    animation-name: parallax;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
    transition: filter 2s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .hero-content {
    position: absolute;
    top: 25%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    z-index: 12;
    color: var(--hero-text-color);
    width: 100%;
    transition: color 1s ease;
    padding: 0 24px;
  }

  @media (max-width: 640px) {
    .hero-content {
      top: 35%;
    }
  }

  .hero-title {
    font-family: var(--font-heading);
    font-size: clamp(2.2rem, 10vw, 4.8rem);
    font-weight: 800;
    margin-bottom: 1rem;
    color: inherit;
    letter-spacing: -0.02em;
    line-height: 1.1;
    text-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }

  .hero-subtitle {
    font-size: clamp(0.95rem, 4vw, 1.35rem);
    font-weight: 500;
    color: var(--hero-subtitle-color);
    max-width: 850px;
    margin: 0 auto;
    padding: 0 10px;
    transition: color 1s ease;
    line-height: 1.5;
  }

  .hero-subtitle-rotating {
    font-family: var(--font-heading);
    font-weight: 700;
  }

  @keyframes parallax {
    from { background-position-x: 0; }
    to   { background-position-x: -10000px; }
  }

  @keyframes parallax_bike {
    0%   { background-position: 110% bottom; }
    100% { background-position: -10% bottom; }
  }

  /* Atmospheric Elements */
  .stars-container {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: var(--star-container-opacity, 0);
    transition: opacity 3s ease;
  }

  .milky-way {
    position: absolute;
    inset: -20%;
    background: radial-gradient(circle at 40% 30%, rgba(255, 255, 255, 0.04) 0%, rgba(100, 100, 255, 0.02) 40%, transparent 70%);
    filter: blur(60px);
    transform: rotate(-15deg);
    z-index: 0;
    pointer-events: none;
    opacity: var(--mist-opacity, 0);
  }

  .mist-layer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 40vh;
    background: linear-gradient(to top, rgba(255,255,255, var(--mist-level, 0.1)), transparent);
    z-index: 10;
    pointer-events: none;
    transition: opacity 2s ease;
  }

  .star {
    position: absolute;
    background: white;
    border-radius: 50%;
    animation: twinkle var(--twinkle-duration) infinite ease-in-out;
  }

  @keyframes twinkle {
    0%, 100% { opacity: 0.2; transform: scale(0.9); }
    50% { opacity: 1; transform: scale(1.1); }
  }

  /* Tree Rim Lighting for Night */
  .rim-lighting {
    filter: drop-shadow(0 -1px 3px rgba(103, 132, 255, 0.4));
  }
`;

const Moon = () => (
  <div className="absolute top-[12%] right-[18%] z-5 pointer-events-none opacity-[var(--star-container-opacity,0)] transition-opacity duration-3000">
    {/* Large Soft Glow */}
    <div className="absolute -inset-16 bg-blue-400/5 rounded-full blur-[60px]" />
    {/* Inner Halo */}
    <div className="absolute -inset-8 bg-blue-100/10 rounded-full blur-[20px]" />

    <svg width="80" height="80" viewBox="0 0 100 100" className="relative drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">
      <defs>
        <radialGradient id="moonGradient" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#f8f9fa" />
          <stop offset="100%" stopColor="#dee2e6" />
        </radialGradient>
        <filter id="craterEffect">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="blur" />
          <feOffset in="blur" dx="0.5" dy="0.5" result="offsetBlur" />
          <feComposite in="SourceGraphic" in2="offsetBlur" operator="out" result="crater" />
        </filter>
      </defs>
      <circle cx="50" cy="50" r="45" fill="url(#moonGradient)" />
      {/* Craters */}
      <circle cx="35" cy="40" r="6" fill="#adb5bd" opacity="0.3" filter="url(#craterEffect)" />
      <circle cx="60" cy="30" r="4" fill="#adb5bd" opacity="0.2" filter="url(#craterEffect)" />
      <circle cx="55" cy="65" r="7" fill="#adb5bd" opacity="0.25" filter="url(#craterEffect)" />
      <circle cx="28" cy="60" r="3" fill="#adb5bd" opacity="0.2" filter="url(#craterEffect)" />
    </svg>
  </div>
);

const MountainVistaParallax = ({
  title = '',
  subtitle = '',
  forcedHour = -1,
  onThemeChange,
  currentPeriod
}: {
  title?: string,
  subtitle?: string | string[],
  forcedHour?: number,
  onThemeChange?: (period: string) => void,
  currentPeriod?: keyof typeof THEMES
}) => {
  const [internalPeriod, setInternalPeriod] = useState<keyof typeof THEMES>('AFTERNOON');
  const period = currentPeriod || internalPeriod;
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    setIsMobile(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    if (currentPeriod) return; // Use external period if provided

    const updatePeriod = () => {
      const hour = forcedHour >= 0 ? forcedHour : new Date().getHours();

      if (hour >= 5 && hour < 7) setInternalPeriod('DAWN');
      else if (hour >= 7 && hour < 11) setInternalPeriod('MORNING');
      else if (hour >= 11 && hour < 16) setInternalPeriod('AFTERNOON');
      else if (hour >= 16 && hour < 19) setInternalPeriod('EVENING');
      else setInternalPeriod('NIGHT');
    };

    updatePeriod();
    const interval = setInterval(updatePeriod, 60000);
    return () => clearInterval(interval);
  }, [forcedHour, currentPeriod]);

  useEffect(() => {
    if (onThemeChange) {
      onThemeChange(period);
    }
  }, [period, onThemeChange]);

  const currentTheme = THEMES[period];

  useEffect(() => {
    document.documentElement.style.setProperty('--hero-sky-top', currentTheme.skyTop);
  }, [currentTheme]);

  const stars = useMemo(() => {
    // Generate star clusters
    const starArr = [];
    const clusters = [
      { x: 20, y: 15, size: 10 },
      { x: 75, y: 10, size: 8 },
      { x: 50, y: 25, size: 6 }
    ];

    // Clustered stars
    clusters.forEach((c, idx) => {
      for (let i = 0; i < c.size; i++) {
        starArr.push({
          id: `c-${idx}-${i}`,
          left: `${c.x + (Math.random() - 0.5) * 12}%`,
          top: `${c.y + (Math.random() - 0.5) * 12}%`,
          size: Math.random() * 2 + 1,
          opacity: Math.random() * 0.7 + 0.3,
          duration: Math.random() * 3 + 2,
          delay: Math.random() * 5
        });
      }
    });

    // Background stars (denser at top)
    for (let i = 0; i < 60; i++) {
      const y = Math.random() * 50; // top 50%
      const densityModifier = (1 - (y / 50)); // more at top
      if (Math.random() < densityModifier) {
        starArr.push({
          id: `b-${i}`,
          left: `${Math.random() * 100}%`,
          top: `${y}%`,
          size: Math.random() * 1.5 + 0.5,
          opacity: Math.random() * 0.5 + 0.2,
          duration: Math.random() * 4 + 3,
          delay: Math.random() * 5
        });
      }
    }
    return starArr;
  }, []);

  return (
    <section
      className="hero-container"
      style={{
        // @ts-ignore
        '--sky-gradient': currentTheme.skyGradient,
        '--hero-text-color': currentTheme.textColor,
        '--hero-subtitle-color': currentTheme.subtitleColor,
        '--star-container-opacity': currentTheme.showStars ? (currentTheme.starOpacity || 1) : 0,
        '--mist-opacity': period === 'NIGHT' ? 0.2 : currentTheme.mistOpacity,
        '--mist-level': period === 'NIGHT' ? 0.02 : 0.1,
        '--fade-height': period === 'NIGHT' ? '15vh' : '25vh',
        '--glow-opacity': (period === 'NIGHT' || period === 'EVENING' || period === 'DAWN') ? 1 : 0
      }}
      aria-label="Animated parallax landscape"
    >
      <style>{baseCss}</style>

      {/* Atmospheric Layers */}
      <div className="milky-way" />
      <div className="stars-container">
        {stars.map(star => (
          <div
            key={star.id}
            className="star"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              // @ts-ignore
              '--twinkle-duration': `${star.duration}s`,
              animationDelay: `${star.delay}s`
            }}
          />
        ))}
      </div>

      {period === 'NIGHT' && <Moon />}

      {/* Render Parallax Layers - simplified on mobile */}
      {isMobile ? (
        <div
          className={`parallax-layer layer-6 ${period === 'NIGHT' ? 'rim-lighting' : ''}`}
          style={{
            backgroundImage: `url(https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267422/6_zd4nk6.webp)`,
            backgroundSize: `cover`,
            backgroundPosition: 'center bottom',
            zIndex: 1,
            filter: `brightness(${layersData[0].brightness[currentTheme.indexIdx]}) ${currentTheme.treeFilter}`
          }}
        />
      ) : (
        layersData.map(layer => {
          const brightness = layer.brightness[currentTheme.indexIdx];
          const isNight = period === 'NIGHT';
          const cloudinaryUrls: Record<string, string> = {
            '2': 'https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267422/2_ge2tvz.webp',
            '3': 'https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267422/3_t0d1cr.webp',
            '4': 'https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267422/4_nm5xtn.webp',
            '5': 'https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267421/5_k8kh31.webp',
            '6': 'https://res.cloudinary.com/dz9pqjbrx/image/upload/v1788267422/6_zd4nk6.webp'
          };
          const url = cloudinaryUrls[layer.image] || `https://s3-us-west-2.amazonaws.com/s.cdpn.io/24650/${layer.image}.png`;

          return (
            <div
              key={layer.className}
              className={`parallax-layer ${layer.className} ${isNight && !layer.image.includes('bike') ? 'rim-lighting' : ''}`}
              style={{
                backgroundImage: `url(${url})`,
                animationDuration: layer.speed,
                backgroundSize: `auto ${layer.size}`,
                zIndex: layer.zIndex,
                filter: `brightness(${brightness}) ${currentTheme.treeFilter}`,
                ...(layer.animation ? { animationName: layer.animation } : {}),
                ...(layer.bottom ? { bottom: layer.bottom } : {}),
                ...(layer.noRepeat ? { backgroundRepeat: 'no-repeat' } : {})
              }}
            />
          );
        })
      )}

      <div className="mist-layer" style={{ opacity: currentTheme.mistOpacity }} />

      {/* Hero text */}
      <div className="hero-content">
        {isMobile ? (
          <>
            <h1 className="hero-title opacity-100 translate-y-0">{title}</h1>
            <p className="hero-subtitle opacity-100 translate-y-0">
              {Array.isArray(subtitle) ? subtitle.join(' • ') : subtitle}
            </p>
          </>
        ) : (
          <>
            <SplitText
              text={title}
              className="hero-title"
              delay={120}
              duration={3.0}
              ease="power3.out"
              splitType="chars"
              from={{ opacity: 0, y: 40 }}
              to={{ opacity: 1, y: 0 }}
              tag="h1"
            />
            {Array.isArray(subtitle) ? (
              <RotatingText
                texts={subtitle}
                mainClassName="hero-subtitle hero-subtitle-rotating justify-center"
                staggerFrom="last"
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-120%", opacity: 0 }}
                staggerDuration={0.025}
                splitLevelClassName="overflow-hidden pb-0.5 sm:pb-1 md:pb-1"
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
                rotationInterval={3000}
                splitBy="characters"
                auto
                loop
              />
            ) : (
              <SplitText
                text={subtitle}
                className="hero-subtitle"
                delay={180}
                duration={3.0}
                ease="power3.out"
                splitType="words"
                from={{ opacity: 0, y: 40 }}
                to={{ opacity: 1, y: 0 }}
                tag="p"
              />
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default React.memo(MountainVistaParallax);

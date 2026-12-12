import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  SunMedium,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { GalleryItem } from '../../data/gallery';

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  initialSlideIndex?: number;
  lightTable: boolean;
  onToggleLightTable: () => void;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

interface GalleryLightboxContentProps {
  items: GalleryItem[];
  activeIndex: number;
  initialSlideIndex: number;
  lightTable: boolean;
  onToggleLightTable: () => void;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

const GalleryLightboxContent: React.FC<GalleryLightboxContentProps> = ({
  items,
  activeIndex,
  initialSlideIndex,
  lightTable,
  onToggleLightTable,
  onChangeIndex,
  onClose,
}) => {
  const item = items[activeIndex];
  const [zoomed, setZoomed] = useState(false);
  const [slideIdx, setSlideIdx] = useState(initialSlideIndex);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Manage body scroll lock and focus restoration
  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (item.mediaType === 'carousel' && item.slides && slideIdx < item.slides.length - 1) {
          setSlideIdx((s) => s + 1);
        } else {
          onChangeIndex((activeIndex + 1) % items.length);
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (item.mediaType === 'carousel' && item.slides && slideIdx > 0) {
          setSlideIdx((s) => s - 1);
        } else {
          onChangeIndex((activeIndex - 1 + items.length) % items.length);
        }
        return;
      }

      if (item.mediaType === 'video' && e.key === ' ') {
        e.preventDefault();
        const vid = videoRef.current;
        if (!vid) return;
        if (vid.paused) vid.play().catch(() => {});
        else vid.pause();
      }

      if (item.mediaType === 'video' && (e.key === 'm' || e.key === 'M')) {
        const vid = videoRef.current;
        if (!vid) return;
        const next = !vid.muted;
        vid.muted = next;
        setVideoMuted(next);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, activeIndex, items.length, slideIdx, onChangeIndex, onClose]);

  const isLineart = item.category === 'lineart';
  const showLightTableStage = isLineart && lightTable;
  const activeSlides = item.slides && item.slides.length > 0 ? item.slides : null;
  const activeSrc = activeSlides
    ? (activeSlides[slideIdx] || activeSlides[0]).src
    : item.src;
  const activeCaption = activeSlides
    ? (activeSlides[slideIdx] || activeSlides[0]).caption
    : item.note;

  const handlePrevItem = () => {
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };

  const handleNextItem = () => {
    onChangeIndex((activeIndex + 1) % items.length);
  };

  return (
    <div
      className="gallery-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div className="gallery-lightbox__dialog" onClick={(e) => e.stopPropagation()}>
        {/* Left: Artwork / Video Inspection Stage */}
        <div
          className={`gallery-lightbox__stage ${showLightTableStage ? 'gallery-lightbox__stage--light-table' : ''}`}
        >
          {item.mediaType === 'video' ? (
            <div style={{ width: '100%', maxWidth: item.orientation === 'vertical' ? '400px' : '760px' }}>
              <video
                ref={videoRef}
                key={item.src}
                src={item.src}
                poster={item.poster}
                autoPlay
                loop
                playsInline
                muted={videoMuted}
                controls
                style={{
                  width: '100%',
                  maxHeight: '72vh',
                  display: 'block',
                  borderRadius: '2px',
                  backgroundColor: '#000',
                }}
                onPlay={() => setVideoPlaying(true)}
                onPause={() => setVideoPlaying(false)}
              />
            </div>
          ) : item.mediaType === 'embed' ? (
            <div style={{ width: '100%', maxWidth: '760px', aspectRatio: item.aspectRatio }}>
              <iframe
                src={item.src}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ width: '100%', height: '100%', border: 0 }}
              />
            </div>
          ) : (
            <img
              src={activeSrc}
              alt={activeCaption || item.title}
              decoding="async"
              onClick={() => setZoomed((z) => !z)}
              className={`gallery-lightbox__img ${zoomed ? 'gallery-lightbox__img--zoomed' : ''} ${item.paperTone === 'white' ? 'gallery-lightbox__img--white-paper' : ''}`}
              style={{ cursor: zoomed ? 'zoom-out' : 'zoom-in' }}
            />
          )}
        </div>

        {/* Right: Studio Colophon & Controls */}
        <aside className="gallery-lightbox__sidebar">
          <div>
            <div className="gallery-lightbox__top-actions" style={{ marginBottom: '1.25rem' }}>
              <span className="gallery-lightbox__counter">
                {activeIndex + 1} / {items.length}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                {item.mediaType !== 'video' && item.mediaType !== 'embed' && (
                  <button
                    type="button"
                    className={`gallery-lightbox__icon-btn ${zoomed ? 'gallery-lightbox__icon-btn--active' : ''}`}
                    onClick={() => setZoomed((z) => !z)}
                    aria-label={zoomed ? 'Reset zoom' : 'Zoom artwork'}
                  >
                    {zoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                    <span>{zoomed ? '1×' : '1.65×'}</span>
                  </button>
                )}

                {isLineart && (
                  <button
                    type="button"
                    className={`gallery-lightbox__icon-btn ${lightTable ? 'gallery-lightbox__icon-btn--active' : ''}`}
                    onClick={onToggleLightTable}
                    aria-label="Toggle Light Table paper background"
                  >
                    <SunMedium size={15} />
                    <span>Paper</span>
                  </button>
                )}

                {item.mediaType === 'video' && (
                  <>
                    <button
                      type="button"
                      className="gallery-lightbox__icon-btn"
                      onClick={() => {
                        const vid = videoRef.current;
                        if (!vid) return;
                        if (vid.paused) vid.play().catch(() => {});
                        else vid.pause();
                      }}
                      aria-label={videoPlaying ? 'Pause video' : 'Play video'}
                    >
                      {videoPlaying ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                    {item.hasAudio && (
                      <button
                        type="button"
                        className={`gallery-lightbox__icon-btn ${!videoMuted ? 'gallery-lightbox__icon-btn--active' : ''}`}
                        onClick={() => {
                          const vid = videoRef.current;
                          if (!vid) return;
                          const next = !vid.muted;
                          vid.muted = next;
                          setVideoMuted(next);
                        }}
                        aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {videoMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                      </button>
                    )}
                  </>
                )}

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="gallery-lightbox__icon-btn"
                  onClick={onClose}
                  aria-label="Close viewer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <h3 className="gallery-lightbox__title">{item.title}</h3>
            <p className="gallery-lightbox__medium">{item.medium}</p>

            {activeCaption && (
              <p className="gallery-lightbox__note">{activeCaption}</p>
            )}

            <div className="gallery-lightbox__details">
              <div className="gallery-lightbox__detail-row">
                <span className="gallery-lightbox__detail-key">Aspect</span>
                <span className="gallery-lightbox__detail-val">{item.aspectRatio.replace(/\s*\/\s*/, ' : ')}</span>
              </div>
              {item.client && (
                <div className="gallery-lightbox__detail-row">
                  <span className="gallery-lightbox__detail-key">Client</span>
                  <span className="gallery-lightbox__detail-val">{item.client}</span>
                </div>
              )}
              {item.year && (
                <div className="gallery-lightbox__detail-row">
                  <span className="gallery-lightbox__detail-key">Year</span>
                  <span className="gallery-lightbox__detail-val">{item.year}</span>
                </div>
              )}
              {item.duration && (
                <div className="gallery-lightbox__detail-row">
                  <span className="gallery-lightbox__detail-key">Duration</span>
                  <span className="gallery-lightbox__detail-val">{item.duration}</span>
                </div>
              )}
            </div>

            {activeSlides && (
              <div className="gallery-lightbox__thumbs" role="group" aria-label="Carousel slides">
                {activeSlides.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    className={`gallery-lightbox__thumb-btn ${idx === slideIdx ? 'gallery-lightbox__thumb-btn--active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`Select slide ${idx + 1}`}
                  >
                    <img
                      src={slide.thumb}
                      alt={slide.caption || `${item.title} slide ${idx + 1}`}
                      decoding="async"
                      style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="gallery-lightbox__footer-nav">
            <button
              type="button"
              className="gallery-lightbox__icon-btn"
              style={{ width: '100%', height: '42px' }}
              onClick={handlePrevItem}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </button>
            <button
              type="button"
              className="gallery-lightbox__icon-btn"
              style={{ width: '100%', height: '42px' }}
              onClick={handleNextItem}
            >
              <span>Next</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const GalleryLightbox: React.FC<GalleryLightboxProps> = ({
  items,
  activeIndex,
  initialSlideIndex = 0,
  lightTable,
  onToggleLightTable,
  onChangeIndex,
  onClose,
}) => {
  if (activeIndex === null || activeIndex < 0 || activeIndex >= items.length) {
    return null;
  }

  const item = items[activeIndex];
  return (
    <GalleryLightboxContent
      key={`${item.id}-${initialSlideIndex}`}
      items={items}
      activeIndex={activeIndex}
      initialSlideIndex={initialSlideIndex}
      lightTable={lightTable}
      onToggleLightTable={onToggleLightTable}
      onChangeIndex={onChangeIndex}
      onClose={onClose}
    />
  );
};

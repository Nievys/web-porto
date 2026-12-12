import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { GalleryItem } from '../../data/gallery';

interface GalleryVideoPlayerProps {
  item: GalleryItem;
  onExpand: (item: GalleryItem) => void;
  autoPlayInView?: boolean;
  showBar?: boolean;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const whole = Math.floor(sec);
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const GalleryVideoPlayer: React.FC<GalleryVideoPlayerProps> = ({
  item,
  onExpand,
  autoPlayInView = true,
  showBar = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);

  // Respect prefers-reduced-motion: avoid auto-playing motion when user prefers reduced motion
  useEffect(() => {
    if (!autoPlayInView || item.mediaType !== 'video') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            vid.play().catch(() => {
              /* Browser autoplay policy blocked; user can press Play manually */
            });
          } else {
            vid.pause();
          }
        });
      },
      { threshold: 0.45 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [autoPlayInView, item.mediaType]);

  if (item.mediaType === 'embed') {
    return (
      <div className="gvp-root" ref={containerRef}>
        <div className="gvp-media-wrap" style={{ aspectRatio: item.aspectRatio }}>
          <iframe
            src={item.src}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width: '100%', height: '100%', border: 0, display: 'block' }}
          />
        </div>
      </div>
    );
  }

  const togglePlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !vid.muted;
    vid.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && vid.paused) {
      vid.play().catch(() => {});
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    vid.currentTime = ratio * duration;
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="gvp-root" ref={containerRef}>
      <div
        className="gvp-media-wrap"
        style={{ aspectRatio: item.aspectRatio }}
        onClick={() => onExpand(item)}
        role="button"
        tabIndex={0}
        aria-label={`Open ${item.title} in viewer`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onExpand(item);
          }
        }}
      >
        {hasError ? (
          <img
            src={item.poster}
            alt={item.title}
            className="gvp-video"
            loading="lazy"
          />
        ) : (
          <video
            ref={videoRef}
            src={item.src}
            poster={item.poster}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            className="gvp-video"
            aria-label={item.title}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={() => {
              if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
            }}
            onLoadedMetadata={() => {
              if (videoRef.current) setDuration(videoRef.current.duration);
            }}
            onError={() => setHasError(true)}
          />
        )}
      </div>

      {showBar && (
        <div className="gvp-bar">
          <button
            type="button"
            className="gvp-btn"
            onClick={togglePlay}
            aria-label={isPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          </button>

          {item.hasAudio && (
            <button
              type="button"
              className={`gvp-btn ${isMuted ? 'gvp-btn--accent' : ''}`}
              onClick={toggleMute}
              aria-label={isMuted ? `Unmute ${item.title}` : `Mute ${item.title}`}
            >
              {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              <span>{isMuted ? 'Sound' : 'On'}</span>
            </button>
          )}

          <div
            className="gvp-progress"
            onClick={handleSeek}
            role="slider"
            tabIndex={0}
            aria-label={`Seek ${item.title}`}
            aria-valuemin={0}
            aria-valuemax={Math.round(duration || 0)}
            aria-valuenow={Math.round(currentTime)}
            onKeyDown={(e) => {
              const vid = videoRef.current;
              if (!vid || !duration) return;
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                vid.currentTime = Math.min(duration, vid.currentTime + 1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                vid.currentTime = Math.max(0, vid.currentTime - 1);
              }
            }}
          >
            <div className="gvp-progress__fill" style={{ width: `${progressPct}%` }} />
          </div>

          <span className="gvp-time">
            {formatSeconds(currentTime)} / {duration > 0 ? formatSeconds(duration) : (item.duration || '0:08')}
          </span>

          <button
            type="button"
            className="gvp-btn"
            onClick={(e) => {
              e.stopPropagation();
              onExpand(item);
            }}
            aria-label={`Expand ${item.title}`}
          >
            <Maximize2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
};

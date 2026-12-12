import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import type { GalleryItem } from '../../data/gallery';

interface CarouselPlateProps {
  item: GalleryItem;
  onExpand: (item: GalleryItem, slideIndex: number) => void;
}

export const CarouselPlate: React.FC<CarouselPlateProps> = ({ item, onExpand }) => {
  const slides = item.slides && item.slides.length > 0
    ? item.slides
    : [{ src: item.src, thumb: item.thumb || item.src, caption: item.note }];

  const [slideIdx, setSlideIdx] = useState(0);
  const current = slides[slideIdx] || slides[0];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSlideIdx((prev) => (prev + 1) % slides.length);
  };

  return (
    <article className="gallery-plate">
      <div className="gallery-plate__frame" style={{ aspectRatio: item.aspectRatio }}>
        <button
          type="button"
          className="gallery-plate__trigger"
          onClick={() => onExpand(item, slideIdx)}
          aria-label={`Open ${item.title} slide ${slideIdx + 1} of ${slides.length}`}
        >
          <img
            src={current.thumb}
            alt={current.caption || item.title}
            className="gallery-plate__img"
            loading="lazy"
            decoding="async"
            style={{ objectPosition: item.objectPosition || 'center center' }}
          />
        </button>
      </div>

      {/* Interactive deck controls docked cleanly below the artwork */}
      <div className="carousel-plate__controls">
        <div className="carousel-plate__segments" role="group" aria-label="Carousel slide selector">
          {slides.map((s, idx) => (
            <button
              key={s.src}
              type="button"
              className={`carousel-plate__seg ${idx === slideIdx ? 'carousel-plate__seg--active' : ''}`}
              onClick={() => setSlideIdx(idx)}
              aria-label={`View slide ${idx + 1}`}
              aria-current={idx === slideIdx ? 'true' : undefined}
            />
          ))}
        </div>

        <div className="carousel-plate__nav">
          <button
            type="button"
            className="gvp-btn"
            onClick={handlePrev}
            aria-label="Previous carousel slide"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="carousel-plate__counter">
            {slideIdx + 1} / {slides.length}
          </span>
          <button
            type="button"
            className="gvp-btn"
            onClick={handleNext}
            aria-label="Next carousel slide"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="gallery-plate__caption">
        <div>
          <h4 className="gallery-plate__title">{item.title}</h4>
          <p className="gallery-plate__meta">
            {current.caption || item.medium}
          </p>
        </div>
        <button
          type="button"
          className="gallery-plate__expand-btn"
          onClick={() => onExpand(item, slideIdx)}
          aria-label={`Inspect ${item.title}`}
        >
          <Maximize2 size={15} />
        </button>
      </div>
    </article>
  );
};

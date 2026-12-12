import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Maximize2, SunMedium } from 'lucide-react';
import { galleryItems, type GalleryCategory, type GalleryItem } from '../../data/gallery';
import { GalleryVideoPlayer } from './GalleryVideoPlayer';
import { CarouselPlate } from './CarouselPlate';
import { GalleryLightbox } from './GalleryLightbox';
import './Gallery.css';

type GalleryTab = 'curated' | GalleryCategory;

interface TabOption {
  id: GalleryTab;
  label: string;
  count: number;
}

const byId = (id: string): GalleryItem | undefined =>
  galleryItems.find((item) => item.id === id);

interface RevealPlateProps {
  delayMs?: number;
  className?: string;
  children: React.ReactNode;
}

const RevealPlate: React.FC<RevealPlateProps> = ({ delayMs = 0, className = '', children }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={`gallery-reveal ${visible ? 'gallery-reveal--visible' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
};

interface ImagePlateProps {
  item: GalleryItem;
  useFull?: boolean;
  onExpand: (item: GalleryItem) => void;
}

const ImagePlate: React.FC<ImagePlateProps> = ({ item, useFull = false, onExpand }) => {
  const framePaperClass =
    item.category === 'lineart' && item.paperTone === 'white'
      ? 'gallery-plate__frame--white-paper'
      : '';

  return (
    <article className="gallery-plate">
      <div
        className={`gallery-plate__frame ${framePaperClass}`}
        style={{ aspectRatio: item.aspectRatio }}
      >
        <button
          type="button"
          className="gallery-plate__trigger"
          onClick={() => onExpand(item)}
          aria-label={`Inspect ${item.title}`}
        >
          <img
            src={useFull ? item.src : item.thumb || item.src}
            alt={item.title}
            className="gallery-plate__img"
            loading="lazy"
            decoding="async"
            style={{ objectPosition: item.objectPosition || 'center center' }}
          />
        </button>
      </div>

      <div className="gallery-plate__caption">
        <div>
          <h4 className="gallery-plate__title">{item.title}</h4>
          <p className="gallery-plate__meta">
            {item.medium}
            {item.client ? ` · ${item.client}` : ''}
          </p>
        </div>
        <button
          type="button"
          className="gallery-plate__expand-btn"
          onClick={() => onExpand(item)}
          aria-label={`Open ${item.title} in lightbox`}
        >
          <Maximize2 size={15} />
        </button>
      </div>
    </article>
  );
};

const motionItems = galleryItems.filter((i) => i.category === 'motion');
const illustrationItems = galleryItems.filter((i) => i.category === 'illustration');
const lineartItems = galleryItems.filter((i) => i.category === 'lineart');
const campaignItems = galleryItems.filter((i) => i.category === 'campaign');

const tabs: TabOption[] = [
  { id: 'curated', label: 'Curated', count: galleryItems.length },
  { id: 'motion', label: 'Motion', count: motionItems.length },
  { id: 'illustration', label: 'Illustration', count: illustrationItems.length },
  { id: 'lineart', label: 'Lineart & Ink', count: lineartItems.length },
  { id: 'campaign', label: 'Campaigns & Reels', count: campaignItems.length },
];

const TAB_ITEMS: Record<GalleryTab, GalleryItem[]> = {
  curated: galleryItems,
  motion: motionItems,
  illustration: illustrationItems,
  lineart: lineartItems,
  campaign: campaignItems,
};

export const Gallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<GalleryTab>('curated');
  const [lightTable, setLightTable] = useState<boolean>(false);
  const [lightboxState, setLightboxState] = useState<{
    items: GalleryItem[];
    index: number;
    slideIndex: number;
  } | null>(null);

  const handleSelectTab = (nextTab: GalleryTab, scrollToTop = false) => {
    const sectionEl = sectionRef.current;
    const targetY = sectionEl
      ? sectionEl.getBoundingClientRect().top + window.scrollY - 24
      : null;

    setActiveTab(nextTab);

    if (targetY !== null && (scrollToTop || window.scrollY > targetY + 40)) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' });
        window.dispatchEvent(new Event('recheck-active-section'));
      });
    } else {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('recheck-active-section'));
      });
    }
  };

  const activeList = TAB_ITEMS[activeTab];

  const openLightbox = (item: GalleryItem, slideIndex = 0, scopeList?: GalleryItem[]) => {
    const list = scopeList || activeList;
    const idx = list.findIndex((i) => i.id === item.id);
    setLightboxState({
      items: list,
      index: idx >= 0 ? idx : 0,
      slideIndex,
    });
  };

  // Curated selections (all verified real assets)
  const noruPlate = byId('finished5');
  const teaOClip = byId('animasi2');
  const dkkaReel = byId('animasi1');

  const curatedColorPlates = [
    byId('finished1'),
    byId('finished2'),
    byId('finished3-commander'),
    byId('finished3-mona'),
  ].filter((x): x is GalleryItem => Boolean(x));

  const pomnasCarousel = byId('pomnas-carousel');
  const pkmTimelineCarousel = byId('pkm-timeline-carousel');
  const feed1 = byId('feed1');
  const feed2 = byId('feed2');
  const verticalReels = [
    byId('reelsfeed1'),
    byId('reelsfeed2'),
    byId('reelsfeed4'),
  ].filter((x): x is GalleryItem => Boolean(x));

  const lineartLead = byId('lineart1');
  const lineartSide = byId('lineart2');
  const curatedLineartRest = [
    byId('lineart11-sheet'),
    byId('lineart7'),
    byId('lineart5-scout'),
    byId('lineart11-tavern'),
  ].filter((x): x is GalleryItem => Boolean(x));

  const activeCountLabel =
    activeTab === 'curated'
      ? `${galleryItems.length} cataloged works across 4 mediums`
      : `${activeList.length} works in ${tabs.find((t) => t.id === activeTab)?.label}`;

  return (
    <section id="gallery" ref={sectionRef} className="studio-gallery" aria-labelledby="gallery-heading">
      <div className="studio-gallery__inner">
        {/* Asymmetric Header Spread */}
        <header className="studio-gallery__header">
          <div className="studio-gallery__title-col">
            <h2 id="gallery-heading" className="studio-gallery__heading">
              Studio &amp; Visual Archive
            </h2>
          </div>

          <div className="studio-gallery__intro-col">
            <p className="studio-gallery__statement">
              Character illustration, ink linework, motion graphics, and campus visual campaigns
              outside production code.
            </p>
            <p className="studio-gallery__count">{activeCountLabel}</p>
          </div>
        </header>

        {/* Archive Lens Bar */}
        <div className="studio-gallery__lens-bar">
          <div className="studio-gallery__tabs" role="tablist" aria-label="Filter visual archive by medium">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`studio-gallery__tab ${isActive ? 'studio-gallery__tab--active' : ''}`}
                  onClick={() => handleSelectTab(tab.id, false)}
                >
                  <span>{tab.label}</span>
                  <span className="studio-gallery__tab-count">{tab.count}</span>
                </button>
              );
            })}
          </div>

          {(activeTab === 'curated' || activeTab === 'lineart') && (
            <button
              type="button"
              className={`light-table-toggle ${lightTable ? 'light-table-toggle--on' : ''}`}
              onClick={() => setLightTable((prev) => !prev)}
              aria-pressed={lightTable}
            >
              <SunMedium size={15} />
              <span>Light Table: {lightTable ? 'Paper On' : 'Dark Studio'}</span>
            </button>
          )}
        </div>

        {/* =================================================================
            CURATED EXHIBITION SPREAD (Default View)
           ================================================================= */}
        {activeTab === 'curated' && (
          <div>
            {/* Band 1: Asymmetric 12-Col Feature Spread (Landscape + Brand Loop vs 9:16 Reel) */}
            <div className="studio-band studio-band--first">
              <div className="feature-spread">
                <div className="feature-spread__left">
                  {noruPlate && (
                    <RevealPlate delayMs={40}>
                      <ImagePlate
                        item={noruPlate}
                        useFull
                        onExpand={(it) => openLightbox(it)}
                      />
                    </RevealPlate>
                  )}

                  {teaOClip && (
                    <RevealPlate delayMs={120}>
                      <article className="gallery-plate">
                        <GalleryVideoPlayer
                          item={teaOClip}
                          onExpand={(it) => openLightbox(it)}
                        />
                        <div className="gallery-plate__caption">
                          <div>
                            <h4 className="gallery-plate__title">{teaOClip.title}</h4>
                            <p className="gallery-plate__meta">
                              {teaOClip.medium} · {teaOClip.duration}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="gallery-plate__expand-btn"
                            onClick={() => openLightbox(teaOClip)}
                            aria-label={`Expand ${teaOClip.title}`}
                          >
                            <Maximize2 size={15} />
                          </button>
                        </div>
                      </article>
                    </RevealPlate>
                  )}
                </div>

                <div className="feature-spread__right">
                  {dkkaReel && (
                    <RevealPlate delayMs={90}>
                      <article className="gallery-plate">
                        <GalleryVideoPlayer
                          item={dkkaReel}
                          onExpand={(it) => openLightbox(it)}
                        />
                        <div className="gallery-plate__caption">
                          <div>
                            <h4 className="gallery-plate__title">{dkkaReel.title}</h4>
                            <p className="gallery-plate__meta">
                              {dkkaReel.medium} · {dkkaReel.client}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="gallery-plate__expand-btn"
                            onClick={() => openLightbox(dkkaReel)}
                            aria-label={`Expand ${dkkaReel.title}`}
                          >
                            <Maximize2 size={15} />
                          </button>
                        </div>
                      </article>
                    </RevealPlate>
                  )}
                </div>
              </div>
            </div>

            {/* Band 2: Finished Color Plates */}
            <div className="studio-band">
              <div className="studio-band__top">
                <div>
                  <h3 className="studio-band__title">Finished Illustrations</h3>
                  <p className="studio-band__subtitle">
                    Full-color character paintings and perspective studies rendered at full portrait proportions.
                  </p>
                </div>
                <button
                  type="button"
                  className="studio-band__action"
                  onClick={() => handleSelectTab('illustration', true)}
                >
                  <span>View all {illustrationItems.length}</span>
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="color-exhibition">
                {curatedColorPlates.map((item, idx) => (
                  <RevealPlate
                    key={item.id}
                    delayMs={idx * 75}
                    className={`color-exhibition__item ${idx % 2 === 1 ? 'color-exhibition__item--offset' : ''}`}
                  >
                    <ImagePlate item={item} onExpand={(it) => openLightbox(it)} />
                  </RevealPlate>
                ))}
              </div>
            </div>

            {/* Band 3: Kemahasiswaan UBL Campaigns & Reels */}
            <div className="studio-band">
              <div className="studio-band__top">
                <div>
                  <h3 className="studio-band__title">Campaigns &amp; Vertical Reels</h3>
                  <p className="studio-band__subtitle">
                    Editorial social feeds, event key visuals, and 9:16 reel covers produced for Kemahasiswaan UBL.
                  </p>
                </div>
                <button
                  type="button"
                  className="studio-band__action"
                  onClick={() => handleSelectTab('campaign', true)}
                >
                  <span>View all {campaignItems.length}</span>
                  <ArrowRight size={15} />
                </button>
              </div>

              <div className="campaign-split">
                <div className="campaign-split__left">
                  {pomnasCarousel && (
                    <RevealPlate delayMs={50}>
                      <CarouselPlate
                        item={pomnasCarousel}
                        onExpand={(it, slideIdx) => openLightbox(it, slideIdx)}
                      />
                    </RevealPlate>
                  )}

                  <div className="campaign-split__pair">
                    {feed1 && (
                      <RevealPlate delayMs={100}>
                        <ImagePlate item={feed1} onExpand={(it) => openLightbox(it)} />
                      </RevealPlate>
                    )}
                    {feed2 && (
                      <RevealPlate delayMs={160}>
                        <ImagePlate item={feed2} onExpand={(it) => openLightbox(it)} />
                      </RevealPlate>
                    )}
                  </div>
                </div>

                <div className="campaign-split__right">
                  <div className="reels-triptych">
                    {verticalReels.map((reel, idx) => (
                      <RevealPlate key={reel.id} delayMs={idx * 75 + 60}>
                        <ImagePlate item={reel} onExpand={(it) => openLightbox(it)} />
                      </RevealPlate>
                    ))}
                  </div>

                  {pkmTimelineCarousel && (
                    <RevealPlate delayMs={140}>
                      <CarouselPlate
                        item={pkmTimelineCarousel}
                        onExpand={(it, slideIdx) => openLightbox(it, slideIdx)}
                      />
                    </RevealPlate>
                  )}
                </div>
              </div>
            </div>

            {/* Band 4: Ink & Sketchbook Light Table */}
            <div className="studio-band">
              <div className={`ink-stage ${lightTable ? 'ink-stage--light-table' : ''}`}>
                <div className="studio-band__top">
                  <div>
                    <h3 className="studio-band__title">Lineart &amp; Ink Light Table</h3>
                    <p className="studio-band__subtitle">
                      Character turnarounds, expression sheets, and ink studies. Toggle Light Table to inspect linework on warm paper.
                    </p>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                    <button
                      type="button"
                      className={`light-table-toggle ${lightTable ? 'light-table-toggle--on' : ''}`}
                      onClick={() => setLightTable((prev) => !prev)}
                      aria-pressed={lightTable}
                    >
                      <SunMedium size={15} />
                      <span>{lightTable ? 'Light Table On' : 'Light Table Off'}</span>
                    </button>

                    <button
                      type="button"
                      className="studio-band__action"
                      onClick={() => handleSelectTab('lineart', true)}
                    >
                      <span>Explore all {lineartItems.length}</span>
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="ink-grid">
                  {lineartLead && (
                    <RevealPlate delayMs={40} className="ink-grid__wide">
                      <ImagePlate item={lineartLead} onExpand={(it) => openLightbox(it)} />
                    </RevealPlate>
                  )}
                  {lineartSide && (
                    <RevealPlate delayMs={100} className="ink-grid__side">
                      <ImagePlate item={lineartSide} onExpand={(it) => openLightbox(it)} />
                    </RevealPlate>
                  )}
                  {curatedLineartRest.slice(0, 3).map((item, idx) => (
                    <RevealPlate key={item.id} delayMs={idx * 70 + 120} className="ink-grid__cell">
                      <ImagePlate item={item} onExpand={(it) => openLightbox(it)} />
                    </RevealPlate>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================
            FILTERED VIEW: MOTION (2)
           ================================================================= */}
        {activeTab === 'motion' && (
          <div className="motion-screening">
            {dkkaReel && (
              <RevealPlate delayMs={40} className="motion-screening__vertical">
                <article className="gallery-plate">
                  <GalleryVideoPlayer
                    item={dkkaReel}
                    onExpand={(it) => openLightbox(it, 0, motionItems)}
                  />
                  <div className="gallery-plate__caption">
                    <div>
                      <h3 className="gallery-plate__title">{dkkaReel.title}</h3>
                      <p className="gallery-plate__meta">
                        {dkkaReel.medium} · {dkkaReel.duration} · {dkkaReel.client}
                      </p>
                    </div>
                  </div>
                </article>
              </RevealPlate>
            )}

            <div className="motion-screening__landscape">
              {teaOClip && (
                <RevealPlate delayMs={100}>
                  <article className="gallery-plate">
                    <GalleryVideoPlayer
                      item={teaOClip}
                      onExpand={(it) => openLightbox(it, 0, motionItems)}
                    />
                    <div className="gallery-plate__caption">
                      <div>
                        <h3 className="gallery-plate__title">{teaOClip.title}</h3>
                        <p className="gallery-plate__meta">
                          {teaOClip.medium} · {teaOClip.duration}
                        </p>
                      </div>
                    </div>
                  </article>
                </RevealPlate>
              )}
            </div>
          </div>
        )}

        {/* =================================================================
            FILTERED VIEW: ILLUSTRATION (7)
           ================================================================= */}
        {activeTab === 'illustration' && (
          <div>
            {noruPlate && (
              <div className="illustration-hero-row">
                <RevealPlate delayMs={40}>
                  <ImagePlate
                    item={noruPlate}
                    useFull
                    onExpand={(it) => openLightbox(it, 0, illustrationItems)}
                  />
                </RevealPlate>
              </div>
            )}

            <div className="illustration-wall">
              {illustrationItems
                .filter((i) => i.id !== 'finished5')
                .map((item, idx) => (
                  <RevealPlate key={item.id} delayMs={idx * 65}>
                    <ImagePlate
                      item={item}
                      onExpand={(it) => openLightbox(it, 0, illustrationItems)}
                    />
                  </RevealPlate>
                ))}
            </div>
          </div>
        )}

        {/* =================================================================
            FILTERED VIEW: LINEART & INK (14)
           ================================================================= */}
        {activeTab === 'lineart' && (
          <div className={`ink-stage ${lightTable ? 'ink-stage--light-table' : ''}`}>
            <div className="studio-band__top">
              <div>
                <h3 className="studio-band__title">All Lineart &amp; Ink Studies</h3>
                <p className="studio-band__subtitle">
                  14 monochrome sketches, model sheets, and cross-hatched character drawings.
                </p>
              </div>
              <button
                type="button"
                className={`light-table-toggle ${lightTable ? 'light-table-toggle--on' : ''}`}
                onClick={() => setLightTable((prev) => !prev)}
                aria-pressed={lightTable}
              >
                <SunMedium size={15} />
                <span>{lightTable ? 'Light Table On' : 'Light Table Off'}</span>
              </button>
            </div>

            <div className="ink-grid">
              {lineartItems.map((item, idx) => {
                const colClass =
                  idx === 0
                    ? 'ink-grid__wide'
                    : idx === 1
                    ? 'ink-grid__side'
                    : 'ink-grid__cell';
                return (
                  <RevealPlate key={item.id} delayMs={(idx % 6) * 55} className={colClass}>
                    <ImagePlate
                      item={item}
                      onExpand={(it) => openLightbox(it, 0, lineartItems)}
                    />
                  </RevealPlate>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================
            FILTERED VIEW: CAMPAIGNS & REELS (9 entries / 14 plates)
           ================================================================= */}
        {activeTab === 'campaign' && (
          <div>
            <div className="campaign-carousels-row">
              {pomnasCarousel && (
                <RevealPlate delayMs={40}>
                  <CarouselPlate
                    item={pomnasCarousel}
                    onExpand={(it, slideIdx) => openLightbox(it, slideIdx, campaignItems)}
                  />
                </RevealPlate>
              )}
              {pkmTimelineCarousel && (
                <RevealPlate delayMs={90}>
                  <CarouselPlate
                    item={pkmTimelineCarousel}
                    onExpand={(it, slideIdx) => openLightbox(it, slideIdx, campaignItems)}
                  />
                </RevealPlate>
              )}
            </div>

            <div className="campaign-posters-row">
              {campaignItems
                .filter((i) => i.mediaType !== 'carousel' && i.orientation !== 'vertical')
                .map((item, idx) => (
                  <RevealPlate key={item.id} delayMs={idx * 65}>
                    <ImagePlate
                      item={item}
                      onExpand={(it) => openLightbox(it, 0, campaignItems)}
                    />
                  </RevealPlate>
                ))}
            </div>

            <div className="studio-band__top">
              <div>
                <h3 className="studio-band__title">9:16 Vertical Reels Covers</h3>
                <p className="studio-band__subtitle">
                  Full-bleed vertical cover systems built for campus festival and award highlights.
                </p>
              </div>
            </div>

            <div className="reels-triptych">
              {campaignItems
                .filter((i) => i.orientation === 'vertical')
                .map((reel, idx) => (
                  <RevealPlate key={reel.id} delayMs={idx * 75}>
                    <ImagePlate
                      item={reel}
                      onExpand={(it) => openLightbox(it, 0, campaignItems)}
                    />
                  </RevealPlate>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox Viewer */}
      <GalleryLightbox
        items={lightboxState ? lightboxState.items : []}
        activeIndex={lightboxState ? lightboxState.index : null}
        initialSlideIndex={lightboxState ? lightboxState.slideIndex : 0}
        lightTable={lightTable}
        onToggleLightTable={() => setLightTable((prev) => !prev)}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => (prev ? { ...prev, index: nextIdx, slideIndex: 0 } : null))
        }
        onClose={() => setLightboxState(null)}
      />
    </section>
  );
};

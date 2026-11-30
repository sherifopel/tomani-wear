'use client'

import { useState, useCallback } from 'react'
import Image from 'next/image'
import ProductActions   from '@/components/ProductActions'
import ReviewsDrawer    from '@/components/ReviewsDrawer'

export type GalleryImage = {
  url: string
  hotspot?: { x: number; y: number }
}

export type ColorOption = {
  colorName: string
  colorHex?: string
}

type Props = {
  productId: string
  slug: string
  mainImage?: string
  gallery?: GalleryImage[]
  colors?: ColorOption[]
  sizes?: string[]
  inStock: boolean
  onSale: boolean
  compareAtPrice?: number
  name: string
  price: number
  category?: string
  description?: string
  reviewAverage?: number
  reviewCount?: number
  related?: React.ReactNode
  details?: string[]
  sizeFit?: string
  deliveryReturns?: string
}

function slugify(str: string): string {
  return str.toLowerCase().replace(/\s+/g, '-')
}

const IconPrev = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="13 4 7 10 13 16" />
  </svg>
)

const IconNext = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="7 4 13 10 7 16" />
  </svg>
)

const IconZoomIn = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
)

const IconClose = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

export default function ProductInteractive({
  productId,
  slug,
  mainImage,
  gallery,
  colors,
  sizes,
  inStock,
  onSale,
  compareAtPrice,
  name,
  price,
  category,
  description,
  reviewAverage = 0,
  reviewCount   = 0,
  related,
  details,
  sizeFit,
  deliveryReturns,
}: Props) {
  const [activeColorIndex, setActiveColorIndex] = useState<number | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isZoomed,         setIsZoomed]         = useState(false)
  const [reviewsOpen,      setReviewsOpen]       = useState(false)
  const openReviews  = useCallback(() => setReviewsOpen(true),  [])
  const closeReviews = useCallback(() => setReviewsOpen(false), [])

  const hasColors = colors && colors.length > 0

  const allImages: GalleryImage[] = [
    ...(mainImage ? [{ url: mainImage }] : []),
    ...(gallery ?? []),
  ]

  const currentImage = allImages[activeImageIndex] ?? null
  const activeSizes: string[] = sizes ?? []

  const gotoPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setActiveImageIndex(i => (i - 1 + allImages.length) % allImages.length)
  }
  const gotoNext = (e?: React.MouseEvent) => {
    e?.stopPropagation()
    setActiveImageIndex(i => (i + 1) % allImages.length)
  }

  const priceBlock = (
    <div className="flex items-baseline gap-3" data-testid="pdp-price-row">
      <span
        className={`text-lg font-medium ${onSale ? 'text-[var(--brand-red)]' : ''}`}
        data-testid="pdp-price"
      >
        ₦{price.toLocaleString()}
      </span>
      {onSale && compareAtPrice && (
        <span className="text-sm text-gray-500 line-through" data-testid="pdp-compare-price">
          ₦{compareAtPrice.toLocaleString()}
        </span>
      )}
    </div>
  )

  // Info rows on the PDP — any section without content is left out
  const infoSections = [
    { id: 'description', label: 'Description', open: true,
      body: description && <p>{description}</p> },
    { id: 'details', label: 'Details', open: false,
      body: details && details.length > 0 && (
        <ul className="list-disc pl-4 space-y-1">
          {details.map((d, i) => <li key={i}>{d}</li>)}
        </ul>
      ) },
    { id: 'size-fit', label: 'Size & fit', open: false,
      body: sizeFit && <p>{sizeFit}</p> },
    { id: 'delivery-returns', label: 'Delivery & returns', open: false,
      body: deliveryReturns && <p>{deliveryReturns}</p> },
  ].filter(section => section.body)

  // Under the price: rating summary, or a small "Write a review" link when there are none yet
  const starsBlock = reviewCount > 0 ? (
    <button
      onClick={openReviews}
      className="flex items-center gap-1.5 group w-fit"
      aria-label={`${reviewAverage.toFixed(1)} out of 5 stars, ${reviewCount} review${reviewCount !== 1 ? 's' : ''} — tap to read`}
      data-testid="pdp-review-summary"
    >
      <span className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map(s => (
          <span
            key={s}
            className="text-sm leading-none"
            style={{ color: s <= Math.round(reviewAverage) ? 'var(--brand-yellow)' : '#D1D5DB' }}
          >★</span>
        ))}
      </span>
      <span className="text-xs text-gray-500 group-hover:text-black transition-colors">
        {reviewAverage.toFixed(1)} ({reviewCount})
      </span>
    </button>
  ) : (
    <button
      onClick={openReviews}
      className="flex items-center gap-1.5 group w-fit"
      data-testid="pdp-write-review-link"
    >
      <span className="flex text-gray-300" aria-hidden="true">
        {[1, 2, 3, 4, 5].map(s => (
          <span key={s} className="text-sm leading-none">★</span>
        ))}
      </span>
      <span className="text-xs text-gray-500 underline underline-offset-2 group-hover:text-black transition-colors">
        Write a review
      </span>
    </button>
  )

  return (
    <>
      {/* ── Lightbox ─────────────────────────────────────────────────────────── */}
      {isZoomed && currentImage && (
        <div
          className="fixed inset-0 z-[200] bg-black/90 flex items-center justify-center"
          onClick={() => setIsZoomed(false)}
        >
          <button
            aria-label="Close zoom"
            onClick={() => setIsZoomed(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10"
          >
            <IconClose />
          </button>

          {allImages.length > 1 && (
            <>
              <button
                aria-label="Previous image"
                onClick={gotoPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-10"
              >
                <IconPrev />
              </button>
              <button
                aria-label="Next image"
                onClick={gotoNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-white/20 p-3 rounded-full transition-colors z-10"
              >
                <IconNext />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-2xl mx-8 aspect-square"
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={currentImage.url}
              alt={name}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          </div>
        </div>
      )}

      <div className="md:grid md:grid-cols-2 md:gap-16 md:items-start">

        {/* ── Mobile-only: name + price above the image ─────────────────────── */}
        <div className="md:hidden mb-4">
          <h1 className="text-2xl font-light tracking-wide" data-testid="pdp-name">
            {name}
          </h1>
          <div className="mt-2">{priceBlock}</div>
          {starsBlock && <div className="mt-2">{starsBlock}</div>}
        </div>

        {/* ── LEFT: image gallery ───────────────────────────────────────────── */}
        <div data-testid="pdp-gallery" className="md:flex md:gap-3">

          {/* Desktop: vertical thumbnail column */}
          {allImages.length > 1 && (
            <div className="hidden md:flex flex-col gap-2 w-[72px] shrink-0" data-testid="pdp-thumbnails">
              {allImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImageIndex(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === activeImageIndex}
                  data-testid={`pdp-thumbnail-${i}`}
                  className={`relative aspect-[1/1.2059] w-full rounded bg-[#f0efec] overflow-hidden cursor-pointer
                              outline outline-1 outline-offset-2 transition-[outline-color] duration-150 ${
                    i === activeImageIndex
                      ? 'outline-black'
                      : 'outline-transparent hover:outline-gray-300'
                  }`}
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes="72px"
                    className="object-contain p-[8%] mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Main image */}
            <div
              className="group/main relative w-full aspect-[1/1.2059] rounded-md overflow-hidden bg-[#f0efec] cursor-zoom-in"
              data-testid="pdp-main-image"
              onClick={() => setIsZoomed(true)}
            >
              {currentImage && (
                <Image
                  key={currentImage.url}
                  src={currentImage.url}
                  alt={name}
                  fill
                  priority
                  sizes="(max-width: 767px) 100vw, 50vw"
                  className="object-contain p-[6%] mix-blend-multiply animate-[fade-in_300ms_ease-out]"
                />
              )}

              {onSale && (
                <span
                  className="absolute top-4 left-4 rounded bg-[var(--brand-red)] text-white text-[10px] px-2 py-1 z-10"
                  data-testid="pdp-sale-badge"
                >
                  Sale
                </span>
              )}

              {/* Zoom hint */}
              <div className="absolute top-3 right-3 rounded-full bg-white/80 p-2 z-10 pointer-events-none">
                <IconZoomIn />
              </div>

              {/* Arrows — shown on hover (desktop), always on touch */}
              {allImages.length > 1 && (
                <>
                  <button
                    aria-label="Previous image"
                    data-testid="pdp-gallery-prev"
                    onClick={gotoPrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 shadow-sm
                               flex items-center justify-center hover:bg-black hover:text-white transition-[background-color,color,opacity] duration-200
                               md:opacity-0 md:group-hover/main:opacity-100 focus-visible:opacity-100"
                  >
                    <IconPrev />
                  </button>
                  <button
                    aria-label="Next image"
                    data-testid="pdp-gallery-next"
                    onClick={gotoNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 shadow-sm
                               flex items-center justify-center hover:bg-black hover:text-white transition-[background-color,color,opacity] duration-200
                               md:opacity-0 md:group-hover/main:opacity-100 focus-visible:opacity-100"
                  >
                    <IconNext />
                  </button>

                  {/* Image counter */}
                  <span
                    className="absolute bottom-3 right-3 z-10 rounded bg-white/80 px-2 py-0.5 text-[11px] text-gray-700"
                    data-testid="pdp-image-counter"
                  >
                    {activeImageIndex + 1} / {allImages.length}
                  </span>
                </>
              )}
            </div>

            {/* Mobile: dots */}
            {allImages.length > 1 && (
              <div className="flex md:hidden justify-center gap-1.5 mt-3" data-testid="pdp-gallery-dots">
                {allImages.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIndex(i)}
                    aria-label={`Go to image ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === activeImageIndex
                        ? 'w-6 bg-black'
                        : 'w-2 bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: product details ────────────────────────────────────────── */}
        <div className="space-y-6 md:pt-4 mt-8 md:mt-0">

          {/* Name — desktop only (mobile version is above the image) */}
          <h1 className="hidden md:block text-2xl font-light tracking-wide" data-testid="pdp-name">
            {name}
          </h1>

          {/* Price — desktop only */}
          <div className="hidden md:flex">{priceBlock}</div>

          {/* Star rating — desktop only */}
          {starsBlock && <div className="hidden md:block">{starsBlock}</div>}

          <div className="border-t border-gray-100" />

          {/* Colour swatches */}
          {hasColors && (
            <div data-testid="pdp-colour-swatches">
              <p className="text-xs  mb-3 font-medium" data-testid="pdp-colour-label">
                Colour
                {activeColorIndex !== null && (
                  <span className="text-gray-500 normal-case tracking-normal font-normal ml-1">
                    — {colors![activeColorIndex].colorName}
                  </span>
                )}
              </p>
              <div className="flex flex-wrap gap-3 mt-2">
                {colors!.map((color, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveColorIndex(i)}
                    data-testid={`pdp-colour-swatch-${slugify(color.colorName)}`}
                    title={color.colorName}
                    className="w-8 h-8 rounded-full cursor-pointer transition-all duration-150"
                    style={{
                      backgroundColor: color.colorHex ?? '#D1D5DB',
                      outline: i === activeColorIndex ? '2px solid #000' : '2px solid transparent',
                      outlineOffset: '2px',
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size selector + Add to cart */}
          <ProductActions
            productId={productId}
            slug={slug}
            name={name}
            price={price}
            image={currentImage?.url ?? mainImage}
            colorName={activeColorIndex !== null ? colors![activeColorIndex].colorName : undefined}
            sizes={activeSizes}
            inStock={inStock}
          />

          {/* Info rows: expandable sections + review row share one bordered stack */}
          <div data-testid="pdp-info">
            {infoSections.map(section => (
              <details
                key={section.id}
                open={section.open}
                className="group/acc border-t border-gray-100"
                data-testid={`pdp-info-${section.id}`}
              >
                <summary className="flex items-center justify-between py-4 text-sm cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:opacity-70 transition-opacity">
                  {section.label}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <line x1="2" y1="7" x2="12" y2="7" />
                    <line x1="7" y1="2" x2="7" y2="12" className="origin-center transition-transform duration-200 group-open/acc:scale-y-0" />
                  </svg>
                </summary>
                <div className="pb-5 text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {section.body}
                </div>
              </details>
            ))}

          {/* Reviews row — only once there are reviews; before that, the link under the price covers it */}
          {reviewCount > 0 && (
            <button
              onClick={openReviews}
              data-testid="pdp-reviews-trigger"
              className="w-full flex items-center justify-between py-4 border-t border-gray-100 text-sm hover:opacity-70 transition-opacity"
            >
              <span>
                Reviews
                <span className="ml-2 text-xs text-gray-400">({reviewCount})</span>
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          )}
          </div>

          {related}
        </div>
      </div>

      {/* Reviews drawer */}
      <ReviewsDrawer
        open={reviewsOpen}
        onClose={closeReviews}
        slug={slug}
        initialView={reviewCount > 0 ? 'reviews' : 'write'}
      />
    </>
  )
}

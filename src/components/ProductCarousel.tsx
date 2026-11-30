'use client'

import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import Image from 'next/image'
import Link from 'next/link'
import QuickShop from '@/components/QuickShop'
import { toTitleCase } from '@/lib/format'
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

type Product = {
  id: number
  productId?: string
  name: string
  price: number
  image: string
  hoverImage?: string
  href: string
  slug?: string
  inStock?: boolean
  sizes?: string[] | null
  shoeSizes?: string | null
}

export default function ProductCarousel({
  products,
  testIdPrefix = 'home',
  compact = false,
}: {
  products: Product[]
  testIdPrefix?: string
  /** For narrow containers: 2 across, 3 from xl (card widths assume a half-width column) */
  compact?: boolean
}) {
  const slideBasis = compact
    ? 'basis-[calc((100%-14px)/2)] xl:basis-[calc((100%-28px)/3)]'
    : 'basis-[calc(46.5116%-6.51163px)] min-[750px]:basis-[calc((100%-28px)/3)] min-[1101px]:basis-[calc((100%-42px)/4)]'

  const [emblaRef, emblaApi] = useEmblaCarousel(
    { align: 'start', slidesToScroll: 1, loop: true },
    // No autoplay in compact (PDP) mode: motion beside Add to cart pulls focus from it
    compact ? [] : [Autoplay({ delay: 3000, stopOnInteraction: false })]
  )

  return (
    <div className="relative">

      {/* ── Mobile arrows ─────────────────────────────────────────────── */}
      <button
        data-testid={`${testIdPrefix}-carousel-prev-button`}
        onClick={() => emblaApi?.scrollPrev()}
        aria-label="Previous"
        className="md:hidden absolute left-0 top-[40%] -translate-y-1/2 flex items-center justify-center w-8 h-8 text-black z-10"
      >
        <IconPrev />
      </button>
      <button
        data-testid={`${testIdPrefix}-carousel-next-button`}
        onClick={() => emblaApi?.scrollNext()}
        aria-label="Next"
        className="md:hidden absolute right-0 top-[40%] -translate-y-1/2 flex items-center justify-center w-8 h-8 text-black z-10"
      >
        <IconNext />
      </button>

      {/* ── Desktop arrows ────────────────────────────────────────────── */}
      <button
        data-testid={`${testIdPrefix}-carousel-prev-button`}
        onClick={() => emblaApi?.scrollPrev()}
        aria-label="Previous"
        className={`hidden md:flex absolute left-0 top-1/3 -translate-y-1/2 ${compact ? 'w-8 h-8' : 'w-10 h-10'} z-10 rounded bg-white border border-gray-300 text-gray-800 items-center justify-center hover:bg-black hover:text-white hover:border-black transition-colors duration-300`}
      >
        <IconPrev />
      </button>
      <button
        data-testid={`${testIdPrefix}-carousel-next-button`}
        onClick={() => emblaApi?.scrollNext()}
        aria-label="Next"
        className={`hidden md:flex absolute right-0 top-1/3 -translate-y-1/2 ${compact ? 'w-8 h-8' : 'w-10 h-10'} z-10 rounded bg-white border border-gray-300 text-gray-800 items-center justify-center hover:bg-black hover:text-white hover:border-black transition-colors duration-300`}
      >
        <IconNext />
      </button>

      {/* ── Carousel viewport ─────────────────────────────────────────── */}
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex gap-[14px]">
          {products.map((product) => (
            <Link
              key={product.id}
              href={product.href}
              data-testid={`${testIdPrefix}-product-card-${product.id}`}
              className={`group grow-0 shrink-0 min-w-0 ${slideBasis} flex flex-col`}
            >
              <div className="relative aspect-[1/1.2059] overflow-hidden rounded-md bg-[#f0efec]">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  loading="eager"
                  sizes="(max-width: 749px) 50vw, (max-width: 1100px) 33vw, 25vw"
                  className={`object-contain p-[9%] mix-blend-multiply transition-[opacity,scale] duration-500 ease-out motion-safe:group-hover:scale-[1.19] ${product.hoverImage ? 'group-hover:opacity-0' : ''}`}
                />
                {product.hoverImage && (
                  <Image
                    src={product.hoverImage}
                    alt={`${product.name} alternate view`}
                    fill
                    sizes="(max-width: 749px) 50vw, (max-width: 1100px) 33vw, 25vw"
                    className="object-contain p-[9%] mix-blend-multiply opacity-0 group-hover:opacity-100 transition-[opacity,scale] duration-500 ease-out motion-safe:group-hover:scale-[1.19]"
                    aria-hidden="true"
                  />
                )}
                <QuickShop
                  productId={product.productId ?? String(product.id)}
                  slug={product.slug ?? String(product.id)}
                  name={product.name}
                  price={product.price}
                  image={product.image}
                  inStock={product.inStock}
                  sizes={product.sizes}
                  shoeSizes={product.shoeSizes}
                />
              </div>
              <div className="shrink-0 pt-[11px] px-[2px] min-h-[72.6px] min-[750px]:min-h-[59.3px]">
                <p
                  data-testid={`${testIdPrefix}-product-name-${product.id}`}
                  className="text-[13px] font-normal leading-[17px] text-black font-[family-name:var(--font-dm-sans)]"
                >
                  {toTitleCase(product.name)}
                </p>
                <p
                  data-testid={`${testIdPrefix}-product-price-${product.id}`}
                  className="mt-1 text-[12px] font-normal text-black"
                >
                  ₦{product.price.toLocaleString()}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>

    </div>
  )
}

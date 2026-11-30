import { notFound } from 'next/navigation'
import { connection } from 'next/server'
import type { Metadata } from 'next'
import { client } from '@/sanity/client'
import { PRODUCT_BY_SLUG_QUERY, RELATED_PRODUCTS_QUERY, DELIVERY_RETURNS_QUERY } from '@/sanity/queries'
import ProductInteractive, { type GalleryImage, type ColorOption } from '@/components/ProductInteractive'
import Breadcrumbs from '@/components/Breadcrumbs'
import ProductCarousel from '@/components/ProductCarousel'
import { prisma }  from '@/lib/prisma'

type Product = {
  _id: string
  name: string
  slug: string
  price: number
  compareAtPrice?: number
  image: string
  hotspot?: { x: number; y: number }
  gallery?: GalleryImage[]
  colors?: ColorOption[]
  description?: string
  category?: string
  categories?: string[] | null
  details?: string[] | null
  sizeFit?: string | null
  sizes?: string[]
  inStock: boolean
}

type RelatedProduct = {
  _id: string
  name: string
  slug: string
  price: number
  inStock?: boolean
  image?: string
  hoverImage?: string
  sizes?: string[] | null
  shoeSizes?: string | null
}

// ── SEO: per-product title, description, and Open Graph image ─────────────────
// Next.js calls this at build time (for static pages) and on-demand (for dynamic).
// The title template in layout.tsx appends " | Tomanni" automatically.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product: Product | null = await client.fetch(PRODUCT_BY_SLUG_QUERY, { slug })
  if (!product) return {}

  const title       = `${product.name} — ₦${product.price.toLocaleString()}`
  const description = product.description
    ?? `Shop ${product.name} at Tomanni. Premium quality clothing from Lagos, Nigeria.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type:   'website',
      images: product.image ? [{ url: product.image, width: 800, height: 1067, alt: product.name }] : [],
    },
    twitter: {
      card:        'summary_large_image',
      title,
      description,
      images:      product.image ? [product.image] : [],
    },
  }
}

// Pre-generate all product pages at build time so they load instantly.
export async function generateStaticParams() {
  const products: { slug: string }[] = await client.fetch(
    `*[_type == "product"]{ "slug": slug.current }`
  )
  return products.map((p) => ({ slug: p.slug }))
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  await connection()

  const { slug } = await params
  const [product, reviewStats, deliveryReturns] = await Promise.all([
    client.fetch<Product | null>(PRODUCT_BY_SLUG_QUERY, { slug }),
    prisma.review.aggregate({
      where:  { productSlug: slug, status: 'approved' },
      _count: { id: true },
      _avg:   { rating: true },
    }),
    client.fetch<string | null>(DELIVERY_RETURNS_QUERY),
  ])

  if (!product) notFound()

  // 'new-in' is a status tag, not a product type, so it doesn't count as a match
  const cats = [...(product.categories ?? []), product.category]
    .filter((c): c is string => !!c && c !== 'new-in')
  const related = await client.fetch<RelatedProduct[]>(RELATED_PRODUCTS_QUERY, { slug, cats })
  const relatedCards = related
    .filter(p => p.image)
    .map((p, i) => ({
      id:         i + 1,
      productId:  p._id,
      name:       p.name,
      slug:       p.slug,
      price:      p.price,
      image:      p.image!,
      hoverImage: p.hoverImage,
      href:       `/products/${p.slug}`,
      inStock:    p.inStock,
      sizes:      p.sizes,
      shoeSizes:  p.shoeSizes,
    }))

  const reviewCount   = reviewStats._count.id
  const reviewAverage = reviewStats._avg.rating ?? 0

  const onSale = !!(product.compareAtPrice && product.compareAtPrice > product.price)

  // JSON-LD structured data — tells Google this is a buyable product with a price and stock status.
  // Google uses this to show rich results (price + availability) directly in search listings.
  const jsonLd = {
    '@context':   'https://schema.org',
    '@type':      'Product',
    name:         product.name,
    description:  product.description,
    image:        product.image,
    brand:        { '@type': 'Brand', name: 'Tomanni' },
    offers: {
      '@type':        'Offer',
      price:          product.price,
      priceCurrency:  'NGN',
      availability:   product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: 'Tomanni' },
    },
    ...(reviewCount > 0 && {
      aggregateRating: {
        '@type':       'AggregateRating',
        ratingValue:   reviewAverage.toFixed(1),
        reviewCount,
        bestRating:    5,
        worstRating:   1,
      },
    }),
  }

  return (
    <div className="min-h-screen bg-white" data-testid="pdp-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Main layout: handled by ProductInteractive (client component for interactivity) */}
      <div className="px-6 pb-16">
        <Breadcrumbs
          testId="pdp-breadcrumb"
          crumbs={[
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
            { label: product.name },
          ]}
        />
        <ProductInteractive
          productId={product._id}
          slug={product.slug}
          mainImage={product.image}
          gallery={product.gallery}
          colors={product.colors}
          sizes={product.sizes}
          inStock={product.inStock}
          onSale={onSale}
          compareAtPrice={product.compareAtPrice}
          name={product.name}
          price={product.price}
          category={product.category}
          description={product.description}
          details={product.details ?? undefined}
          sizeFit={product.sizeFit ?? undefined}
          deliveryReturns={deliveryReturns ?? undefined}
          reviewAverage={reviewAverage}
          reviewCount={reviewCount}
          related={relatedCards.length > 0 && (
            <section className="pt-6 border-t border-gray-100" data-testid="pdp-related">
              <h2 className="text-sm font-medium mb-4" data-testid="pdp-related-heading">
                You may also like
              </h2>
              <ProductCarousel products={relatedCards} testIdPrefix="pdp-related" compact />
            </section>
          )}
        />
      </div>
    </div>
  )
}

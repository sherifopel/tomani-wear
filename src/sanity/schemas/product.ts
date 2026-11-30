import { defineField, defineType } from 'sanity'
import { ShoppingBag } from 'lucide-react'
import { orderRankField } from '@sanity/orderable-document-list'
import { ProductEditor } from '../components/ProductEditor'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  icon: ShoppingBag,
  // Apply the custom UI at the document level so Tomiwa sees one clean form
  components: { input: ProductEditor },
  fields: [
    orderRankField({ type: 'product' }),
    // ── Identity ──────────────────────────────────────────────────────────
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      description: 'Auto-generated from the name. Used in the product URL.',
      type: 'slug',
      options: {
        source: 'name',
        slugify: (input: string) =>
          input.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'categories',
      title: 'Category',
      description: 'Select one or more — a unisex item can belong to both Men and Women.',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Men',         value: 'men'         },
          { title: 'Women',       value: 'women'       },
          { title: 'Accessories', value: 'accessories' },
          { title: 'New In',      value: 'new-in'      },
          { title: 'Archives',    value: 'archives'    },
        ],
        layout: 'grid',
      },
    }),
    defineField({
      name: 'menType',
      title: 'Type',
      description: 'Pick the sub-category for this Men\'s product.',
      type: 'string',
      hidden: ({ document }) => {
        const cats = (document?.categories as string[] | undefined) ?? []
        const legacy = document?.category as string | undefined
        return !cats.includes('men') && legacy !== 'men'
      },
      options: {
        layout: 'radio',
        list: [
          { title: 'Hoodies',  value: 'hoodies'  },
          { title: 'Jackets',  value: 'jackets'  },
          { title: 'Joggers',  value: 'joggers'  },
          { title: 'Shirts',   value: 'shirts'   },
          { title: 'Shorts',   value: 'shorts'   },
          { title: 'Pants', value: 'trousers' },
        ],
      },
    }),
    defineField({
      name: 'womenType',
      title: 'Type',
      description: 'Pick the sub-category for this Women\'s product.',
      type: 'string',
      hidden: ({ document }) => {
        const cats = (document?.categories as string[] | undefined) ?? []
        const legacy = document?.category as string | undefined
        return !cats.includes('women') && legacy !== 'women'
      },
      options: {
        layout: 'radio',
        list: [
          { title: 'Dresses',  value: 'dresses'  },
          { title: 'Jackets',  value: 'jackets'  },
          { title: 'Joggers',  value: 'joggers'  },
          { title: 'Shorts',   value: 'shorts'   },
          { title: 'Tops',     value: 'tops'     },
          { title: 'Pants', value: 'trousers' },
        ],
      },
    }),
    defineField({
      name: 'accessoriesType',
      title: 'Type',
      description: 'Pick the sub-category for this accessory.',
      type: 'string',
      hidden: ({ document }) => {
        const cats = (document?.categories as string[] | undefined) ?? []
        const legacy = document?.category as string | undefined
        return !cats.includes('accessories') && legacy !== 'accessories'
      },
      options: {
        layout: 'radio',
        list: [
          { title: 'Bags',   value: 'bags'   },
          { title: 'Belts',  value: 'belts'  },
          { title: 'Boots',  value: 'boots'  },
          { title: 'Hats',   value: 'hats'   },
          { title: 'Shoes',  value: 'shoes'  },
        ],
      },
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      description: 'Custom labels for carousel filtering — e.g. lookbook, summer-2025, collab. Type a tag and press Enter.',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    // ── Product info (shown as expandable sections on the product page) ──
    defineField({
      name: 'description',
      title: 'Description',
      description: '2–3 sentences about the piece: the design, the story, how to wear it. Shown first on the product page.',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'details',
      title: 'Details',
      description: 'One fact per line: fabric, weight, fit, care. e.g. "100% cotton", "Machine wash cold". Press Enter after each one.',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'sizeFit',
      title: 'Size & fit',
      description: 'How it fits and how to choose a size. e.g. "Oversized fit. Size down for a regular fit. Model is 6\'1" and wears L."',
      type: 'text',
      rows: 3,
    }),

    // ── Images (managed via ProductEditor UI) ─────────────────────────────
    // All product images live in one pool. The one marked isMain = true
    // becomes the hero shot; the rest become the gallery.
    defineField({
      name: 'productImages',
      title: 'Product Images',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'image', title: 'Image', type: 'image', options: { hotspot: true } }),
            defineField({ name: 'isMain', title: 'Main Display', type: 'boolean', initialValue: false }),
          ],
          preview: {
            select: { media: 'image', isMain: 'isMain' },
            prepare({ media, isMain }) {
              return { title: isMain ? '★ Main Display' : 'Gallery image', media }
            },
          },
        },
      ],
    }),

    // ── Available Colours (managed via ProductEditor UI) ──────────────────
    defineField({
      name: 'colors',
      title: 'Available Colours',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'colorName', title: 'Colour Name', type: 'string', validation: (Rule) => Rule.required() }),
            defineField({ name: 'colorHex',  title: 'Hex Code',    type: 'string', initialValue: '#000000' }),
          ],
          preview: {
            select: { title: 'colorName', subtitle: 'colorHex' },
          },
        },
      ],
    }),

    // ── Sizes (managed via ProductEditor UI) ──────────────────────────────
    defineField({
      name: 'sizes',
      title: 'Available Sizes',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'XS', value: 'XS' }, { title: 'S', value: 'S'  },
          { title: 'M',  value: 'M'  }, { title: 'L', value: 'L'  },
          { title: 'XL', value: 'XL' }, { title: 'XXL', value: 'XXL' },
        ],
      },
    }),
    defineField({
      name: 'shoeSizes',
      title: 'Shoe Sizes',
      description: 'Comma-separated, e.g. 40, 41, 42, 43',
      type: 'string',
    }),

    // ── Pricing (managed via ProductEditor UI) ────────────────────────────
    defineField({
      name: 'price',
      title: 'Price (₦)',
      type: 'number',
      validation: (Rule) => Rule.required().positive(),
    }),
    defineField({
      name: 'compareAtPrice',
      title: 'Compare-at Price (₦)',
      type: 'number',
      validation: (Rule) => Rule.positive(),
    }),

    // ── Visibility ────────────────────────────────────────────────────────
    defineField({
      name: 'inStock',
      title: 'In Stock',
      description: 'Untick to mark as sold out.',
      type: 'boolean',
      initialValue: true,
    }),

    // ── Dynamic category-type pairs (managed via ProductEditor UI) ────────────
    // Stores [{ category: 'men', type: 'hoodies' }, { category: 'kids', type: 'shoes' }]
    // When Tomiwa adds "Kids" to Navigation and publishes, it automatically appears
    // as a category option here — no code deploy needed.
    // The legacy menType/womenType/accessoriesType fields remain for GROQ backward compat.
    defineField({
      name: 'categoryTypes',
      title: 'Category Types',
      type: 'array',
      of: [{
        type: 'object',
        fields: [
          defineField({ name: 'category', title: 'Category', type: 'string' }),
          defineField({ name: 'type',     title: 'Type',     type: 'string' }),
        ],
      }],
      hidden: true,
    }),
  ],
  preview: {
    select: { title: 'name', media: 'productImages.0.image', price: 'price' },
    prepare({ title, media, price }) {
      return {
        title:    title ?? 'Untitled product',
        media,
        subtitle: price ? `₦${Number(price).toLocaleString()}` : 'No price set',
      }
    },
  },
})

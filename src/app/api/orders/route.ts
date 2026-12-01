import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { limiters, checkRateLimit } from '@/lib/rate-limit'
import { computeExpectedTotal } from '@/lib/orderTotal'

// Returns what Paystack actually charged, in naira. The browser's own total is never trusted.
async function verifyPaystackPayment(reference: string) {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  })
  if (!res.ok) return { verified: false as const, reason: 'Paystack API error' }

  const { data } = await res.json()
  if (data.status !== 'success') return { verified: false as const, reason: `Payment status: ${data.status}` }
  if (data.currency !== 'NGN')    return { verified: false as const, reason: `Unexpected currency: ${data.currency}` }

  return { verified: true as const, chargedNgn: data.amount / 100 }
}

export async function POST(req: NextRequest) {
  try {
    if (limiters) {
      const blocked = await checkRateLimit(req, limiters.orders)
      if (blocked) return blocked
    }

    const session = await auth()

    const body = await req.json()
    const {
      paystackReference,
      items,
      customerName,
      customerEmail,
      customerPhone,
      address,
      city,
      state,
      country,
      discountCode,
    } = body

    if (!paystackReference || typeof paystackReference !== 'string' || !items?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Same payment reference twice (retry, double click, replay): return the existing order
    const existing = await prisma.order.findFirst({ where: { paystackRef: paystackReference }, select: { id: true, paystackRef: true } })
    if (existing) {
      return NextResponse.json({ success: true, orderNumber: existing.paystackRef ?? existing.id, orderId: existing.id })
    }

    const payment = await verifyPaystackPayment(paystackReference)
    if (!payment.verified) {
      return NextResponse.json({ error: `Payment verification failed: ${payment.reason}` }, { status: 402 })
    }

    // Rebuild the total from Sanity prices + discount rules and compare it to what was charged.
    // Payment has already happened, so a shortfall still saves the order, flagged for review.
    const code     = typeof discountCode === 'string' && discountCode.trim() ? discountCode.trim().toUpperCase() : null
    const userId   = session?.user?.id ?? null
    const expected = await computeExpectedTotal({
      lines: items.map((i: { productId: string; quantity: number }) => ({ productId: i.productId, quantity: i.quantity })),
      discountCode: code,
      email: typeof customerEmail === 'string' ? customerEmail : '',
      userId,
    })
    const underpaid = payment.chargedNgn < expected.total || expected.problems.length > 0
    if (underpaid) {
      console.error('Order needs review', { ref: paystackReference, charged: payment.chargedNgn, expected: expected.total, problems: expected.problems, discountProblem: expected.discountProblem })
    }

    const orderData = {
      userId,
      totalNgn:       Math.round(payment.chargedNgn),
      paystackRef:    paystackReference,
      status:         'processing',
      paymentStatus:  underpaid ? 'needs_review' : 'paid',
      customerName:   customerName   ?? null,
      customerEmail:  customerEmail  ?? null,
      customerPhone:  customerPhone  ?? null,
      address:        address        ?? null,
      city:           city           ?? null,
      state:          state          ?? null,
      country:        country        ?? null,
      discountCode:   code,
      discountAmount: code ? expected.discountAmount : null,
      items: {
        create: items.map((i: {
          productId: string
          name: string
          price: number
          size?: string
          quantity: number
          image?: string
        }) => ({
          productId: i.productId,
          name:      i.name,
          priceNgn:  Math.round(i.price),
          size:      i.size ?? null,
          quantity:  i.quantity,
          imageUrl:  i.image ?? null,
        })),
      },
    }

    // When a discount code is used, create the order and increment usedCount in one
    // atomic transaction so the count can never drift out of sync.
    let order
    if (code && expected.discountValid) {
      const result = await prisma.$transaction([
        prisma.order.create({ data: orderData }),
        prisma.discountCode.update({
          where: { code },
          data:  { usedCount: { increment: 1 } },
        }),
      ])
      order = result[0]
    } else {
      order = await prisma.order.create({ data: orderData })
    }

    return NextResponse.json({ success: true, orderNumber: order.paystackRef ?? order.id, orderId: order.id })

  } catch (err) {
    console.error('Order creation failed:', err)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/auth'
import { limiters, checkRateLimit } from '@/lib/rate-limit'
import { checkDiscountCode } from '@/lib/discount'

export async function POST(req: NextRequest) {
  try {
    if (limiters) {
      const blocked = await checkRateLimit(req, limiters.discount)
      if (blocked) return blocked
    }

    const { code, email } = await req.json()

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ valid: false, message: 'Please enter a discount code' }, { status: 400 })
    }
    if (!email || typeof email !== 'string' || !email.trim()) {
      return NextResponse.json({ valid: false, message: 'Enter your email above before applying a code' }, { status: 400 })
    }

    const session = await auth()
    const result  = await checkDiscountCode(code, email, session?.user?.id)
    if (!result.valid) return NextResponse.json(result)

    const { discount } = result
    return NextResponse.json({
      valid:      true,
      type:       discount.type,
      percentage: discount.type === 'percentage' ? discount.discount : 0,
      codeId:     discount.id,
      code:       discount.code,
      remaining:  discount.maxUses - discount.usedCount,
    })
  } catch {
    return NextResponse.json({ valid: false, message: 'Something went wrong' }, { status: 500 })
  }
}

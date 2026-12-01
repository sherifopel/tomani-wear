import { prisma } from '@/lib/prisma'
import type { DiscountCode } from '@/generated/prisma/client'

export type DiscountCheck =
  | { valid: true; discount: DiscountCode }
  | { valid: false; message: string }

// One use per customer: a paid order with this code from the same email
// (case-insensitive) or the same signed-in account blocks it.
export async function checkDiscountCode(
  rawCode: string,
  rawEmail: string,
  userId?: string | null,
): Promise<DiscountCheck> {
  const code  = rawCode.trim().toUpperCase()
  const email = rawEmail.trim()

  const discount = await prisma.discountCode.findUnique({ where: { code } })
  if (!discount)                                    return { valid: false, message: 'Invalid discount code' }
  if (!discount.active)                             return { valid: false, message: 'This discount code is no longer active' }
  if (discount.usedCount >= discount.maxUses)       return { valid: false, message: 'This discount code has been fully claimed' }
  if (discount.expiresAt && discount.expiresAt < new Date()) {
    return { valid: false, message: 'This discount code has expired' }
  }

  const previousUse = await prisma.order.findFirst({
    where: {
      discountCode:  code,
      paymentStatus: 'paid',
      OR: [
        { customerEmail: { equals: email, mode: 'insensitive' } },
        ...(userId ? [{ userId }] : []),
      ],
    },
    select: { id: true },
  })
  if (previousUse) return { valid: false, message: "You've already used this code" }

  return { valid: true, discount }
}

import { client } from '@/sanity/client'
import { checkDiscountCode } from '@/lib/discount'
import { getDeliveryFee, getDiscountAmount } from '@/lib/pricing'

type OrderLine = { productId: string; quantity: number }

export type ExpectedTotal = {
  subtotal:       number
  discountAmount: number
  deliveryFee:    number
  total:          number
  discountValid:  boolean
  problems:       string[]   // items that can't be priced: always flag the order
  discountProblem: string | null  // code rejected: total is computed without it
}

// Rebuilds the order total from Sanity prices and the discount rules,
// ignoring every price the browser sent.
export async function computeExpectedTotal({
  lines, discountCode, email, userId,
}: {
  lines:        OrderLine[]
  discountCode: string | null
  email:        string
  userId:       string | null
}): Promise<ExpectedTotal> {
  const problems: string[] = []
  let discountProblem: string | null = null

  const ids = [...new Set(lines.map(l => l.productId))]
  // No CDN: a price changed a minute ago must count
  const products: { _id: string; price: number | null }[] = await client
    .withConfig({ useCdn: false })
    .fetch('*[_type == "product" && _id in $ids]{ _id, price }', { ids })
  const priceById = new Map(products.map(p => [p._id, p.price]))

  let subtotal = 0
  for (const line of lines) {
    const price = priceById.get(line.productId)
    if (typeof price !== 'number')                                   problems.push(`no price for ${line.productId}`)
    else if (!Number.isInteger(line.quantity) || line.quantity < 1)  problems.push(`bad quantity for ${line.productId}`)
    else subtotal += price * line.quantity
  }

  let discountValid  = false
  let percentage     = 0
  let freeDelivery   = false
  if (discountCode) {
    const check = await checkDiscountCode(discountCode, email, userId)
    if (check.valid) {
      discountValid = true
      if (check.discount.type === 'free_delivery') freeDelivery = true
      else percentage = check.discount.discount
    } else {
      discountProblem = `${discountCode}: ${check.message}`
    }
  }

  const discountAmount = getDiscountAmount(subtotal, percentage)
  const deliveryFee    = getDeliveryFee(!!userId, freeDelivery)
  return {
    subtotal,
    discountAmount,
    deliveryFee,
    total: subtotal - discountAmount + deliveryFee,
    discountValid,
    problems,
    discountProblem,
  }
}

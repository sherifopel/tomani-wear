// Pure price maths shared by checkout (browser) and /api/orders (server),
// so both sides compute the total the same way.

// Registered users get free delivery. Guests pay a flat fee.
export const GUEST_DELIVERY_FEE = 7_500

export function getDeliveryFee(isLoggedIn: boolean, freeDeliveryCode = false): number {
  return isLoggedIn || freeDeliveryCode ? 0 : GUEST_DELIVERY_FEE
}

export function getDiscountAmount(subtotal: number, percentage: number): number {
  return Math.round(subtotal * percentage / 100)
}

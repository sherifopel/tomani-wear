export type OrderStatus = 'processing' | 'dispatched' | 'delivered' | 'cancelled' | 'returned'

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    processing: 'Processing',
    dispatched: 'Dispatched',
    delivered:  'Delivered',
    cancelled:  'Cancelled',
    returned:   'Returned',
  }
  return map[status] ?? status
}

export function statusColour(status: string): string {
  switch (status) {
    case 'processing': return 'text-amber-600 bg-amber-50'
    case 'dispatched': return 'text-blue-600 bg-blue-50'
    case 'delivered':  return 'text-green-600 bg-green-50'
    case 'cancelled':  return 'text-red-500 bg-red-50'
    case 'returned':   return 'text-gray-500 bg-gray-100'
    default:           return 'text-gray-500 bg-gray-100'
  }
}

// paymentStatus: 'paid' | 'pending' | 'needs_review' (charged less than the server-computed total)
export function paymentLabel(paymentStatus: string): string {
  if (paymentStatus === 'paid')         return 'Paid'
  if (paymentStatus === 'needs_review') return 'Check payment'
  return 'Pending'
}

export function paymentColour(paymentStatus: string, solid = false): string {
  if (paymentStatus === 'paid')         return solid ? 'bg-emerald-600 text-white' : 'text-green-700 bg-green-100'
  if (paymentStatus === 'needs_review') return solid ? 'bg-red-600 text-white'     : 'text-red-700 bg-red-100'
  return solid ? 'bg-amber-600 text-white' : 'text-amber-700 bg-amber-100'
}

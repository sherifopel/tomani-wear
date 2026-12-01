import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { NextRequest, NextResponse } from 'next/server'

// One Redis client shared across all rate limiters in this process.
// Falls back gracefully when env vars are not set (local dev without Upstash).
function makeRedis() {
  const url   = process.env.UPSTASH_REDIS_REST_URL   ?? process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN
  if (!url || !token) return null
  return new Redis({ url, token })
}

const redis = makeRedis()

// Pre-built limiters for each use case.
// sliding window = fairest for APIs: the window moves with each request,
// not resetting on a fixed clock boundary.
export const limiters = redis
  ? {
      // 5 discount code attempts per IP per 60 seconds
      discount: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, '60s'),
        prefix:  'rl:discount',
      }),

      // 10 order submissions per IP per 60 seconds
      orders: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(10, '60s'),
        prefix:  'rl:orders',
      }),

      // 3 review submissions per IP per 10 minutes
      reviews: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(3, '10m'),
        prefix:  'rl:reviews',
      }),
    }
  : null

// Call this at the top of any route handler.
// Returns a 429 Response if the limit is exceeded, or null if the request is allowed
// (including when the limiter itself is down).
export async function checkRateLimit(
  req: NextRequest,
  limiter: Ratelimit,
): Promise<NextResponse | null> {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'anonymous'

  // Fail open: if Redis is unreachable, allow the request rather than break
  // checkout (an order failing after Paystack has charged is far worse).
  let result: Awaited<ReturnType<Ratelimit['limit']>>
  try {
    result = await limiter.limit(ip)
  } catch (err) {
    console.error('Rate limiter unavailable, allowing request:', err)
    return null
  }
  const { success, limit, reset } = result

  if (!success) {
    const retryAfterSeconds = Math.ceil((reset - Date.now()) / 1000)
    return NextResponse.json(
      { error: 'Too many attempts. Please wait a moment and try again.' },
      {
        status: 429,
        headers: {
          'Retry-After':          String(retryAfterSeconds),
          'X-RateLimit-Limit':    String(limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset':    String(reset),
        },
      },
    )
  }

  return null
}

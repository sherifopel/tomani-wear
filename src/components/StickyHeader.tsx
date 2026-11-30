'use client'

/**
 * Fixed header: announcement bar + main row, always fully visible.
 * Only scroll behaviour: transparent over a hero (`[data-hero-sentinel]`)
 * while scrollY < 10, white otherwise.
 * Publishes its height as `--header-height` for layout offsets.
 */

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

export default function StickyHeader({
  announcementBar,
  mainRow,
  children,
}: {
  announcementBar?: React.ReactNode
  mainRow: React.ReactNode
  children?: React.ReactNode
}) {
  const [transparent, setTransparent] = useState(false)
  const pathname = usePathname()

  // Re-check on every route change: only pages with a hero sentinel go transparent
  useEffect(() => {
    function update() {
      const hasSentinel = !!document.querySelector('[data-hero-sentinel]')
      setTransparent(hasSentinel && window.scrollY < 10)
    }
    const raf = requestAnimationFrame(update)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', update)
    }
  }, [pathname])

  // Rendered as a <style> rule, not set on <html>.style: React 19 strips
  // attributes it didn't render from the <html> singleton during hydration.
  const headerRef = useRef<HTMLElement>(null)
  const [headerHeight, setHeaderHeight] = useState<number | null>(null)
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setHeaderHeight(el.offsetHeight))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <header
      ref={headerRef}
      data-testid="nav-header"
      data-transparent={transparent}
      className={`fixed top-0 left-0 right-0 z-[101] group transition-colors duration-300 ${transparent ? 'bg-transparent' : 'bg-white'}`}
    >
      {headerHeight !== null && (
        <style>{`:root{--header-height:${headerHeight}px}`}</style>
      )}
      {announcementBar}
      {mainRow}
      {children}
    </header>
  )
}

import { useState, useEffect, useRef } from 'react'

export function useIntersection(options = {}) {
  const { threshold = 0, rootMargin = '0px', root = null } = options
  const ref = useRef(null)
  const [isIntersecting, setIsIntersecting] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      { threshold, rootMargin, root }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, rootMargin, root])

  return { ref, isIntersecting }
}

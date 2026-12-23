// Grab breakpoints from Tailwind CSS app.css
const getBreakpoint = (breakpoint: string): number => {
  if (!import.meta.client) {
    return 0
  }

  const value = getComputedStyle(document.documentElement).getPropertyValue(`--breakpoint-${breakpoint}`)

  return value ? Number.parseInt(value, 10) : 0
}

// Generate media query string
export const getMediaQuery = (breakpoint: string): string => {
  const isMax = breakpoint.startsWith('max-')
  const cleanBreakpoint = isMax ? breakpoint.slice(4) : breakpoint
  const value = getBreakpoint(cleanBreakpoint)

  return isMax ? `(max-width: ${value - 1}px)` : `(min-width: ${value}px)`
}

// Image `sizes` for media spanning `span` of the 12 grid columns from md up, capped at the 1800px max width.
// Below md it takes `mobileWidth` (full width unless the layout splits it).
export const columnSizes = (span: number, mobileWidth = '100vw'): string => {
  const fraction = span / 12

  return `xs:${mobileWidth} sm:${mobileWidth} md:${fraction * 100}vw 3xl:${fraction * 1800}px`
}

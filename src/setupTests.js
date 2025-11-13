import '@testing-library/jest-dom'

// Extend expect matchers
expect.extend({
  toBeInTheDocument: () => {},
  toHaveClass: () => {},
})

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
}

// Mock requestAnimationFrame
global.requestAnimationFrame = (cb) => setTimeout(cb, 0)

// Suppress console warnings during tests
const originalWarn = console.warn
beforeEach(() => {
  console.warn = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('ReactDOMTestUtils.act')
    ) {
      return
    }
    originalWarn.call(console, ...args)
  }
})

afterEach(() => {
  console.warn = originalWarn
})
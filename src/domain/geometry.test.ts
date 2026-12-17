import { describe, expect, it } from 'vitest'
import { distanceMeters } from './geometry'

describe('distanceMeters', () => {
  it('returns zero for the same coordinate', () => {
    expect(distanceMeters({ latitude: -27, longitude: -49 }, { latitude: -27, longitude: -49 })).toBe(0)
  })

  it('calculates an approximate geodesic distance', () => {
    const distance = distanceMeters(
      { latitude: -27.59487, longitude: -48.54822 },
      { latitude: -27.59577, longitude: -48.54822 },
    )
    expect(distance).toBeGreaterThan(99)
    expect(distance).toBeLessThan(102)
  })
})

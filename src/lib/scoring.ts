import type { KebabPlace } from '../types';

export function totalScore(place: Pick<KebabPlace, 'score'>): number {
  const { meat, sauce, size, priceQuality } = place.score;
  return Number(((meat * 0.35) + (sauce * 0.25) + (size * 0.2) + (priceQuality * 0.2)).toFixed(1));
}

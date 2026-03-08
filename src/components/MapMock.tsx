import type { KebabPlace } from '../types';
import { totalScore } from '../lib/scoring';

type Props = { places: KebabPlace[] };

export function MapMock({ places }: Props) {
  return (
    <section className="card">
      <div className="section-heading">
        <h2>Карта MVP</h2>
        <span className="muted">Здесь легко заменить mock на OpenStreetMap/Leaflet</span>
      </div>
      <div className="map-mock">
        {places.slice(0, 6).map((place) => (
          <div key={place.id} className="map-item">
            <strong>{place.name}</strong>
            <span>{place.city} · {place.district}</span>
            <span>Рейтинг {totalScore(place)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

import { useMemo, useState } from 'react';
import { Header } from './components/Header';
import { FiltersPanel } from './components/FiltersPanel';
import { KebabCard } from './components/KebabCard';
import { MapMock } from './components/MapMock';
import { Roadmap } from './components/Roadmap';
import { kebabs } from './data/kebabs';
import { useLocalStorage } from './hooks/useLocalStorage';
import { totalScore } from './lib/scoring';
import type { Filters, KebabPlace } from './types';

const initialFilters: Filters = {
  city: 'all',
  search: '',
  maxPrice: 30,
  openNowOnly: false,
  open24hOnly: false,
  veganOnly: false,
  deliveryOnly: false,
  homemadeMeatOnly: false,
  sortBy: 'rating'
};

function filterPlaces(places: KebabPlace[], filters: Filters) {
  const search = filters.search.trim().toLowerCase();

  const filtered = places.filter((place) => {
    const haystack = [place.name, place.city, place.district, place.address, ...place.tags].join(' ').toLowerCase();

    if (filters.city !== 'all' && place.city !== filters.city) return false;
    if (search && !haystack.includes(search)) return false;
    if (place.priceFrom > filters.maxPrice) return false;
    if (filters.openNowOnly && !place.openNow) return false;
    if (filters.open24hOnly && !place.open24h) return false;
    if (filters.veganOnly && !place.vegan) return false;
    if (filters.deliveryOnly && !place.delivery) return false;
    if (filters.homemadeMeatOnly && !place.homemadeMeat) return false;

    return true;
  });

  return filtered.sort((a, b) => {
    switch (filters.sortBy) {
      case 'priceAsc':
        return a.priceFrom - b.priceFrom;
      case 'priceDesc':
        return b.priceFrom - a.priceFrom;
      case 'reviews':
        return b.reviews - a.reviews;
      case 'rating':
      default:
        return totalScore(b) - totalScore(a);
    }
  });
}

export default function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [favorites, setFavorites] = useLocalStorage<string[]>('kebab-radar:favorites', []);

  const cities = useMemo(() => Array.from(new Set(kebabs.map((k) => k.city))).sort(), []);
  const filtered = useMemo(() => filterPlaces(kebabs, filters), [filters]);

  const toggleFavorite = (id: string) => {
    setFavorites((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  };

  return (
    <div className="app-shell">
      <Header />

      <div className="summary-grid">
        <section className="card">
          <h2>Что я выбрал как формат</h2>
          <p>
            Лучший первый вариант — <strong>PWA</strong>: одно приложение, которое открывается в браузере,
            адаптируется под телефон и может устанавливаться как приложение.
          </p>
        </section>
        <section className="card">
          <h2>Почему не нативка сразу</h2>
          <p>
            Так дешевле проверить идею, быстрее собрать пользователей и не поддерживать две отдельные кодовые базы на старте.
          </p>
        </section>
      </div>

      <FiltersPanel filters={filters} cities={cities} onChange={setFilters} />

      <MapMock places={filtered} />

      <section className="results-header">
        <div>
          <h2>Найдено: {filtered.length}</h2>
          <p className="muted">Избранное: {favorites.length}</p>
        </div>
      </section>

      <section className="cards-grid">
        {filtered.map((place) => (
          <KebabCard
            key={place.id}
            place={place}
            isFavorite={favorites.includes(place.id)}
            onToggleFavorite={toggleFavorite}
          />
        ))}
      </section>

      <Roadmap />
    </div>
  );
}

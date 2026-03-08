import type { Filters } from '../types';

type Props = {
  filters: Filters;
  cities: string[];
  onChange: (next: Filters) => void;
};

export function FiltersPanel({ filters, cities, onChange }: Props) {
  const patch = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section className="card">
      <div className="filters-grid">
        <label>
          <span>Поиск</span>
          <input
            value={filters.search}
            onChange={(e) => patch('search', e.target.value)}
            placeholder="Название, район, тег..."
          />
        </label>

        <label>
          <span>Город</span>
          <select value={filters.city} onChange={(e) => patch('city', e.target.value)}>
            <option value="all">Все города</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </label>

        <label>
          <span>Макс. цена от</span>
          <input
            type="range"
            min="15"
            max="40"
            value={filters.maxPrice}
            onChange={(e) => patch('maxPrice', Number(e.target.value))}
          />
          <small>до {filters.maxPrice} PLN</small>
        </label>

        <label>
          <span>Сортировка</span>
          <select value={filters.sortBy} onChange={(e) => patch('sortBy', e.target.value as Filters['sortBy'])}>
            <option value="rating">По рейтингу</option>
            <option value="reviews">По отзывам</option>
            <option value="priceAsc">Дешевле сначала</option>
            <option value="priceDesc">Дороже сначала</option>
          </select>
        </label>
      </div>

      <div className="chips-row">
        <button className={filters.openNowOnly ? 'chip active' : 'chip'} onClick={() => patch('openNowOnly', !filters.openNowOnly)}>Открыто сейчас</button>
        <button className={filters.open24hOnly ? 'chip active' : 'chip'} onClick={() => patch('open24hOnly', !filters.open24hOnly)}>24/7</button>
        <button className={filters.veganOnly ? 'chip active' : 'chip'} onClick={() => patch('veganOnly', !filters.veganOnly)}>Есть vegan</button>
        <button className={filters.deliveryOnly ? 'chip active' : 'chip'} onClick={() => patch('deliveryOnly', !filters.deliveryOnly)}>Есть доставка</button>
        <button className={filters.homemadeMeatOnly ? 'chip active' : 'chip'} onClick={() => patch('homemadeMeatOnly', !filters.homemadeMeatOnly)}>Собственное мясо</button>
      </div>
    </section>
  );
}

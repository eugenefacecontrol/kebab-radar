import type { KebabPlace } from '../types';
import { totalScore } from '../lib/scoring';

type Props = {
  place: KebabPlace;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
};

export function KebabCard({ place, isFavorite, onToggleFavorite }: Props) {
  const score = totalScore(place);

  return (
    <article className="card kebab-card">
      <div className="kebab-topline">
        <div className="emoji">{place.image}</div>
        <div>
          <h3>{place.name}</h3>
          <p className="muted">{place.city}, {place.district} · {place.address}</p>
        </div>
        <button className={isFavorite ? 'fav active' : 'fav'} onClick={() => onToggleFavorite(place.id)}>
          {isFavorite ? '★' : '☆'}
        </button>
      </div>

      <div className="score-line">
        <span className="badge strong">{score}/10</span>
        <span className={place.openNow ? 'badge ok' : 'badge'}>{place.openNow ? 'Открыто' : 'Закрыто'}</span>
        {place.open24h && <span className="badge">24/7</span>}
        {place.vegan && <span className="badge">Vegan</span>}
        {place.homemadeMeat && <span className="badge">Собственное мясо</span>}
      </div>

      <p>{place.description}</p>

      <div className="metrics">
        <div><span>Мясо</span><strong>{place.score.meat}</strong></div>
        <div><span>Соус</span><strong>{place.score.sauce}</strong></div>
        <div><span>Размер</span><strong>{place.score.size}</strong></div>
        <div><span>Цена/качество</span><strong>{place.score.priceQuality}</strong></div>
      </div>

      <div className="bottom-row">
        <div className="tags">
          {place.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
        </div>
        <strong>от {place.priceFrom} PLN</strong>
      </div>
      <small className="muted">Отзывы: {place.reviews}</small>
    </article>
  );
}

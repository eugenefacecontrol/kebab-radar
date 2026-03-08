export function Header() {
  return (
    <header className="hero card">
      <div>
        <p className="eyebrow">MVP / web + mobile</p>
        <h1>Kebab Radar</h1>
        <p className="subtitle">
          Каталог, рейтинг и быстрый поиск кебабов по городам Польши. Основа под PWA,
          а позже — под iOS/Android через Capacitor.
        </p>
      </div>
      <div className="hero-stats">
        <div>
          <strong>1 кодовая база</strong>
          <span>браузер + телефон</span>
        </div>
        <div>
          <strong>MVP-first</strong>
          <span>без лишней сложности</span>
        </div>
      </div>
    </header>
  );
}

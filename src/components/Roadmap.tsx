export function Roadmap() {
  const phases = [
    {
      title: 'Фаза 1 — MVP',
      items: ['каталог кебабов', 'поиск и фильтры', 'рейтинг', 'избранное', 'PWA-оболочка']
    },
    {
      title: 'Фаза 2 — Data layer',
      items: ['Supabase', 'авторизация', 'фото', 'модерация карточек', 'городские подборки']
    },
    {
      title: 'Фаза 3 — Mobile wrap',
      items: ['Capacitor', 'push-уведомления', 'геолокация', 'камера', 'Store release']
    }
  ];

  return (
    <section className="card">
      <div className="section-heading">
        <h2>План развития</h2>
        <span className="muted">Сначала подтверждаем спрос, потом усложняем</span>
      </div>
      <div className="roadmap">
        {phases.map((phase) => (
          <div key={phase.title} className="roadmap-col">
            <h3>{phase.title}</h3>
            <ul>
              {phase.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

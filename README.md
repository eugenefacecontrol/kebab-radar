# Kebab Radar v2

## Что это
Web/PWA MVP для каталога кебабов по Польше.

## Что уже умеет
- браузер + телефон
- PWA manifest
- каталог и фильтры
- карта на Leaflet / OpenStreetMap
- избранное
- пользовательское добавление
- очередь модерации
- экспорт/импорт JSON

## Как запустить локально
Открой `index.html` через любой статический сервер.

Самый простой вариант через Python:

```bash
cd kebab-radar-v2
python3 -m http.server 8080
```

Потом открой:
`http://localhost:8080`

## Почему не просто открыть файл двойным кликом
Service Worker и installable PWA обычно требуют HTTP/HTTPS.

## План v3
1. Supabase auth
2. Таблицы `places`, `reviews`, `favorites`, `submission_queue`
3. Загрузка фото
4. Рейтинг по компонентам: мясо, соус, размер, цена/качество
5. Модерация через admin role
6. Capacitor build для iOS/Android

## Черновая схема таблиц
Смотри файл `supabase-schema.sql`.

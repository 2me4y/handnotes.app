# handnotes.app 📓✍️

**[handnotes.app](https://handnotes.app)** — бесплатный онлайн-генератор фотореалистичных рукописных конспектов на тетрадных листах. Всё считается в браузере: текст никуда не отправляется.

## Возможности

- **Тетради** — встроенные пресеты (клетка, линейка, косая, крафт, разворот) или своё фото листа с коррекцией яркости, контраста, поворота и масштаба.
- **Почерк** — 9 рукописных шрифтов с кириллицей или свой `.ttf/.otf/.woff`; наклон, нажим, толщина ручки, цвет чернил, эффект «живого почерка».
- **Перспектива** — трапеция, поворот, скос строк, «бугорок» страницы и калибровка строк по сетке точек для фото, снятых под углом.
- **Несколько блоков текста** на листе, перетаскивание мышью, поля и красная строка.
- **Пресеты** — готовые шаблоны и свои, с экспортом/импортом в файл.
- **Экспорт** — многостраничный PDF, PNG (1400×1980), JPG и печать.
- Светлая/тёмная тема, RU/EN, мобильная версия.

## Разработка

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint     # oxlint
npm run build    # сборка в ./dist
```

## Деплой (Cloudflare Pages)

Сайт собирается Cloudflare Pages из ветки `main` (build command `npm run build`, output `dist`).
Ручной деплой: `npm run build && npx wrangler pages deploy`.

- `functions/api/export/[type].js` — Pages Function, счётчик скачиваний (`pdf`, `png`, `jpg`, `print`, `download_page_open`).
- Статистика: **Workers & Pages → handnotes-app → Metrics / Functions**.

## Реклама

Рекламные блоки не отображаются, пока не заданы ID. Скопируйте `.env.example` в `.env.production` (или задайте переменные в настройках сборки Cloudflare) и заполните нужные слоты — Google AdSense и/или РСЯ. Пустой слот просто не рендерится.

## Структура

```
src/
  App.jsx                 состояние приложения, экспорт
  components/
    Header.jsx            шапка
    Sidebar.jsx           панель настроек (вкладки)
    sidebar/*Tab.jsx      содержимое вкладок
    NotebookCanvas.jsx    холст, перетаскивание, зум
    DownloadPage.jsx      страница скачивания
    AdBanner.jsx          рекламный блок (AdSense / РСЯ)
  utils/
    textEngine.js         раскладка и отрисовка текста
    paperEngine.js        фоны тетрадей
    meshEngine.js         деформация строк (калибровка)
    presetManager.js      пресеты
    storage.js            безопасная обёртка над localStorage
    ads.js                конфигурация рекламы
functions/api/export/     Pages Function (счётчик скачиваний)
```

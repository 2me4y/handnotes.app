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

## Страницы под поисковые запросы

Кроме `/` и `/en/` у сайта есть посадочные страницы: `/propisi/`, `/tetrad-v-kletku/`, `/tetrad-v-linejku/`, `/laboratornaya-rabota/`, `/konspekt-lekcij/`, `/rukopisnye-shrifty/`, `/en/lined-paper/`. Каждая открывает редактор с подходящим шаблоном тетради и показывает свой текст, FAQ и ссылки на другие страницы.

- Тексты, мета-теги и шаблоны редактора задаются в `src/content/landings.js`.
- `npm run pages` (`scripts/build-pages.mjs`) генерирует из них статический HTML каждой страницы, обновляет текст на `/` и `/en/` и `public/sitemap.xml`. Скрипт запускается автоматически перед `npm run dev` и `npm run build`.
- Файлы `*/index.html` посадочных страниц сгенерированы, руками их не правят.
- Новая страница: добавьте объект в `LANDINGS`, при необходимости обновите `CONTENT_UPDATED` и запустите `npm run pages`.

## Разработка

```bash
npm install
npm run dev      # http://localhost:5173 (сначала генерирует страницы)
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

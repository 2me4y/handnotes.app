import React, { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { SnowToggle } from './Header';
import { PACK_PAGES, PRICE_PACK_LABEL, PRICE_SUB_LABEL, TRIAL_PAGES } from '../premium/config';

/**
 * First screen for new visitors on "/" and "/en/" ("Night lamp" design): a notebook page in 3D
 * that writes itself line by line, the steps, features, real examples and prices.
 * All example images are rendered by the editor itself (public/examples/).
 */

// Text lines of public/examples/ink-<lang>.webp (700×990): [top, bottom] in px, revealed one by one
const INK = {
  ru: [[79, 108], [149, 180], [185, 214], [219, 252], [254, 285], [289, 317], [359, 392], [393, 427], [429, 459], [464, 493], [533, 567], [569, 597], [638, 672], [674, 703], [745, 777], [780, 811], [820, 847]],
  en: [[79, 110], [149, 180], [185, 215], [219, 251], [256, 285], [289, 317], [359, 387], [393, 425], [429, 458], [498, 529], [534, 563], [603, 635], [639, 668], [709, 740], [745, 776]],
};
const PAGE_H = 990;
const LINE_STEP = 0.55; // seconds between lines

const TEXT = {
  ru: {
    nav: [['#how', 'Как это работает'], ['#examples', 'Примеры'], ['#prices', 'Цены']],
    title: ['Конспект к утру.', 'Написан от руки.'],
    lead: 'Вставьте текст — получите страницы тетради, исписанные живым почерком. С наклоном, нажимом и неровными строками.',
    start: 'Открыть редактор',
    startHero: 'Написать первую страницу',
    examplesBtn: 'Примеры',
    free: `Первые ${TRIAL_PAGES} страницы — без водяного знака. Без регистрации и карты.`,
    chips: ['Caveat · синяя паста', 'Наклон 5°', 'Клетка 5 мм'],
    steps: [
      ['Вставьте текст', 'Лекция, реферат, письмо — любой объём, на русском или английском.'],
      ['Настройте лист', 'Клетка или линейка, почерк, цвет пасты, наклон строк — или фото своей тетради.'],
      ['Скачайте', 'PDF со всеми страницами, PNG или JPG — или сразу на печать.'],
    ],
    featuresTitle: 'Каждую мелочь листа можно подкрутить',
    features: [
      ['Фото своей тетради', 'Снимите пустой лист — текст ляжет на настоящую бумагу, со светом и тенью.'],
      ['Геометрия листа', 'Наклон букв и строк, трапеция, бугорок у корешка — как на фото под углом.'],
      ['9 почерков и свой', 'От беглого до печатного. Можно загрузить шрифт, сделанный из своего почерка.'],
      ['Живая ручка', 'Цвет и нажим пасты, лёгкое дрожание — ни одна строка не повторяет другую.'],
      ['Клетка, линейка, прописи', '15 шаблонов, разворот на два листа, поля и красная строка.'],
      ['Без ИИ, без сервера', 'Ничего не сочиняем. Текст рисуется прямо в браузере и никуда не уходит.'],
    ],
    examplesTitle: 'Не отличить от тетради',
    examplesLead: 'Страницы, сделанные в редакторе за минуту. Нажмите, чтобы открыть крупно.',
    examples: [
      ['lecture', 'Лекция по физике', 'Клетка, Caveat'],
      ['photo', 'На фото своей тетради', 'Фото листа, Bad Script'],
      ['copybook', 'Прописи', 'Линейка, Marck Script'],
    ],
    exampleAlt: (t) => `Пример: ${t}, сделано в handnotes.app`,
    pricesTitle: 'Платите, только если понравилось',
    prices: [
      ['Старт', '$0', `Весь редактор и ${TRIAL_PAGES} страницы без водяного знака`],
      [`Пакет ${PACK_PAGES} страниц`, PRICE_PACK_LABEL, 'Разовая оплата, страницы не сгорают'],
      ['Безлимит', PRICE_SUB_LABEL, 'В месяц. Сколько угодно страниц, отмена в любой момент'],
    ],
    pricesNote: 'На сайте превью всегда с водяным знаком — в скачанных файлах его нет. Из России можно оплатить через Boosty.',
    finalTitle: `${TRIAL_PAGES} страницы — бесплатно`,
    finalText: 'Попробуйте на своём тексте: без регистрации, без карты, без ИИ.',
    themeLight: 'Светлая тема',
    themeDark: 'Тёмная тема',
  },
  en: {
    nav: [['#how', 'How it works'], ['#examples', 'Examples'], ['#prices', 'Pricing']],
    title: ['Notes by morning.', 'Written by hand.'],
    lead: 'Paste your text and get notebook pages filled with natural handwriting — with slant, pen pressure and uneven lines.',
    start: 'Open the editor',
    startHero: 'Write your first page',
    examplesBtn: 'Examples',
    free: `Your first ${TRIAL_PAGES} pages come without the watermark. No sign-up, no card.`,
    chips: ['Caveat · blue ballpoint', 'Slant 5°', '5 mm grid'],
    steps: [
      ['Paste your text', 'Lecture notes, an essay, a letter — any length, in English or Russian.'],
      ['Set up the page', 'Grid or lined paper, handwriting, ink colour, line slant — or a photo of your own notebook.'],
      ['Download', 'A PDF with every page, PNG or JPG — or print straight away.'],
    ],
    featuresTitle: 'Every detail of the page is adjustable',
    features: [
      ['Your own notebook photo', 'Shoot a blank page and the text goes onto real paper, with its light and shadows.'],
      ['Page geometry', 'Letter and line slant, perspective, the curve near the spine — like a photo taken at an angle.'],
      ['9 fonts or your own', 'From quick cursive to neat print. Upload a font made from your own handwriting.'],
      ['A living pen', 'Ink colour and pressure, a slight tremor — no two lines look the same.'],
      ['Grid, lined, cursive', '15 templates, two-page spreads, margins and indents.'],
      ['No AI, no server', 'Nothing is generated. Your text is drawn in your browser and never leaves it.'],
    ],
    examplesTitle: 'Hard to tell from the real thing',
    examplesLead: 'Pages made in the editor in a minute. Click to open full size.',
    examples: [
      ['lecture', 'Physics lecture', 'Grid paper, Caveat'],
      ['photo', 'On a photo of a notebook', 'Page photo, Bad Script'],
      ['copybook', 'Cursive practice', 'Lined paper, Marck Script'],
    ],
    exampleAlt: (t) => `Example: ${t}, made with handnotes.app`,
    pricesTitle: 'Pay only if you like it',
    prices: [
      ['Start', '$0', `The full editor and ${TRIAL_PAGES} pages without the watermark`],
      [`${PACK_PAGES}-page pack`, PRICE_PACK_LABEL, 'One-time payment, pages never expire'],
      ['Unlimited', PRICE_SUB_LABEL, 'Per month. Any number of pages, cancel any time'],
    ],
    pricesNote: 'The on-screen preview always shows a watermark; downloaded files do not.',
    finalTitle: `${TRIAL_PAGES} pages free`,
    finalText: 'Try it on your own text: no sign-up, no card, no AI.',
    themeLight: 'Light theme',
    themeDark: 'Dark theme',
  },
};

const exampleSrc = (id, lang) => `/examples/${id}${lang === 'en' ? '-en' : ''}.webp`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A notebook page in 3D: ink appears line by line, the page follows the pointer a little. */
function HeroSheet({ lang, chips }) {
  const bands = INK[lang] || INK.ru;
  const [run, setRun] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const reduced = useRef(prefersReducedMotion());

  // Write the page again after a pause
  useEffect(() => {
    if (reduced.current) return;
    const total = bands.length * LINE_STEP * 1000 + 5000;
    const id = setInterval(() => setRun((r) => r + 1), total);
    return () => clearInterval(id);
  }, [bands.length]);

  // Phones have no hover: the page tilts while the visitor scrolls past it
  const stageRef = useRef(null);
  useEffect(() => {
    if (reduced.current) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = stageRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        // -0.5 when the stage enters at the bottom, +0.5 when it leaves at the top
        const p = Math.max(-0.5, Math.min(0.5, 0.5 - (r.top + r.height / 2) / vh));
        setTilt((t) => ({ x: t.pointer ? t.x : p * 0.6, y: p * 1.4, pointer: t.pointer }));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const onMove = (e) => {
    if (reduced.current || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5, pointer: true });
  };

  const sheetStyle = {
    transform: `rotateX(${46 - tilt.y * 8}deg) rotateZ(${-12 + tilt.x * 6}deg) rotateY(${tilt.x * 6}deg)`,
  };

  return (
    <div className="hero-stage" onPointerMove={onMove} onPointerLeave={() => setTilt((t) => ({ ...t, x: 0, pointer: false }))} ref={stageRef} aria-hidden="true">
      <div className="hero-lamp" />
      <div className="hero-float">
      <div className="hero-sheet" style={sheetStyle}>
        <img src="/examples/blank.webp" alt="" className="hero-paper" width="700" height="990" />
        <div className="hero-ink" key={run}>
          {bands.map(([top, bottom], i) => (
            <div
              key={top}
              className={reduced.current ? 'hero-line is-static' : 'hero-line'}
              style={{
                top: `${(top / PAGE_H) * 100}%`,
                height: `${((bottom - top) / PAGE_H) * 100}%`,
                animationDelay: `${0.6 + i * LINE_STEP}s`,
              }}
            >
              <img
                src={`/examples/ink-${lang === 'en' ? 'en' : 'ru'}.webp`}
                alt=""
                style={{ top: `${(-top / (bottom - top)) * 100}%` }}
              />
            </div>
          ))}
        </div>
        <div className="hero-sheen" />
      </div>
      </div>
      <div className="hero-chip hero-chip-1">{chips[0]}</div>
      <div className="hero-chip hero-chip-2">{chips[1]}</div>
      <div className="hero-chip hero-chip-3">{chips[2]}</div>
    </div>
  );
}

export default function Landing({ lang = 'ru', onStart, onToggleLang, theme, setTheme }) {
  const t = TEXT[lang] || TEXT.ru;

  return (
    <div className="landing">
      <header className="landing-bar">
        <a className="landing-brand" href={lang === 'en' ? '/en/' : '/'}>
          handnotes<span>.</span>
        </a>
        <nav className="landing-nav" aria-label={lang === 'en' ? 'Sections' : 'Разделы'}>
          {t.nav.map(([href, label]) => (
            <a key={href} href={href}>{label}</a>
          ))}
        </nav>
        <div className="landing-bar-right">
          <button className="header-action-btn header-lang-btn" onClick={onToggleLang} aria-label="RU / EN">
            <span className="lang-code">{lang === 'en' ? 'EN' : 'RU'}</span>
          </button>
          <SnowToggle lang={lang} />
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? t.themeLight : t.themeDark}
            title={theme === 'dark' ? t.themeLight : t.themeDark}
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button className="landing-btn landing-btn-sm" onClick={onStart}>
            <span className="cta-long">{t.start}</span>
            <span className="cta-short">{lang === 'en' ? 'Editor' : 'Редактор'}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <h1>
            <span>{t.title[0]}</span> <span>{t.title[1]}</span>
          </h1>
          <p className="landing-lead">{t.lead}</p>
          <div className="landing-actions">
            <button className="landing-btn" onClick={onStart}>
              {t.startHero}
            </button>
            <a className="landing-btn landing-btn-ghost" href="#examples">
              {t.examplesBtn}
            </a>
          </div>
          <p className="landing-free">{t.free}</p>
          <HeroSheet lang={lang} chips={t.chips} />
        </section>

        <section id="how" className="landing-wrap landing-steps">
          {t.steps.map(([title, desc], i) => (
            <div key={title} className="landing-step">
              <span className="landing-step-num">0{i + 1}</span>
              <h2>{title}</h2>
              <p>{desc}</p>
            </div>
          ))}
        </section>

        <section className="landing-wrap landing-section" aria-labelledby="landing-features">
          <h2 id="landing-features" className="landing-h2">{t.featuresTitle}</h2>
          <dl className="landing-features">
            {t.features.map(([title, desc]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="examples" className="landing-band" aria-labelledby="landing-examples">
          <div className="landing-wrap">
            <h2 id="landing-examples" className="landing-h2">{t.examplesTitle}</h2>
            <p className="landing-sub">{t.examplesLead}</p>
            <div className="landing-examples">
              {t.examples.map(([id, title, desc]) => (
                <figure key={id}>
                  <a href={exampleSrc(id, lang)} target="_blank" rel="noopener">
                    <img src={exampleSrc(id, lang)} alt={t.exampleAlt(title)} width="700" height="990" loading="lazy" />
                  </a>
                  <figcaption>
                    <strong>{title}</strong>
                    <span>{desc}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section id="prices" className="landing-wrap landing-section" aria-labelledby="landing-prices">
          <h2 id="landing-prices" className="landing-h2">{t.pricesTitle}</h2>
          <div className="landing-prices">
            {t.prices.map(([name, price, desc], i) => (
              <div key={name} className={i === 2 ? 'landing-price is-top' : 'landing-price'}>
                <span className="landing-price-name">{name}</span>
                <span className="landing-price-value">{price}</span>
                <span className="landing-price-desc">{desc}</span>
              </div>
            ))}
          </div>
          <p className="landing-note">{t.pricesNote}</p>
        </section>

        <section className="landing-wrap landing-final">
          <div>
            <h2 className="landing-h2">{t.finalTitle}</h2>
            <p>{t.finalText}</p>
          </div>
          <button className="landing-btn" onClick={onStart}>
            {t.start}
          </button>
        </section>
      </main>
    </div>
  );
}

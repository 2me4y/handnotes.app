import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { BrandMark, SnowToggle } from './Header';
import { PACK_PAGES, PRICE_PACK_LABEL, PRICE_SUB_LABEL, TRIAL_PAGES } from '../premium/config';

/**
 * First screen for new visitors on "/" and "/en/": what the tool does, three real
 * examples rendered by the editor itself, and the prices. "Start" opens the editor.
 */
const TEXT = {
  ru: {
    title: 'Печатный текст — в рукописный конспект',
    lead: 'Вставьте текст, выберите тетрадь и почерк — и скачайте страницы, которые выглядят как написанные от руки.',
    start: 'Открыть редактор',
    free: `Первые ${TRIAL_PAGES} страницы — без водяного знака, бесплатно. Без регистрации и карты.`,
    featuresTitle: 'Что можно настроить',
    features: [
      ['9 почерков и свой шрифт', 'Беглый, каллиграфический, печатный. Можно загрузить шрифт своего почерка.'],
      ['Фото своей тетради', 'Сфотографируйте пустой лист — текст ляжет поверх настоящей бумаги.'],
      ['Наклон и форма листа', 'Наклон букв и строк, трапеция и изгиб листа — как на снимке под углом.'],
      ['Клетка, линейка, прописи', 'Шаблоны тетрадей, разворот на два листа, поля и красная строка.'],
      ['Ручка и «живой» почерк', 'Цвет и насыщенность пасты, неровные строки и нажим.'],
      ['PDF, PNG, JPG и печать', 'Все страницы одним PDF или отдельные картинки в высоком качестве.'],
    ],
    examplesTitle: 'Примеры',
    examples: [
      ['lecture', 'Лекция по физике', 'Клетка, Caveat, синяя паста'],
      ['copybook', 'Прописи', 'Линейка, Marck Script, фиолетовые чернила'],
      ['photo', 'На фото своей тетради', 'Фото листа, Bad Script, наклон строк'],
    ],
    exampleAlt: (t) => `Пример: ${t}, сделано в handnotes.app`,
    pricesTitle: 'Цены',
    prices: [
      ['Бесплатно', '$0', `Редактор целиком и первые ${TRIAL_PAGES} страницы без водяного знака`],
      [`Пакет ${PACK_PAGES} страниц`, PRICE_PACK_LABEL, 'Разовая оплата, страницы не сгорают'],
      ['Подписка', `${PRICE_SUB_LABEL} / мес`, 'Без ограничений, отмена в любой момент'],
    ],
    pricesNote: 'На сайте водяной знак виден всегда — в скачанных файлах его нет. Из России можно оплатить через Boosty.',
    privacy: 'Без ИИ: сервис ничего не сочиняет, а только оформляет ваш текст. Текст остаётся в браузере.',
    themeLight: 'Светлая тема',
    themeDark: 'Тёмная тема',
  },
  en: {
    title: 'Typed text into handwritten notes',
    lead: 'Paste your text, pick the paper and a handwriting font, and download pages that look written by hand.',
    start: 'Open the editor',
    free: `Your first ${TRIAL_PAGES} pages are free, without the watermark. No sign-up, no card.`,
    featuresTitle: 'What you can adjust',
    features: [
      ['9 fonts or your own', 'Cursive, calligraphic or print. Upload a font made from your own handwriting.'],
      ['Your own notebook photo', 'Take a photo of a blank page and the text goes on top of real paper.'],
      ['Slant and page shape', 'Letter and line slant, perspective and page curve, like a photo taken at an angle.'],
      ['Grid, lined, copybook', 'Notebook templates, two-page spreads, margins and indents.'],
      ['Pen and natural look', 'Ink colour and strength, uneven lines and pen pressure.'],
      ['PDF, PNG, JPG, print', 'All pages in one PDF or single high-resolution images.'],
    ],
    examplesTitle: 'Examples',
    examples: [
      ['lecture', 'Physics lecture', 'Grid paper, Caveat, blue ballpoint'],
      ['copybook', 'Copybook', 'Lined paper, Marck Script, purple ink'],
      ['photo', 'On a photo of a notebook', 'Page photo, Bad Script, sloped lines'],
    ],
    exampleAlt: (t) => `Example: ${t}, made with handnotes.app`,
    pricesTitle: 'Pricing',
    prices: [
      ['Free', '$0', `The full editor and your first ${TRIAL_PAGES} pages without the watermark`],
      [`${PACK_PAGES}-page pack`, PRICE_PACK_LABEL, 'One-time payment, pages never expire'],
      ['Monthly plan', `${PRICE_SUB_LABEL} / mo`, 'Unlimited, cancel any time'],
    ],
    pricesNote: 'The on-screen preview always shows a watermark; downloaded files do not.',
    privacy: 'No AI: nothing is generated, your own text is set in handwriting. Your text stays in your browser.',
    themeLight: 'Light theme',
    themeDark: 'Dark theme',
  },
};

export default function Landing({ lang = 'ru', onStart, onToggleLang, theme, setTheme }) {
  const t = TEXT[lang] || TEXT.ru;

  return (
    <div className="landing">
      <header className="landing-bar">
        <a className="brand" href={lang === 'en' ? '/en/' : '/'}>
          <BrandMark />
          <span className="brand-title">
            handnotes<span className="brand-domain">.app</span>
          </span>
        </a>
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
          <button className="cta-btn landing-bar-cta" onClick={onStart}>
            {t.start}
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-text">
            <h1>{t.title}</h1>
            <p className="landing-lead">{t.lead}</p>
            <button className="cta-btn landing-start" onClick={onStart}>
              {t.start}
            </button>
            <p className="landing-free">{t.free}</p>
          </div>
          <div className="landing-hero-pages" aria-hidden="true">
            <img src="/examples/photo.webp" alt="" className="landing-page landing-page-back" width="700" height="990" />
            <img src="/examples/lecture.webp" alt="" className="landing-page landing-page-front" width="700" height="990" />
          </div>
        </section>

        <section className="landing-section" aria-labelledby="landing-features">
          <h2 id="landing-features">{t.featuresTitle}</h2>
          <dl className="landing-features">
            {t.features.map(([title, desc]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{desc}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="landing-section" aria-labelledby="landing-examples">
          <h2 id="landing-examples">{t.examplesTitle}</h2>
          <div className="landing-examples">
            {t.examples.map(([id, title, desc]) => (
              <figure key={id}>
                <a href={`/examples/${id}.webp`} target="_blank" rel="noopener">
                  <img src={`/examples/${id}.webp`} alt={t.exampleAlt(title)} width="700" height="990" loading="lazy" />
                </a>
                <figcaption>
                  <strong>{title}</strong>
                  <span>{desc}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="landing-section" aria-labelledby="landing-prices">
          <h2 id="landing-prices">{t.pricesTitle}</h2>
          <div className="landing-prices">
            {t.prices.map(([name, price, desc], i) => (
              <div key={name} className={i === 0 ? 'landing-price is-free' : 'landing-price'}>
                <span className="landing-price-name">{name}</span>
                <span className="landing-price-value">{price}</span>
                <span className="landing-price-desc">{desc}</span>
              </div>
            ))}
          </div>
          <p className="landing-note">{t.pricesNote}</p>
        </section>

        <section className="landing-final">
          <p>{t.privacy}</p>
          <button className="cta-btn landing-start" onClick={onStart}>
            {t.start}
          </button>
        </section>
      </main>
    </div>
  );
}

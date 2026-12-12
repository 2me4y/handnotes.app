/**
 * Visible "about" content for any page, in one shape:
 *   { title, intro, blocks: [{ heading, list?: 'ol'|'ul', items?, paragraphs? }],
 *     faqTitle, faq: [{ q, a }], linksTitle, links: [{ href, label }], otherLang }
 *
 * Used by the React SeoIntro section and by scripts/build-pages.mjs (static HTML),
 * so crawlers and visitors always get the same text. Plain data, no imports of JSX.
 */
import { SEO_CONTENT } from '../utils/seoContent.js';
import { LANDINGS, getLandingByPath } from './landings.js';

const UI = {
  ru: {
    faqTitle: 'Частые вопросы',
    linksTitle: 'Шаблоны и примеры',
    home: 'Генератор рукописного конспекта',
    otherLang: { href: '/en/', label: 'English version', hreflang: 'en' },
  },
  en: {
    faqTitle: 'Frequently asked questions',
    linksTitle: 'Templates',
    home: 'Text to handwriting generator',
    otherLang: { href: '/', label: 'Русская версия', hreflang: 'ru' },
  },
};

function linksFor(lang, currentPath) {
  const homePath = lang === 'en' ? '/en/' : '/';
  const links = LANDINGS.filter((l) => l.lang === lang && l.path !== currentPath).map((l) => ({
    href: l.path,
    label: l.navLabel,
  }));
  if (currentPath !== homePath) links.unshift({ href: homePath, label: UI[lang].home });
  return links;
}

export function getPageContent(pathname, lang) {
  const landing = getLandingByPath(pathname);
  const ui = UI[landing ? landing.lang : lang] || UI.ru;

  if (landing) {
    return {
      landing,
      title: landing.title,
      intro: landing.intro,
      blocks: landing.blocks,
      faqTitle: ui.faqTitle,
      faq: landing.faq,
      linksTitle: ui.linksTitle,
      links: linksFor(landing.lang, landing.path),
      otherLang: ui.otherLang,
    };
  }

  const c = SEO_CONTENT[lang] || SEO_CONTENT.ru;
  const homePath = lang === 'en' ? '/en/' : '/';
  return {
    landing: null,
    title: c.title,
    intro: c.intro,
    blocks: [{ heading: c.howToTitle, list: 'ol', items: c.steps }],
    faqTitle: c.faqTitle,
    faq: c.faq,
    linksTitle: ui.linksTitle,
    links: linksFor(lang, homePath),
    otherLang: ui.otherLang,
  };
}

import React from 'react';
import { SEO_CONTENT } from '../utils/seoContent';

/**
 * "About this tool" section with the page H1, a short how-to and the FAQ.
 * Rendered below the full-screen editor; the page scrolls to reach it.
 * All text, including FAQ answers, is always visible (no collapsed or hidden content),
 * because the FAQPage JSON-LD in index.html / en/index.html must match visible text.
 */
export default function SeoIntro({ lang = 'ru' }) {
  const c = SEO_CONTENT[lang] || SEO_CONTENT.ru;

  return (
    <section className="seo-intro" aria-labelledby="seo-intro-title">
      <div className="seo-intro-inner">
        <h1 id="seo-intro-title" className="seo-intro-title">{c.title}</h1>
        <p className="seo-intro-text">{c.intro}</p>

        <h2 className="seo-intro-subtitle">{c.howToTitle}</h2>
        <ol className="seo-intro-steps">
          {c.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>

        <h2 className="seo-intro-subtitle">{c.faqTitle}</h2>
        <div className="seo-intro-faq">
          {c.faq.map(({ q, a }) => (
            <div key={q} className="seo-faq-item">
              <h3 className="seo-faq-question">{q}</h3>
              <p className="seo-faq-answer">{a}</p>
            </div>
          ))}
        </div>

        <p className="seo-intro-lang">
          <a href={c.otherLangHref} hrefLang={lang === 'en' ? 'ru' : 'en'}>
            {c.otherLangLabel}
          </a>
        </p>
      </div>
    </section>
  );
}

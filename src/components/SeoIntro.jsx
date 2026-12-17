import React from 'react';
import { CONTACT_EMAIL, legalLinksFor } from '../content/legal';

/**
 * "About this tool" section below the full-screen editor: the page H1, how-to blocks,
 * FAQ and internal links. `content` comes from getPageContent() — the same data that
 * scripts/build-pages.mjs pre-renders into the static HTML and the FAQPage JSON-LD,
 * so all text here must stay visible (no collapsed answers).
 */
export default function SeoIntro({ content, demoteTitle = false }) {
  const Title = demoteTitle ? 'h2' : 'h1';
  if (!content) return null;

  return (
    <section className="seo-intro" aria-labelledby="seo-intro-title">
      <div className="seo-intro-inner">
        <Title id="seo-intro-title" className="seo-intro-title">{content.title}</Title>
        <p className="seo-intro-text">{content.intro}</p>

        {content.blocks.map((block) => (
          <div key={block.heading} className="seo-intro-block">
            <h2 className="seo-intro-subtitle">{block.heading}</h2>
            {block.items &&
              (block.list === 'ol' ? (
                <ol className="seo-intro-steps">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              ) : (
                <ul className="seo-intro-steps seo-intro-bullets">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ))}
            {block.paragraphs?.map((p) => (
              <p key={p} className="seo-intro-text seo-intro-paragraph">{p}</p>
            ))}
          </div>
        ))}

        <h2 className="seo-intro-subtitle">{content.faqTitle}</h2>
        <div className="seo-intro-faq">
          {content.faq.map(({ q, a }) => (
            <div key={q} className="seo-faq-item">
              <h3 className="seo-faq-question">{q}</h3>
              <p className="seo-faq-answer">{a}</p>
            </div>
          ))}
        </div>

        {content.links.length > 0 && (
          <nav className="seo-intro-links" aria-label={content.linksTitle}>
            <h2 className="seo-intro-subtitle">{content.linksTitle}</h2>
            <ul>
              {content.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <p className="seo-intro-lang">
          <a href={content.otherLang.href} hrefLang={content.otherLang.hreflang}>
            {content.otherLang.label}
          </a>
        </p>

        <nav className="seo-legal" aria-label={content.otherLang.hreflang === 'en' ? 'Правовая информация' : 'Legal'}>
          {legalLinksFor(content.otherLang.hreflang === 'en' ? 'ru' : 'en').map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <span>© handnotes.app</span>
        </nav>
      </div>
    </section>
  );
}

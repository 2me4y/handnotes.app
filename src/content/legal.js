/** Footer links to the static legal pages in public/ (required by Paddle and shown everywhere). */
export const LEGAL_LINKS = {
  ru: [
    { href: '/pricing/', label: 'Цены' },
    { href: '/terms/', label: 'Условия' },
    { href: '/privacy/', label: 'Конфиденциальность' },
    { href: '/refund/', label: 'Возврат' },
  ],
  en: [
    { href: '/pricing/', label: 'Pricing' },
    { href: '/terms/', label: 'Terms' },
    { href: '/privacy/', label: 'Privacy' },
    { href: '/refund/', label: 'Refunds' },
  ],
};

export const legalLinksFor = (lang) => LEGAL_LINKS[lang] || LEGAL_LINKS.ru;

export const CONTACT_EMAIL = 'support@handnotes.app';

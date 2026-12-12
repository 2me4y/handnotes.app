/**
 * Visible landing copy for each language URL ("/" and "/en/").
 *
 * The same texts are pre-rendered in index.html / en/index.html (inside #root and in the
 * FAQPage JSON-LD). Keep all three in sync when editing: structured data must match what
 * users can see on the page.
 */
export const SEO_CONTENT = {
  ru: {
    title: 'Генератор рукописного конспекта онлайн',
    intro:
      'handnotes.app переводит печатный текст в реалистичный рукописный конспект на тетрадном листе. ' +
      'Вставьте текст, выберите тетрадь в клетку, линейку или разворот, почерк и цвет пасты, ' +
      'затем скачайте многостраничный PDF, PNG или JPG. Бесплатно и без регистрации: ' +
      'текст обрабатывается прямо в браузере.',
    howToTitle: 'Как сделать рукописный конспект',
    steps: [
      'Вставьте текст лекции, реферата или лабораторной работы в поле «Текст конспекта».',
      'Выберите шаблон тетради и один из 9 рукописных шрифтов с кириллицей.',
      'Настройте наклон строк, поля и цвет ручки.',
      'Нажмите «Скачать конспект» и сохраните PDF или изображение.',
    ],
    faqTitle: 'Частые вопросы',
    faq: [
      {
        q: 'Сервис handnotes.app действительно бесплатный?',
        a: 'Да. Генерация текста от руки, выбор тетрадных листов и экспорт в многостраничный PDF доступны бесплатно, без регистрации и без водяных знаков.',
      },
      {
        q: 'Как перевести печатный текст в рукописный?',
        a: 'Вставьте текст в поле ввода, выберите тетрадный лист (клетка, линейка или разворот), почерк, наклон и цвет пасты. Затем нажмите «Скачать конспект» и сохраните PDF.',
      },
      {
        q: 'Поддерживается ли кириллица?',
        a: 'Да. Все встроенные рукописные шрифты поддерживают кириллицу и латиницу. Можно также загрузить свой шрифт в формате TTF, OTF или WOFF.',
      },
      {
        q: 'Отправляется ли мой текст на сервер?',
        a: 'Нет. Конспект рисуется в вашем браузере, а текст и настройки сохраняются только на вашем устройстве.',
      },
    ],
    otherLangLabel: 'English version',
    otherLangHref: '/en/',
  },
  en: {
    title: 'Free text to handwriting generator',
    intro:
      'handnotes.app turns typed text into realistic handwritten notebook pages. Paste your text, ' +
      'pick grid, lined or two-page paper, a handwriting font and ink colour, then download a ' +
      'multi-page PDF, PNG or JPG. Free, no sign-up, and your text stays in your browser.',
    howToTitle: 'How to convert text to handwriting',
    steps: [
      'Paste your lecture notes, essay or assignment into the “Notes Content” field.',
      'Choose a notebook template and one of 9 handwriting fonts.',
      'Adjust line slope, margins and ink colour.',
      'Click “Download Notes” and save a PDF or image.',
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'Is handnotes.app free to use?',
        a: 'Yes. Handwriting generation, notebook paper templates and multi-page PDF export are free, with no registration and no watermark.',
      },
      {
        q: 'How do I convert typed text to handwriting and export it to PDF?',
        a: 'Paste your text, choose a handwriting font and notebook paper (grid, lined or two-page), adjust line slope and ink colour, then click “Download Notes” to save a multi-page PDF.',
      },
      {
        q: 'Can I use my own handwriting font?',
        a: 'Yes. You can upload a TTF, OTF or WOFF font file and a photo of your own notebook page.',
      },
      {
        q: 'Is my text uploaded to a server?',
        a: 'No. Pages are drawn in your browser, and your text and settings are stored only on your device.',
      },
    ],
    otherLangLabel: 'Русская версия',
    otherLangHref: '/',
  },
};

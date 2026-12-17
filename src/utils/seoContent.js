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
      'затем скачайте многостраничный PDF, PNG или JPG. Настроить лист и увидеть результат можно без регистрации, ' +
      'а первые 3 страницы можно скачать без водяного знака бесплатно, без карты. Без ИИ: сервис ничего не генерирует, а только оформляет ваш собственный текст рукописными шрифтами. Текст обрабатывается прямо в браузере.',
    howToTitle: 'Как сделать рукописный конспект',
    steps: [
      'Вставьте свой текст — лекцию, заметки, рецепт или письмо — в поле «Текст конспекта».',
      'Выберите шаблон тетради и один из 9 рукописных шрифтов с кириллицей.',
      'Настройте наклон строк, поля и цвет ручки.',
      'Нажмите «Скачать конспект» и сохраните PDF или изображение.',
    ],
    faqTitle: 'Частые вопросы',
    faq: [
      {
        q: 'Сколько стоит handnotes.app?',
        a: 'Редактор, все шаблоны тетрадей и почерки бесплатны. Первые 3 страницы можно скачать в PDF, PNG или JPG без водяного знака — без регистрации и без карты. Дальше на страницах водяной знак; убрать его можно подпиской за 2,99 $ в месяц (без ограничений) или пакетом 20 страниц за 1,99 $. Из России можно оплатить через Boosty.',
      },
      {
        q: 'Как перевести печатный текст в рукописный?',
        a: 'Вставьте текст в поле ввода, выберите тетрадный лист (клетка, линейка или разворот), почерк, наклон и цвет пасты. Затем нажмите «Скачать конспект» и сохраните PDF.',
      },
      {
        q: 'Поддерживается ли кириллица?',
        a: 'Да. Все встроенные рукописные шрифты поддерживают кириллицу и латиницу. В премиуме можно также загрузить свой шрифт в формате TTF, OTF или WOFF.',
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
    title: 'Text to handwriting converter',
    intro:
      'handnotes.app turns typed text into realistic handwritten notebook pages. Paste your text, ' +
      'pick grid, lined or two-page paper, a handwriting font and ink colour, then download a ' +
      'multi-page PDF, PNG or JPG. Editing and previewing need no sign-up; your first 3 pages download without the ' +
      'watermark for free, no card. No AI: nothing is generated, your own text is set in handwriting fonts. ' +
      'Your text stays in your browser.',
    howToTitle: 'How to convert text to handwriting',
    steps: [
      'Paste your own text — lecture notes, a letter, a recipe or a journal entry — into the “Notes Content” field.',
      'Choose a notebook template and one of 9 handwriting fonts.',
      'Adjust line slope, margins and ink colour.',
      'Click “Download Notes” and save a PDF or image.',
    ],
    faqTitle: 'Frequently asked questions',
    faq: [
      {
        q: 'How much does handnotes.app cost?',
        a: 'The editor, all notebook templates and fonts are free. Your first 3 pages download as PDF, PNG or JPG without the watermark — no sign-up, no card. After that pages carry a watermark; remove it with the monthly plan (US$2.99, unlimited) or a 20-page pack (US$1.99).',
      },
      {
        q: 'How do I convert typed text to handwriting and export it to PDF?',
        a: 'Paste your text, choose a handwriting font and notebook paper (grid, lined or two-page), adjust line slope and ink colour, then click “Download Notes” to save a multi-page PDF.',
      },
      {
        q: 'Can I use my own handwriting font?',
        a: 'Yes, with a page pack or the monthly plan: upload a TTF, OTF or WOFF font file and a photo of your own notebook page.',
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

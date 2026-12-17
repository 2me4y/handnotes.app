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
      'а первые 3 дня всё бесплатно и без ограничений: любые страницы и скачивания без водяного знака, без карты. Без ИИ: сервис ничего не генерирует, а только оформляет ваш собственный текст рукописными шрифтами. Текст обрабатывается прямо в браузере.',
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
        a: 'Первые 3 дня — бесплатно и без ограничений: создавайте и скачивайте сколько угодно страниц в PDF, PNG и JPG без водяного знака, со своим шрифтом и фото тетради. Без регистрации и без карты. Потом — подписка 2,99 $ в месяц или пакет 20 страниц за 1,99 $; из России можно оплатить через Boosty.',
      },
      {
        q: 'Как перевести печатный текст в рукописный?',
        a: 'Вставьте текст в поле ввода, выберите тетрадный лист (клетка, линейка или разворот), почерк, наклон и цвет пасты. Затем нажмите «Скачать конспект» и сохраните PDF.',
      },
      {
        q: 'Поддерживается ли кириллица?',
        a: 'Да. Все встроенные рукописные шрифты поддерживают кириллицу и латиницу. Можно также загрузить свой шрифт (бесплатно в первые 3 дня) в формате TTF, OTF или WOFF.',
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
      'multi-page PDF, PNG or JPG. Editing and previewing need no sign-up; the first 3 days are free and unlimited, with ' +
      'no watermark and no card. No AI: nothing is generated, your own text is set in handwriting fonts. ' +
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
        a: 'The first 3 days are free and unlimited: create and download any number of PDF, PNG and JPG pages without the watermark, with your own font and notebook photo. No sign-up, no card. After that: the monthly plan (US$2.99) or a 20-page pack (US$1.99).',
      },
      {
        q: 'How do I convert typed text to handwriting and export it to PDF?',
        a: 'Paste your text, choose a handwriting font and notebook paper (grid, lined or two-page), adjust line slope and ink colour, then click “Download Notes” to save a multi-page PDF.',
      },
      {
        q: 'Can I use my own handwriting font?',
        a: 'Yes, free during the first 3 days, then with a page pack or the monthly plan: upload a TTF, OTF or WOFF font file and a photo of your own notebook page.',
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

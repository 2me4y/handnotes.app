import React, { useEffect, useRef, useState } from 'react';
import { Check, CreditCard, Download, KeyRound, Loader2, Mail, X } from 'lucide-react';
import { usePremium } from './context';
import {
  BOOSTY_URL,
  DODO_ENABLED,
  HAS_PACK_PLAN,
  HAS_SUB_PLAN,
  PACK_PAGES,
  PADDLE_ENABLED,
  PADDLE_PRICE_PACK,
  PADDLE_PRICE_SUB,
  PRICE_LABEL,
  PRICE_PACK_LABEL,
  PRICE_SUB_LABEL,
  SUB_TRIAL_DAYS,
} from './config';
import { openPaddleCheckout } from './paddle';
import { legalLinksFor } from '../content/legal';

const TEXT = {
  ru: {
    titles: {
      download: 'Скачайте конспект без водяного знака',
      font: 'Свой почерк доступен в премиуме',
      photo: 'Фото своей тетради доступно в премиуме',
      credits: 'Не хватает страниц без водяного знака',
    },
    trialOver: 'Бесплатные страницы закончились',
    needCredits: (need, left) => `Для этого скачивания нужно страниц: ${need}, осталось: ${left}. Можно скачать отдельные страницы в PNG или JPG.`,
    subTitle: 'Подписка на месяц',
    subPer: '/ мес',
    subDesc: 'Без ограничений: любые страницы и скачивания. Отменить можно в любой момент.',
    subTrial: (d) => `${d} дня бесплатно, потом`,
    packTitle: (n) => `Пакет ${n} страниц`,
    packDesc: 'Разовая оплата, без подписки. Страницы не сгорают.',
    choose: 'Выбрать',
    bothInclude: 'В обоих вариантах: свой шрифт и фото своей тетради.',
    benefits: [
      'Скачивание PDF, PNG, JPG и печать без водяного знака, без ограничений (на сайте знак остаётся, в файлах его нет)',
      'Загрузка своего шрифта (своего почерка)',
      'Фото своей тетради в качестве фона',
    ],
    payHint: 'Visa, Mastercard, PayPal',
    payHintDodo: 'Visa, Mastercard, Apple Pay, Google Pay',
    russia: 'Оплатить из России',
    russiaHint: 'Карты «Мир» и СБП через Boosty',
    boostyStep1: 'Оформите подписку на Boosty: в посте для подписчиков будет код.',
    boostyOpen: 'Открыть Boosty',
    boostyPay: 'Оформить подписку на Boosty',
    boostyPayHint: 'Банковская карта или СБП',
    boostyOnly: '1. Оформите подписку на Boosty — код в закреплённом посте для подписчиков.\n2. Вставьте код сюда. Код меняется раз в месяц: новый всегда в том же посте.',
    boostyCode: 'Код с Boosty',
    restore: 'Уже оплачивали? Восстановить по e-mail',
    email: 'E-mail, указанный при оплате',
    apply: 'Применить',
    restoreBtn: 'Восстановить',
    verifying: 'Проверяем оплату…',
    opening: 'Открываем оплату…',
    done: 'Готово! Скачанные файлы будут без водяного знака.',
    continue: 'Продолжить',
    close: 'Закрыть',
    errors: {
      not_paid: 'Оплата пока не подтверждена. Подождите минуту и попробуйте восстановить покупку по e-mail.',
      not_found: 'Покупка с этим e-mail не найдена.',
      used_up: 'Оплаченные страницы закончились. Выберите подписку или новый пакет.',
      bad_code: 'Код не подходит. Возможно, он сменился — возьмите актуальный в закреплённом посте на Boosty.',
      network: 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.',
      checkout: 'Не удалось открыть оплату. Отключите блокировщик рекламы и попробуйте ещё раз.',
      default: 'Что-то пошло не так. Попробуйте ещё раз.',
    },
  },
  en: {
    titles: {
      download: 'Download your notes without the watermark',
      font: 'Your own handwriting font is a premium feature',
      photo: 'Your own notebook photo is a premium feature',
      credits: 'Not enough watermark-free pages',
    },
    trialOver: 'Your free pages are used up',
    needCredits: (need, left) => `This download needs ${need} pages, you have ${left} left. You can still download single pages as PNG or JPG.`,
    subTitle: 'Monthly plan',
    subPer: '/ month',
    subDesc: 'Unlimited pages and downloads. Cancel any time.',
    subTrial: (d) => `${d}-day free trial, then`,
    packTitle: (n) => `${n}-page pack`,
    packDesc: 'One-time payment, no subscription. Pages never expire.',
    choose: 'Choose',
    bothInclude: 'Both include your own font and notebook photo.',
    benefits: [
      'Unlimited PDF, PNG, JPG downloads and printing without watermark',
      'Upload your own font (your handwriting)',
      'Your own notebook photo as the page background',
    ],
    payHint: 'Visa, Mastercard, PayPal',
    payHintDodo: 'Visa, Mastercard, Apple Pay, Google Pay',
    russia: 'Pay from Russia',
    russiaHint: 'Mir cards and SBP via Boosty',
    boostyStep1: 'Subscribe on Boosty: the subscriber-only post contains a code.',
    boostyOpen: 'Open Boosty',
    boostyPay: 'Subscribe on Boosty',
    boostyPayHint: 'Bank card',
    boostyOnly: '1. Subscribe on Boosty — the code is in the pinned subscriber-only post.\n2. Paste the code here. The code changes monthly; the new one is always in the same post.',
    boostyCode: 'Code from Boosty',
    restore: 'Already paid? Restore by e-mail',
    email: 'E-mail used at checkout',
    apply: 'Apply',
    restoreBtn: 'Restore',
    verifying: 'Checking your payment…',
    opening: 'Opening checkout…',
    done: 'Done! Your downloaded files will have no watermark.',
    continue: 'Continue',
    close: 'Close',
    errors: {
      not_paid: 'Payment is not confirmed yet. Wait a minute and restore your purchase by e-mail.',
      not_found: 'No purchase found for this e-mail.',
      used_up: 'Your paid pages are used up. Choose the monthly plan or a new pack.',
      bad_code: 'This code does not work. Check the current code in the Boosty post.',
      network: 'Cannot reach the server. Check your connection and try again.',
      checkout: 'Could not open the checkout. Disable your ad blocker and try again.',
      default: 'Something went wrong. Please try again.',
    },
  },
};

export default function Paywall({ lang = 'ru' }) {
  const { paywall } = usePremium();
  // Mounted fresh on every open, so its form state always starts clean
  return paywall.open ? <PaywallDialog lang={lang} reason={paywall.reason} need={paywall.need} /> : null;
}

function PaywallDialog({ lang, reason, need }) {
  const { closePaywall, isPremium, unlimited, credits, unlockWithTransaction, restoreByEmail, unlockWithBoostyCode, cardReady, isTrial } =
    usePremium();
  const CARD = PADDLE_ENABLED && cardReady;
  // Upload features open with any purchase; downloads need enough pages (or a subscription)
  const satisfied =
    reason === 'purchased'
      ? isPremium
      : reason === 'font' || reason === 'photo'
        ? isPremium
        : unlimited || (need > 0 && credits >= need);
  const t = TEXT[lang] || TEXT.ru;
  const [panel, setPanel] = useState(null); // 'boosty' | 'restore' | null
  // What is running right now: 'sub' | 'pack' (opening checkout), 'code', 'restore' or null
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.querySelector('button.paywall-pay, .paywall-success button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') closePaywall();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closePaywall]);

  const showError = (key) => setError(t.errors[key] || t.errors.default);

  const run = async (fn, what) => {
    setBusy(what);
    setError('');
    const res = await fn();
    if (res?.pending) {
      // Leaving for the checkout page. If the visitor comes back with "Back" (or the redirect
      // is blocked), do not leave the buttons locked.
      setTimeout(() => setBusy(null), 8000);
      return;
    }
    setBusy(null);
    if (res?.ok) setSuccess(true);
    else if (res?.error) showError(res.error);
  };

  const handlePay = (plan) => (DODO_ENABLED ? payWithDodo(plan) : payWithPaddle(plan === 'sub' ? PADDLE_PRICE_SUB : PADDLE_PRICE_PACK));

  // Dodo: hosted checkout page; the buyer comes back with ?payment_id / ?subscription_id
  const payWithDodo = (plan) =>
    run(async () => {
      try {
        const res = await fetch('/api/premium/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan, path: window.location.pathname }),
        });
        const data = await res.json().catch(() => ({}));
        if (data.ok && data.url) {
          window.location.href = data.url;
          return { ok: true, pending: true };
        }
        return { ok: false, error: data.error || 'checkout_failed' };
      } catch {
        return { ok: false, error: 'network' };
      }
    }, plan);

  const payWithPaddle = (priceId) =>
    run(async () => {
      let transactionId;
      try {
        transactionId = await openPaddleCheckout({ priceId, locale: lang });
      } catch {
        return { ok: false, error: 'checkout' };
      }
      if (!transactionId) return null; // closed without paying
      return unlockWithTransaction(transactionId);
    }, priceId === PADDLE_PRICE_SUB ? 'sub' : 'pack');

  // Back from the checkout page with the browser's "Back" button: the page is restored as it
  // was left (buttons spinning), so unlock them
  useEffect(() => {
    const onShow = (e) => {
      if (e.persisted) setBusy(null);
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  const title = reason === 'download' && isTrial && credits === 0 ? t.trialOver : t.titles[reason] || t.titles.download;

  return (
    <div className="paywall-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closePaywall()}>
      <div className="paywall" role="dialog" aria-modal="true" aria-labelledby="paywall-title" ref={dialogRef}>
        <button className="icon-btn paywall-close" onClick={closePaywall} aria-label={t.close} title={t.close}>
          <X size={18} />
        </button>

        {success || satisfied ? (
          <div className="paywall-success">
            <div className="paywall-success-icon">
              <Check size={26} />
            </div>
            <p>{t.done}</p>
            <button className="cta-btn" onClick={closePaywall}>
              <Download size={16} />
              <span>{t.continue}</span>
            </button>
          </div>
        ) : (
          <>
            <h2 id="paywall-title" className="paywall-title">{title}</h2>
            {reason === 'credits' && <p className="paywall-lead">{t.needCredits(need, credits)}</p>}

            {CARD ? (
              <>
                <div className="paywall-plans">
                  {HAS_SUB_PLAN && (
                    <button className="paywall-plan featured" onClick={() => handlePay('sub')} disabled={Boolean(busy)}>
                      <span className="paywall-plan-name">{t.subTitle}</span>
                      {SUB_TRIAL_DAYS > 0 && <span className="paywall-plan-badge">{t.subTrial(SUB_TRIAL_DAYS)}</span>}
                      <span className="paywall-plan-price">
                        {PRICE_SUB_LABEL} <small>{t.subPer}</small>
                      </span>
                      <span className="paywall-plan-desc">{t.subDesc}</span>
                      <span className="paywall-plan-cta">
                        {busy === 'sub' ? <Loader2 size={15} className="spin" /> : <CreditCard size={15} />}
                        {busy === 'sub' ? t.opening : t.choose}
                      </span>
                    </button>
                  )}
                  {HAS_PACK_PLAN && (
                    <button className="paywall-plan" onClick={() => handlePay('pack')} disabled={Boolean(busy)}>
                      <span className="paywall-plan-name">{t.packTitle(PACK_PAGES)}</span>
                      <span className="paywall-plan-price">{PRICE_PACK_LABEL}</span>
                      <span className="paywall-plan-desc">{t.packDesc}</span>
                      <span className="paywall-plan-cta">
                        {busy === 'pack' ? <Loader2 size={15} className="spin" /> : <CreditCard size={15} />}
                        {busy === 'pack' ? t.opening : t.choose}
                      </span>
                    </button>
                  )}
                </div>
                <p className="paywall-once">{t.bothInclude}</p>
                <div className="paywall-hint">{DODO_ENABLED ? t.payHintDodo : t.payHint}</div>
              </>
            ) : (
              <>
                {PRICE_LABEL && <div className="paywall-price">{lang === 'en' ? PRICE_LABEL.replace('/мес', '/mo') : PRICE_LABEL}</div>}
                <ul className="paywall-benefits">
                  {t.benefits.map((b) => (
                    <li key={b}>
                      <Check size={16} />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <p className="paywall-steps">{t.boostyOnly}</p>
                <a className="cta-btn paywall-pay" href={BOOSTY_URL} target="_blank" rel="noopener noreferrer">
                  <CreditCard size={17} />
                  <span>{t.boostyPay}</span>
                </a>
                <div className="paywall-hint">{t.boostyPayHint}</div>
                <form
                  className="paywall-inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (code.trim()) run(() => unlockWithBoostyCode(code), 'code');
                  }}
                >
                  <label className="sr-only" htmlFor="paywall-code">{t.boostyCode}</label>
                  <KeyRound size={16} aria-hidden="true" />
                  <input id="paywall-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t.boostyCode} autoComplete="off" />
                  <button type="submit" className="secondary-btn" disabled={busy === 'code'}>
                    {busy === 'code' ? <Loader2 size={15} className="spin" /> : t.apply}
                  </button>
                </form>
              </>
            )}

            {CARD && BOOSTY_URL && (
              <div className="paywall-section">
                <button
                  className="paywall-link-btn"
                  onClick={() => setPanel(panel === 'boosty' ? null : 'boosty')}
                  aria-expanded={panel === 'boosty'}
                >
                  <span>{t.russia}</span>
                  <small>{t.russiaHint}</small>
                </button>
                {panel === 'boosty' && (
                  <div className="paywall-panel">
                    <p>{t.boostyStep1}</p>
                    <a className="secondary-btn paywall-boosty-link" href={BOOSTY_URL} target="_blank" rel="noopener noreferrer">
                      {t.boostyOpen}
                    </a>
                    <form
                      className="paywall-inline-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (code.trim()) run(() => unlockWithBoostyCode(code), 'code');
                      }}
                    >
                      <label className="sr-only" htmlFor="paywall-code">{t.boostyCode}</label>
                      <KeyRound size={16} aria-hidden="true" />
                      <input id="paywall-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder={t.boostyCode} autoComplete="off" />
                      <button type="submit" className="secondary-btn" disabled={busy === 'code'}>
                        {busy === 'code' ? <Loader2 size={15} className="spin" /> : t.apply}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}

            {CARD && (
            <div className="paywall-section">
              <button
                className="paywall-link-btn paywall-restore"
                onClick={() => setPanel(panel === 'restore' ? null : 'restore')}
                aria-expanded={panel === 'restore'}
              >
                <span>{t.restore}</span>
              </button>
              {panel === 'restore' && (
                <form
                  className="paywall-inline-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (email.trim()) run(() => restoreByEmail(email), 'restore');
                  }}
                >
                  <label className="sr-only" htmlFor="paywall-email">{t.email}</label>
                  <Mail size={16} aria-hidden="true" />
                  <input id="paywall-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.email} autoComplete="email" />
                  <button type="submit" className="secondary-btn" disabled={busy === 'restore'}>
                    {busy === 'restore' ? <Loader2 size={15} className="spin" /> : t.restoreBtn}
                  </button>
                </form>
              )}
            </div>
            )}

            {error && (
              <p className="paywall-error" role="alert">
                {error}
              </p>
            )}

            <nav className="paywall-legal" aria-label="Legal">
              {legalLinksFor(lang).map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>
              ))}
            </nav>
          </>
        )}
      </div>
    </div>
  );
}

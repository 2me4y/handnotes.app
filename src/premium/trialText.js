/** "Free trial: 2 days left" style labels. */
function ruPlural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function trialLeftText(endsAt, lang = 'ru', now = Date.now()) {
  const ms = Math.max(0, (endsAt || 0) - now);
  const hours = Math.ceil(ms / 3600000);
  if (hours <= 24) {
    return lang === 'en'
      ? `Free trial: ${hours} h left, no watermark`
      : `Пробный период: осталось ${hours} ${ruPlural(hours, 'час', 'часа', 'часов')}, без водяного знака`;
  }
  const days = Math.ceil(hours / 24);
  return lang === 'en'
    ? `Free trial: ${days} days left, no watermark`
    : `Пробный период: ${ruPlural(days, 'остался', 'осталось', 'осталось')} ${days} ${ruPlural(days, 'день', 'дня', 'дней')}, без водяного знака`;
}

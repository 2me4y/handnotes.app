import React, { useEffect, useRef } from 'react';
import { getAdSlotConfig, loadScriptOnce } from '../utils/ads';

/**
 * AdBanner — renders a real Google AdSense or Yandex (РСЯ) unit.
 * Returns null when the slot has no IDs configured (see src/utils/ads.js),
 * so the layout never shows empty "place for an ad" boxes to visitors.
 */
export default function AdBanner({ slotId, format = 'vertical', lang = 'ru', t = {}, className = '' }) {
  const config = getAdSlotConfig(slotId);
  const containerRef = useRef(null);
  const renderedRef = useRef(false);

  useEffect(() => {
    if (!config || renderedRef.current) return;
    renderedRef.current = true;

    if (config.network === 'adsense') {
      loadScriptOnce(
        `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(config.client)}`,
        { crossorigin: 'anonymous' }
      )
        .then(() => {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        })
        .catch(() => {});
    }

    if (config.network === 'yandex') {
      window.yaContextCb = window.yaContextCb || [];
      window.yaContextCb.push(() => {
        window.Ya?.Context?.AdvManager?.render({
          blockId: config.blockId,
          renderTo: `yandex_rtb_${slotId}`,
        });
      });
      loadScriptOnce('https://yandex.ru/ads/system/context.js').catch(() => {});
    }
  }, [config, slotId]);

  if (!config) return null;

  const label = t.adSlotTitle || (lang === 'en' ? 'Advertisement' : 'Реклама');

  return (
    <aside className={`ad-slot ad-format-${format} ${className}`} aria-label={label} ref={containerRef}>
      <span className="ad-slot-label">{label}</span>
      {config.network === 'adsense' ? (
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={config.client}
          data-ad-slot={config.slot}
          data-ad-format={format === 'horizontal' ? 'horizontal' : 'auto'}
          data-full-width-responsive="true"
        />
      ) : (
        <div id={`yandex_rtb_${slotId}`} />
      )}
    </aside>
  );
}

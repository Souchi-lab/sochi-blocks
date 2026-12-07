// Shared GA4 bootstrap for the landing page and published viewer.
// Deploy only after the owner approves production measurement.
(() => {
  // Do not count localhost, staging, the tutorial renderer, or SNS autoplay.
  if (location.hostname !== 'souchi-lab.github.io' ||
      !/^\/sochi-blocks\/(?:index\.html|viewer\.html)?$/.test(location.pathname)) return;
  const params = new URLSearchParams(location.search);
  if (params.get('autoplay') === '1' || params.get('sns') === '1') return;
  const measurementId = 'G-WDPWRY5DJT';
  if (!/^G-[A-Z0-9]+$/.test(measurementId) || measurementId === 'G-XXXXXXXXXX' || window.gtag) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...(params.get('debug') === '1' ? { debug_mode: true } : {}),
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
  document.head.appendChild(script);
})();

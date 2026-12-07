import { SITE_HOME_URL, SITE_NAME } from '../constants/siteConfig';

export type ShareLanguage = 'ja' | 'en';

export function getShareLanguage(param: string | null, saved: string | null, browserLanguage: string): ShareLanguage {
  if (param === 'ja' || param === 'en') return param;
  if (saved === 'ja' || saved === 'en') return saved;
  return browserLanguage.toLowerCase().startsWith('ja') ? 'ja' : 'en';
}

export function getShareDetails(clearTimeMs: number, lang: ShareLanguage, clearedOn: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = [clearedOn.getFullYear(), pad(clearedOn.getMonth() + 1), pad(clearedOn.getDate())].join('/');
  const seconds = Math.floor(Math.max(0, clearTimeMs) / 1000);
  const elapsed = pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60);
  const result = SITE_NAME + ' ' + date + (lang === 'ja' ? ' クリア！' : ' cleared!') + ' ⏱ ' + elapsed;
  const text = result + '\n#SoChiBLOCKS';
  const url = SITE_HOME_URL;
  const x = new URL('https://twitter.com/intent/tweet');
  x.search = new URLSearchParams({ text, url }).toString();
  const line = new URL('https://social-plugins.line.me/lineit/share');
  line.search = new URLSearchParams({ url }).toString();
  return {
    data: { title: SITE_NAME, text, url },
    preview: [result, url, '#SoChiBLOCKS'].join('\n'),
    xUrl: x.href,
    lineUrl: line.href,
  };
}

import { describe, expect, it } from 'vitest';
import { getShareDetails, getShareLanguage } from '../share';

const site = 'https://souchi-lab.github.io/sochi-blocks/';
const clearedOn = new Date(2026, 11, 7, 12);

describe('game-clear share', () => {
  it('formats the result and keeps exactly one site URL in native and X data', () => {
    const details = getShareDetails('20261207_001', 204000, 'ja', clearedOn);
    const text = 'SoChi BLOCKS 2026/12/07 クリア！ ⏱ 03:24\n#SoChiBLOCKS';
    expect(details.data).toEqual({ title: 'SoChi BLOCKS', text, url: site });
    expect(details.preview).toBe('SoChi BLOCKS 2026/12/07 クリア！ ⏱ 03:24\n' + site + '\n#SoChiBLOCKS');
    const x = new URL(details.xUrl);
    expect(x.origin + x.pathname).toBe('https://twitter.com/intent/tweet');
    expect(x.searchParams.get('text')).toBe(text);
    expect(x.searchParams.get('url')).toBe(site);
    const line = new URL(details.lineUrl);
    expect(line.origin + line.pathname).toBe('https://social-plugins.line.me/lineit/share');
    expect(line.searchParams.toString()).toBe(new URLSearchParams({ url: site }).toString());
  });

  it('uses English when selected and keeps leading zeroes for short clears', () => {
    const details = getShareDetails('custom', 9999, 'en', clearedOn);
    expect(details.data.text).toBe('SoChi BLOCKS 2026/12/07 cleared! ⏱ 00:09\n#SoChiBLOCKS');
  });

  it('uses the archived puzzle date rather than the date of play', () => {
    const details = getShareDetails('20260312_004', 204000, 'ja', clearedOn);
    expect(details.data.text).toContain('2026/03/12 クリア！');
  });

  it('falls back to the clear date when the puzzle has an invalid date', () => {
    const details = getShareDetails('20260231_001', 204000, 'ja', clearedOn);
    expect(details.data.text).toContain('2026/12/07 クリア！');
  });

  it('prefers explicit language, then the landing-page preference, then the browser', () => {
    expect(getShareLanguage('ja', 'en', 'en-US')).toBe('ja');
    expect(getShareLanguage(null, 'en', 'ja-JP')).toBe('en');
    expect(getShareLanguage(null, null, 'ja-JP')).toBe('ja');
    expect(getShareLanguage(null, null, 'en-US')).toBe('en');
  });
});

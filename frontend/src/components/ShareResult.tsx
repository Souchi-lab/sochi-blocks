import { useId, useState } from 'react';
import { trackShareClick } from '../utils/analytics';
import { getShareDetails, type ShareLanguage } from '../utils/share';

type Props = {
  puzzleId: string;
  clearTimeMs: number;
  lang: ShareLanguage;
};

const messages = {
  ja: {
    share: 'クリア結果をシェア', x: 'Xでシェア', line: 'LINEでシェア', copy: 'URLをコピー',
    copied: 'URLをコピーしました', shared: '共有メニューを開きました',
    manual: '自動コピーできませんでした。下のURLを選択してコピーしてください。',
  },
  en: {
    share: 'Share clear result', x: 'Share on X', line: 'Share on LINE', copy: 'Copy URL',
    copied: 'URL copied', shared: 'Share menu opened',
    manual: 'Automatic copy failed. Select and copy the URL below.',
  },
};

export function ShareResult({ puzzleId, clearTimeMs, lang }: Props) {
  const [clearedOn] = useState(() => new Date());
  const [showOptions, setShowOptions] = useState(false);
  const [status, setStatus] = useState<'idle' | 'copied' | 'shared' | 'manual'>('idle');
  const optionsId = useId();
  const labels = messages[lang];
  const { data, preview, xUrl, lineUrl } = getShareDetails(puzzleId, clearTimeMs, lang, clearedOn);

  const handleShare = async () => {
    setStatus('idle');
    if (typeof navigator.share === 'function') {
      trackShareClick('native');
      try {
        await navigator.share(data);
        setStatus('shared');
        return;
      } catch (error) {
        // Closing the native sheet is an explicit choice, not a failure.
        if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'AbortError') return;
      }
    }
    setShowOptions(true);
  };

  const handleCopy = async () => {
    trackShareClick('copy');
    try {
      await navigator.clipboard.writeText(data.url);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  };

  return (
    <section className="share-result" aria-label={labels.share}>
      <button
        type="button"
        className="share-btn share-btn--primary"
        aria-expanded={showOptions}
        aria-controls={optionsId}
        onClick={handleShare}
      >
        {labels.share}
      </button>
      <div className="share-options" id={optionsId} hidden={!showOptions}>
        <div className="share-text-preview">{preview}</div>
        <div className="share-buttons">
          <a className="share-btn share-btn--x" href={xUrl} onClick={() => trackShareClick('x')} target="_blank" rel="noopener noreferrer">{labels.x}</a>
          <a className="share-btn share-btn--line" href={lineUrl} onClick={() => trackShareClick('line')} target="_blank" rel="noopener noreferrer">{labels.line}</a>
          <button type="button" className="share-btn share-btn--copy" onClick={handleCopy}>{labels.copy}</button>
        </div>
        {status === 'manual' && (
          <input
            className="share-manual-url"
            aria-label={labels.copy}
            value={data.url}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
        )}
      </div>
      <div className="share-hint" role="status">
        {status === 'idle' ? '' : labels[status]}
      </div>
    </section>
  );
}

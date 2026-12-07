/**
 * analytics.ts — GA4 イベント計測ユーティリティ
 *
 * 使い方:
 *   docs/analytics-config.js が設定済みの場合のみ gtag を準備する。
 *   各コンポーネントから trackXxx() を呼ぶ。
 *
 * イベント追加方法:
 *   1. この末尾に trackXxx 関数を追加する（既存パターンをコピー）
 *   2. GA4 イベント名は snake_case で統一する
 *   3. 発火箇所のコンポーネントから呼び出す
 *   4. runbooks/ANALYTICS_RUNBOOK.md のイベント一覧を更新する
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

// ── 難易度の導出 ──────────────────────────────────────────────────
/** removedPieces の数から難易度文字列を返す */
export function getDifficulty(pieceCount: number): string {
  if (pieceCount <= 2) return 'Easy';
  if (pieceCount <= 4) return 'Medium';
  if (pieceCount <= 6) return 'Hard';
  return 'Hardest';
}

// ── 基底送信関数 ──────────────────────────────────────────────────
/**
 * GA4 イベントを送信する。
 * - gtag 未設定・広告ブロッカー時は何もしない（ゲームに影響しない）
 * - 開発時 (Vite DEV) はコンソールにデバッグ出力する
 */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
    if (import.meta.env.DEV) {
      console.log('[analytics]', name, params);
    }
  } catch {
    // 解析失敗でゲームを止めない
  }
}

// ── 個別イベント ──────────────────────────────────────────────────

/**
 * パズル画面が開かれた時（データ読み込み完了直後）。
 * 「開いたがゲームを始めていない」ユーザーを把握するために使う。
 */
export function trackPuzzleOpen(params: {
  puzzleId: string;
  difficulty: string;
  pieceCount: number;
  sourcePage?: string;
}): void {
  trackEvent('puzzle_open', {
    puzzle_id: params.puzzleId,
    difficulty: params.difficulty,
    piece_count: params.pieceCount,
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}

/**
 * 最初のゲームアクション（最初のピース選択）時。
 * puzzle_open と区別して「本当に始めたか」を計測する。
 * ⚠ clear_seconds の計測開始基準はこの trackPuzzleStart の時点。
 */
export function trackPuzzleStart(params: {
  puzzleId: string;
  difficulty: string;
  pieceCount: number;
  sourcePage?: string;
}): void {
  trackEvent('game_start', {
    puzzle_id: params.puzzleId,
    difficulty: params.difficulty,
    piece_count: params.pieceCount,
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}

/**
 * パズルクリア時。
 * clear_seconds は game_start（最初のピース選択）からの経過秒数。
 */
export function trackPuzzleComplete(params: {
  puzzleId: string;
  difficulty: string;
  pieceCount: number;
  clearSeconds: number;
  sourcePage?: string;
}): void {
  trackEvent('puzzle_clear', {
    puzzle_id: params.puzzleId,
    difficulty: params.difficulty,
    piece_count: params.pieceCount,
    clear_seconds: params.clearSeconds,
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}

/**
 * パズルカードを選んだ時（難易度付きのパズルをクリック）。
 * ランディングページの JS からも直接 gtag() で送信している。
 */
export function trackDifficultySelect(params: {
  difficulty: string;
  sourcePage?: string;
}): void {
  trackEvent('difficulty_select', {
    difficulty: params.difficulty,
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}

/** チュートリアル表示開始時 */
export function trackTutorialStart(params: { sourcePage?: string } = {}): void {
  trackEvent('tutorial_start', {
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}

/** 「次のパズルへ」を押した時 */
export function trackNextPuzzle(params: {
  fromPuzzleId: string;
  toPuzzleId: string;
  difficulty: string;
  sourcePage?: string;
}): void {
  trackEvent('next_puzzle', {
    from_puzzle_id: params.fromPuzzleId,
    to_puzzle_id: params.toPuzzleId,
    difficulty: params.difficulty,
    source_page: params.sourcePage ?? (typeof location !== 'undefined' ? location.pathname : ''),
  });
}


/** User selected a share destination. Does not imply a post was published. */
export function trackShareClick(destination: 'native' | 'x' | 'line' | 'copy'): void {
  trackEvent('share_click', { destination });
}

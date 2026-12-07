import { afterEach, describe, expect, it, vi } from 'vitest';
import { trackPuzzleStart, trackPuzzleComplete, trackShareClick } from '../analytics';

afterEach(() => vi.unstubAllGlobals());
const puzzle = { puzzleId: '20261207_002', difficulty: 'Medium', pieceCount: 4 };
describe('SoChi GA4 events', () => {
  it('reports a game start and clear with the puzzle and elapsed seconds', () => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackPuzzleStart(puzzle);
    trackPuzzleComplete({ ...puzzle, clearSeconds: 124 });
    expect(gtag).toHaveBeenNthCalledWith(1, 'event', 'game_start', expect.objectContaining({ puzzle_id: puzzle.puzzleId }));
    expect(gtag).toHaveBeenNthCalledWith(2, 'event', 'puzzle_clear', expect.objectContaining({ puzzle_id: puzzle.puzzleId, clear_seconds: 124 }));
    expect(gtag).toHaveBeenCalledTimes(2);
  });
  it.each(['native', 'x', 'line', 'copy'] as const)('reports the %s destination, without user data', (destination) => {
    const gtag = vi.fn();
    vi.stubGlobal('window', { gtag });
    trackShareClick(destination);
    expect(gtag).toHaveBeenCalledExactlyOnceWith('event', 'share_click', { destination });
  });
  it('does not throw when tracking is disabled', () => {
    vi.stubGlobal('window', {});
    expect(() => trackPuzzleStart(puzzle)).not.toThrow();
  });
});

export const PIECE_ARROWS_KEY = 'pieceArrows';

export function arrowsOn(): boolean {
  return document.documentElement.getAttribute('data-arrows') !== 'off';
}

export function chooseArrows(on: boolean): void {
  try {
    if (on) localStorage.removeItem(PIECE_ARROWS_KEY);
    else localStorage.setItem(PIECE_ARROWS_KEY, 'off');
  } catch {}
  const root = document.documentElement;
  if (on) root.removeAttribute('data-arrows');
  else root.setAttribute('data-arrows', 'off');
  document.dispatchEvent(new CustomEvent('arrows-changed', { detail: on }));
}

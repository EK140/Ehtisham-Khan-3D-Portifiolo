export const setCursorHover = (v: boolean) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('cursor-hover', { detail: v }));
};

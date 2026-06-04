export const LOCALE_SCROLL_POSITION_KEY = "locale-switch-scroll-y";
export const LOCALE_SCROLL_PENDING_KEY = "locale-switch-pending";
export const LOCALE_SCROLL_HIDDEN_CLASS = "locale-switch-hidden";

export function storeLocaleScrollPosition() {
  if (typeof window === "undefined") {
    return;
  }

  window.sessionStorage.setItem(
    LOCALE_SCROLL_POSITION_KEY,
    String(window.scrollY),
  );
  window.sessionStorage.setItem(LOCALE_SCROLL_PENDING_KEY, "1");
  document.documentElement.classList.add(LOCALE_SCROLL_HIDDEN_CLASS);
}

export function restoreLocaleScrollPosition() {
  if (typeof window === "undefined") {
    return;
  }

  const isPending =
    window.sessionStorage.getItem(LOCALE_SCROLL_PENDING_KEY) === "1";
  const stored = window.sessionStorage.getItem(LOCALE_SCROLL_POSITION_KEY);

  if (!isPending) {
    document.documentElement.classList.remove(LOCALE_SCROLL_HIDDEN_CLASS);
    return;
  }

  if (!stored) {
    window.sessionStorage.removeItem(LOCALE_SCROLL_PENDING_KEY);
    document.documentElement.classList.remove(LOCALE_SCROLL_HIDDEN_CLASS);
    return;
  }

  window.sessionStorage.removeItem(LOCALE_SCROLL_POSITION_KEY);
  window.sessionStorage.removeItem(LOCALE_SCROLL_PENDING_KEY);

  const scrollY = Number(stored);

  if (!Number.isFinite(scrollY)) {
    document.documentElement.classList.remove(LOCALE_SCROLL_HIDDEN_CLASS);
    return;
  }

  const restore = () => {
    window.scrollTo(0, scrollY);
  };

  requestAnimationFrame(() => {
    restore();
    requestAnimationFrame(restore);
  });

  window.setTimeout(restore, 80);
  window.setTimeout(restore, 220);
  window.setTimeout(restore, 450);
  window.setTimeout(() => {
    document.documentElement.classList.remove(LOCALE_SCROLL_HIDDEN_CLASS);
  }, 40);
}

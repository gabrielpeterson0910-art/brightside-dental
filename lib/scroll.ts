export function scrollToEl(el: HTMLElement, offset = -100) {
  if (window.__lenis) window.__lenis.scrollTo(el, { offset });
  else el.scrollIntoView({ behavior: "smooth" });
}

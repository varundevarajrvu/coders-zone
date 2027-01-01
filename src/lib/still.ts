/** Motion is off when the system asks for less of it, or when the visitor pressed the button in the top bar. */
export const still = () => document.documentElement.hasAttribute("data-still");

/** Runs in the head, before anything is painted. */
export const setUp = `(() => {
  let choice = null;
  try { choice = localStorage.getItem("coders-zone:motion"); } catch {}
  const root = document.documentElement;
  root.toggleAttribute("data-still", choice ? choice === "off" : matchMedia("(prefers-reduced-motion: reduce)").matches);
  root.setAttribute("data-js", "");
})()`;

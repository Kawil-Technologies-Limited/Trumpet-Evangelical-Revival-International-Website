// Environment flags set by the inline <head> script.
const html = document.documentElement;

export const motionOK = () => html.classList.contains("motion-ok") && !html.classList.contains("motion-fallback");
export const saveData = () => html.classList.contains("save-data");
export const finePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
export const isDesktop = () => window.matchMedia("(min-width: 992px)").matches;

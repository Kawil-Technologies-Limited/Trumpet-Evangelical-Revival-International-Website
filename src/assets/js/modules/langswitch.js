// Language menu (<details data-langswitch>): close it when tapping elsewhere or pressing Escape.
export function initLangSwitch() {
  const menus = [...document.querySelectorAll("[data-langswitch]")];
  if (!menus.length) return;
  document.addEventListener("click", (e) => menus.forEach((d) => d.open && !d.contains(e.target) && (d.open = false)));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    menus.forEach((d) => {
      if (d.open) {
        d.open = false;
        d.querySelector("summary")?.focus();
      }
    });
  });
}

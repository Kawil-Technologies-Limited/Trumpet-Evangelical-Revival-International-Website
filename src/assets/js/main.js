// TERIn — site JavaScript entry. Each module is small and progressive:
// every page works without JavaScript; this layer adds motion and comfort.

// Bootstrap components used across the site (ES source modules, no Popper needed)
import "bootstrap/js/src/offcanvas.js";
import "bootstrap/js/src/collapse.js";
import "bootstrap/js/src/modal.js";
import "bootstrap/js/src/tab.js";
import Toast from "bootstrap/js/src/toast.js";

import { initScroll } from "./modules/scroll.js";
import { initHeader } from "./modules/header.js";
import { initReveal } from "./modules/reveal.js";
import { initFloating } from "./modules/floating.js";
import { initForms } from "./modules/forms.js";
import { initSearch } from "./modules/search.js";
import { initStory } from "./modules/story.js";
import { initGlobe } from "./modules/globe.js";
import { initFilters } from "./modules/filters.js";
import { initGallery } from "./modules/gallery.js";
import { initTiers } from "./modules/tiers.js";
import { initCopy } from "./modules/copy.js";
import { initDrafts } from "./modules/drafts.js";
import { initCharCount } from "./modules/charcount.js";
import { initWizards } from "./modules/wizard.js";
import { initMaps } from "./modules/map.js";
import { initGive } from "./modules/give.js";
import { initPrayer } from "./modules/prayer.js";
import { initConditional } from "./modules/conditional.js";
import { initCountdowns } from "./modules/countdown.js";
import { initFacets } from "./modules/facets.js";
import { initMedia } from "./modules/media.js";
import { initOffline } from "./modules/offline.js";
import { initAnalytics } from "./modules/analytics.js";
import { initDevotional } from "./modules/devotional.js";
import { initLangSwitch } from "./modules/langswitch.js";

window.__terinReady = true;

// Essentials first; scroll effects and the globe start when the browser is idle,
// so the page becomes interactive sooner on slower phones.
const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));

initScroll();
initHeader();
initFloating();
initForms();
initSearch();
initFilters();
initCountdowns(); // before facets: removes events that have already ended
initFacets();
initMedia();
initOffline();
initAnalytics();
initTiers();
initCopy();
initWizards();
initPrayer();
initConditional();
initCharCount();
initDrafts(); // after the form helpers, so restored values update them
initGive();
initDevotional();
initLangSwitch();
initMaps();
idle(() => {
  initReveal();
  initStory();
}, { timeout: 1200 });
idle(() => initGallery(), { timeout: 2000 });
idle(() => initGlobe(), { timeout: 2500 });

// Toast triggers: <button data-toast="#toastId">
document.querySelectorAll("[data-toast]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const el = document.querySelector(btn.dataset.toast);
    if (el) Toast.getOrCreateInstance(el).show();
  }),
);

// Swipeable lightbox for [data-gallery] links. Loaded only on pages that have galleries.
export async function initGallery() {
  const links = document.querySelectorAll("a[data-gallery]");
  if (!links.length) return;
  try {
    const [{ default: GLightbox }] = await Promise.all([import("glightbox/src/js/glightbox.js"), import("glightbox/dist/css/glightbox.min.css")]);
    GLightbox({ selector: "a[data-gallery]", loop: true, touchNavigation: true, closeOnOutsideClick: true });
  } catch {
    // Links still open the image directly
  }
}

// Prepares every photo uploaded through the content admin (src/uploads/) before the pages are built.
// Returns how many were processed; templates use the {% media %} / {% upload %} shortcodes, not this value.
import { processUploads } from "../_config/uploads.js";

export default async function () {
  return { count: await processUploads() };
}

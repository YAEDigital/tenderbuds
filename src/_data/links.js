// Contact links built once from site.json, so the HTML has real hrefs before any JS runs.
// main.js builds the same URLs at runtime (its SCHOOL block duplicates phone and placeId).
import { readFileSync } from "node:fs";
const site = JSON.parse(readFileSync(new URL("./site.json", import.meta.url), "utf8"));
const q = encodeURIComponent(site.mapsQuery);
export default {
  tel: `tel:+${site.phone}`,
  dir: `https://www.google.com/maps/dir/?api=1&destination=${q}&destination_place_id=${site.placeId}`,
  maps: `https://www.google.com/maps/search/?api=1&query=${q}&query_place_id=${site.placeId}`,
  review: `https://search.google.com/local/writereview?placeid=${site.placeId}`,
};

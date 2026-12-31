import { LEAFLET_CSS, LEAFLET_JS, OVERLAP_COLORS, TILES } from "./config.js";
import { overlapLevels } from "./gpx.js";
import { state } from "./state.js";

export let map = null;
let overlayGroup = null;

function loadLeaflet() {
	if (window.L) return Promise.resolve();
	return new Promise((resolve, reject) => {
		const css = document.createElement("link");
		css.rel = "stylesheet";
		css.href = LEAFLET_CSS;
		document.head.appendChild(css);
		const js = document.createElement("script");
		js.src = LEAFLET_JS;
		js.onload = resolve;
		js.onerror = () => reject(new Error("Could not load the map library. Check your internet connection."));
		document.head.appendChild(js);
	});
}

export async function ensureMap() {
	if (map) return;
	await loadLeaflet();
	map = L.map("map");
	map.setView([20, 0], 2);
	L.tileLayer(TILES.url, { maxZoom: 19, attribution: TILES.attribution }).addTo(map);
	overlayGroup = L.layerGroup().addTo(map);
}

export function clearOverlay() {
	if (overlayGroup) overlayGroup.clearLayers();
}

export function drawOverlay(it) {
	clearOverlay();
	const pts = it.latlngs;
	const levels = overlapLevels(pts);
	const palette = OVERLAP_COLORS[state.theme];
	let start = 0;
	for (let i = 1; i <= pts.length; i++) {
		if (i < pts.length && levels[i] === levels[start]) continue;
		const color = palette[Math.min(levels[start], palette.length) - 1];
		L.polyline(pts.slice(start, Math.min(i + 1, pts.length)), {
			color,
			weight: 5,
			opacity: 1,
			interactive: false,
		}).addTo(overlayGroup);
		start = i;
	}
}

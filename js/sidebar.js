import { map } from "./map.js";
import { $ } from "./state.js";

const app = $("app");

export const isMobile = () => window.matchMedia("(max-width: 700px)").matches;

export function setCollapsed(collapsed) {
	app.classList.toggle("collapsed", collapsed);
	$("expand").hidden = !collapsed;
	if (map) map.invalidateSize();
}

export function initSidebar() {
	$("collapse").onclick = () => setCollapsed(true);
	$("expand").onclick = () => setCollapsed(false);
	$("map").addEventListener("click", () => {
		if (isMobile() && !app.classList.contains("collapsed")) setCollapsed(true);
	});
}

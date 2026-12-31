import { drawOverlay } from "./map.js";
import { $, state } from "./state.js";

export function applyTheme() {
	document.documentElement.dataset.theme = state.theme;
	$("themeBtn").textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
	if (state.active) drawOverlay(state.active);
}

export function initTheme() {
	$("themeBtn").onclick = () => {
		state.theme = state.theme === "dark" ? "light" : "dark";
		applyTheme();
	};
	applyTheme();
}

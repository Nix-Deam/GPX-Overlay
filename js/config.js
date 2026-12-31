export const BASE = { color: "#e11d48", weight: 3, opacity: 0.6 };
export const FAST = { ...BASE, color: "#2563eb" };
export const FAST_SPEED = 2.8;

export const SPEED_UNITS = {
	ms: { label: "m/s", factor: 1 },
	fts: { label: "ft/s", factor: 3.28084 },
	mph: { label: "mph", factor: 2.23694 },
	kmh: { label: "km/h", factor: 3.6 },
};

export const OVERLAP_COLORS = {
	light: ["#fde047", "#f97316", "#dc2626", "#7e22ce", "#111827"],
	dark: ["#fde047", "#f97316", "#dc2626", "#c026d3", "#ffffff"],
};

export const TILES = {
	url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
	attribution: "&copy; OpenStreetMap contributors",
};

export const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
export const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

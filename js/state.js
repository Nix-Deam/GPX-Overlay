import { FAST_SPEED } from "./config.js";

export const state = {
	theme: "dark",
	active: null,
	items: [],
	speedThreshold: FAST_SPEED,
	speedUnit: "ms",
};

export const $ = (id) => document.getElementById(id);

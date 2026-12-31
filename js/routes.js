import { BASE, FAST, SPEED_UNITS } from "./config.js";
import { fmtDuration } from "./gpx.js";
import { clearOverlay, drawOverlay, map } from "./map.js";
import { $, state } from "./state.js";
import { isMobile, setCollapsed } from "./sidebar.js";

const list = $("list");
const sortKey = $("sortKey");
const sortDir = $("sortDir");
let asc = true;

function select(it) {
	if (isMobile()) setCollapsed(true);
	if (state.active) {
		state.active.line.setStyle(state.active.style);
		state.active.el.classList.remove("active");
	}
	state.active = it;
	it.line.bringToFront().setStyle({ opacity: 0, weight: 8 });
	drawOverlay(it);
	it.el.classList.add("active");
	map.fitBounds(it.line.getBounds(), { padding: [30, 30] });
}

function deselect() {
	if (!state.active) return;
	state.active.line.setStyle(state.active.style);
	state.active.el.classList.remove("active");
	state.active = null;
	clearOverlay();
}

function resort() {
	const k = sortKey.value;
	state.items.sort((a, b) => (asc ? a[k] - b[k] : b[k] - a[k]));
	state.items.forEach((i) => list.appendChild(i.el));
	sortDir.innerHTML = asc ? "&uarr;" : "&darr;";
}

const HIT_PX = 10;

function routesAt(latlng) {
	const p = map.latLngToLayerPoint(latlng);
	return state.items.filter((it) => {
		if (!it.line.getBounds().pad(0.05).contains(latlng)) return false;
		const pts = it.line.getLatLngs().map((ll) => map.latLngToLayerPoint(ll));
		return pts.some((b, i) => i > 0 && L.LineUtil.pointToSegmentDistance(p, pts[i - 1], b) <= HIT_PX);
	});
}

function openChooser(latlng, hits) {
	hits = [...hits].sort((a, b) => b.time - a.time);
	const box = document.createElement("div");
	const title = document.createElement("b");
	title.textContent = `${hits.length} routes here`;
	box.appendChild(title);
	const scroller = document.createElement("div");
	scroller.className = "chooser";
	box.appendChild(scroller);
	for (const it of hits) {
		const btn = document.createElement("button");
		btn.className = "pick";
		btn.textContent = it.label;
		btn.onclick = () => {
			map.closePopup();
			select(it);
			it.el.scrollIntoView({ block: "nearest" });
		};
		scroller.appendChild(btn);
	}
	L.popup().setLatLng(latlng).setContent(box).openOn(map);
}

export function initSort() {
	sortKey.onchange = resort;
	sortDir.onclick = () => {
		asc = !asc;
		resort();
	};
}

function styleItem(it) {
	const fast = it.maxSpeed >= state.speedThreshold;
	it.style = fast ? FAST : BASE;
	if (it !== state.active) it.line.setStyle(it.style);
	it.el.querySelector(".dot").style.background = it.style.color;
	it.el.querySelector(".bike").textContent = fast ? "🏃‍♀️" : "";
}

const speedInput = $("speed");
const speedUnit = $("speedUnit");
const showSpeed = () => {
	speedInput.value = +(state.speedThreshold * SPEED_UNITS[state.speedUnit].factor).toFixed(2);
};

export function initSpeed() {
	for (const [key, u] of Object.entries(SPEED_UNITS)) speedUnit.add(new Option(u.label, key));
	speedUnit.value = state.speedUnit;
	showSpeed();
	speedInput.oninput = () => {
		const v = parseFloat(speedInput.value);
		if (!(v >= 0)) return;
		state.speedThreshold = v / SPEED_UNITS[state.speedUnit].factor;
		state.items.forEach(styleItem);
	};
	speedUnit.onchange = () => {
		state.speedUnit = speedUnit.value;
		showSpeed();
	};
}

export function render(valid) {
	state.items.forEach((i) => map.removeLayer(i.line));
	state.items.length = 0;
	list.innerHTML = "";
	clearOverlay();
	state.active = null;
	map.off("click", deselect).on("click", deselect);

	const all = L.featureGroup();
	for (const r of valid) {
		const label = r.time ? r.time.toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : r.file;
		const km = (r.meters / 1000).toFixed(2);
		const miles = (r.meters / 1609.344).toFixed(2);
		const info = `${km} km (${miles} mi) &middot; ${fmtDuration(r.seconds)}`;
		const style = r.maxSpeed >= state.speedThreshold ? FAST : BASE;
		const line = L.polyline(r.latlngs, style).bindTooltip(`${label}<br>${info}`, { sticky: true }).addTo(map);
		all.addLayer(line);

		const el = document.createElement("div");
		el.className = "item";
		el.innerHTML =
			`<span class="dot" style="background:${style.color}"></span>` +
			`<div><span class="bike">${style === FAST ? "🏃 " : ""}</span>${label}<br><small>${info}</small></div>`;

		const it = { line, el, style, label, latlngs: r.latlngs, maxSpeed: r.maxSpeed, time: +r.time || 0, seconds: r.seconds, meters: r.meters };
		state.items.push(it);
		el.onclick = () => select(it);
		line.on("mouseover", (e) => {
			const hits = state.active ? [] : routesAt(e.latlng);
			const sorted = [...hits].sort((a, b) => b.time - a.time);
			const more = sorted.length > 10 ? `<br>+${sorted.length - 10} more` : "";
			line.setTooltipContent(
				hits.length > 1
					? `${sorted
							.slice(0, 10)
							.map((h) => h.label)
							.join("<br>")}${more}<br><i>Click to choose</i>`
					: `${label}<br>${info}`,
			);
		});
		line.on("click", (e) => {
			L.DomEvent.stopPropagation(e);
			const hits = state.active ? [] : routesAt(e.latlng);
			if (hits.length > 1) return openChooser(e.latlng, hits);
			select(it);
			el.scrollIntoView({ block: "nearest" });
		});
		list.appendChild(el);
	}

	$("count").textContent = `${valid.length} route${valid.length === 1 ? "" : "s"}`;
	const totalMeters = valid.reduce((s, r) => s + r.meters, 0);
	const totalSeconds = valid.reduce((s, r) => s + r.seconds, 0);
	$("totals").textContent = `${(totalMeters / 1000).toFixed(1)} km (${(totalMeters / 1609.344).toFixed(1)} mi) \u00b7 ${fmtDuration(totalSeconds)}`;
	asc = true;
	sortKey.value = "time";
	resort();
	map.fitBounds(all.getBounds());
}

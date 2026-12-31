function haversine([lat1, lon1], [lat2, lon2]) {
	const R = 6371000;
	const rad = Math.PI / 180;
	const dLat = (lat2 - lat1) * rad;
	const dLon = (lon2 - lon1) * rad;
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(a));
}

export function parseGpx(text) {
	const doc = new DOMParser().parseFromString(text, "application/xml");
	const pts = [...doc.getElementsByTagName("trkpt")];
	const latlngs = pts.map((p) => [+p.getAttribute("lat"), +p.getAttribute("lon")]);
	const timeAt = (p) => {
		const t = p && p.getElementsByTagName("time")[0];
		return t ? new Date(t.textContent) : null;
	};
	const time = timeAt(pts[0]);
	const end = timeAt(pts[pts.length - 1]);
	let meters = 0;
	let maxSpeed = 0;
	for (const p of pts) {
		const s = p.getElementsByTagName("speed")[0];
		if (s) maxSpeed = Math.max(maxSpeed, +s.textContent);
	}
	for (let i = 1; i < latlngs.length; i++) meters += haversine(latlngs[i - 1], latlngs[i]);
	return { latlngs, time, meters, maxSpeed, seconds: time && end ? (end - time) / 1000 : 0 };
}

export function fmtDuration(s) {
	const h = Math.floor(s / 3600);
	const m = Math.floor((s % 3600) / 60);
	const sec = Math.floor(s % 60);
	return h ? `${h}h ${m}m` : m ? `${m}m ${sec}s` : `${sec}s`;
}

export function overlapLevels(latlngs) {
	const CELL = 0.00025;
	const GAP = 15;
	const state = new Map();
	return latlngs.map(([lat, lng], i) => {
		const key = Math.floor(lat / CELL) + "," + Math.floor(lng / CELL);
		const s = state.get(key);
		if (!s) {
			state.set(key, { last: i, level: 1 });
			return 1;
		}
		if (i - s.last > GAP) s.level++;
		s.last = i;
		return s.level;
	});
}

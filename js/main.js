import { parseGpx } from "./gpx.js";
import { ensureMap, map } from "./map.js";
import { initSort, initSpeed, render } from "./routes.js";
import { initSidebar, isMobile, setCollapsed } from "./sidebar.js";
import { $ } from "./state.js";
import { initTheme } from "./theme.js";

function showError(msg) {
	$("error").textContent = msg;
	$("error").hidden = !msg;
}

async function handleFiles(files) {
	files = files.filter((f) => f.name.toLowerCase().endsWith(".gpx"));
	if (!files.length) return showError("Please select one or more .gpx files.");
	showError("");

	const routes = await Promise.all(files.map(async (f) => ({ file: f.name, ...parseGpx(await f.text()) })));
	const valid = routes.filter((r) => r.latlngs.length);
	if (!valid.length) return showError("No route points were found in the selected files.");

	try {
		await ensureMap();
	} catch (e) {
		return showError(e.message);
	}
	$("entry").hidden = true;
	$("app").hidden = false;
	$("themeRow").appendChild($("themeBtn"));
	setCollapsed(isMobile());
	map.invalidateSize();
	render(valid);
}

const input = $("files");
$("pick").onclick = () => input.click();
$("change").onclick = () => input.click();
input.onchange = () => {
	handleFiles([...input.files]);
	input.value = "";
};

const drop = $("drop");
["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.add("over")));
["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
drop.addEventListener("drop", (e) => handleFiles([...e.dataTransfer.files]));
["dragover", "drop"].forEach((ev) => window.addEventListener(ev, (e) => e.preventDefault()));

initSort();
initSpeed();
initSidebar();
initTheme();

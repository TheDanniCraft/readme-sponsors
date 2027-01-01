const names = ["top", "sponsors"];
const marks = (name) => [`<!-- portal:${name}:start -->`, `<!-- portal:${name}:end -->`];
const count = (text, part) => text.split(part).length - 1;

/** Turns lines like "border: #ffffff" into the address the donation page understands. */
export function styleQuery(style, css) {
	const lines = style.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
	const entries = lines.map((line) => {
		const [, name, value] = line.match(/^([a-z]+)\s*:\s*(.+)$/) ?? [];
		if (!name || name === "css") throw new Error(`This line of "style" should look like "border: #ffffff": ${line}`);
		return [name, value.replace(/^(["'])(.*)\1$/, "$2")];
	});
	const rules = css.replace(/\s+/g, " ").trim();
	if (rules) entries.push(["css", rules]);
	return entries.length ? `?${new URLSearchParams(entries)}` : "";
}

/** Replaces only what stands between the marks. Everything else stays exactly as it is. */
export function updateReadme(text, blocks) {
	const newline = text.includes("\r\n") ? "\r\n" : "\n";
	let found = 0;
	for (const name of names) {
		const [start, end] = marks(name);
		if (!count(text, start) && !count(text, end)) continue;
		if (count(text, start) !== 1 || count(text, end) !== 1 || text.indexOf(start) > text.indexOf(end)) throw new Error(`"${name}" needs exactly one start and one end mark, in this order.`);
		const block = blocks?.[name];
		if (typeof block !== "string" || !block || block.length > 200_000 || block.includes("<!--")) throw new Error(`The donation page sent nothing usable for "${name}".`);
		found++;
		const from = text.indexOf(start) + start.length;
		text = text.slice(0, from) + newline + block.trim().replaceAll(/\r?\n/g, newline) + newline + text.slice(text.indexOf(end));
	}
	if (!found) throw new Error(`No marks found. Put these two lines where the sponsor should appear:\n${marks("top").join("\n")}`);
	return text;
}

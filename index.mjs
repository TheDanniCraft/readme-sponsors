import { appendFileSync } from "node:fs";
import { styleQuery, updateReadme } from "./update-readme.mjs";

const input = (name) => (process.env[`INPUT_${name.toUpperCase()}`] ?? "").trim();
const { GITHUB_REPOSITORY: repository, GITHUB_API_URL: api = "https://api.github.com", GITHUB_OUTPUT: output } = process.env;
const branchName = "sponsors-in-readme";

async function ask(url, options = {}) {
	const response = await fetch(url, { ...options, signal: AbortSignal.timeout(20_000) });
	if (!response.ok) {
		const error = new Error(`${options.method ?? "GET"} ${new URL(url).pathname} answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
		throw Object.assign(error, { status: response.status });
	}
	return response.status === 204 ? null : response.json();
}
const github = (path, method = "GET", body) =>
	ask(`${api}/repos/${repository}${path}`, {
		method,
		headers: { Authorization: `Bearer ${input("token")}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
		...(body ? { body: JSON.stringify(body) } : {}),
	});

async function run() {
	const file = input("file").split("/").map(encodeURIComponent).join("/");
	const { blocks } = await ask(`${input("url").replace(/\/+$/, "")}/api/readme/${encodeURIComponent(input("project"))}${styleQuery(input("style"), input("css"))}`);
	const { default_branch: base } = await github("");
	const read = (branch) => github(`/contents/${file}?ref=${encodeURIComponent(branch)}`);
	const write = (branch, content, sha) => github(`/contents/${file}`, "PUT", { branch, sha, message: input("message"), content: Buffer.from(content).toString("base64") });

	const current = await read(base);
	const before = Buffer.from(current.content, "base64").toString("utf8");
	const after = updateReadme(before, blocks);
	if (after === before) return false;
	if (input("pull-request") !== "true") {
		await write(base, after, current.sha);
		return true;
	}

	// The branch is only ours, so it always starts again from the newest state.
	const { object } = await github(`/git/ref/heads/${encodeURIComponent(base)}`);
	const owner = repository.split("/")[0];
	const [open] = await github(`/pulls?state=open&head=${owner}:${branchName}&base=${encodeURIComponent(base)}`);
	if (open) {
		const waiting = await read(branchName);
		if (Buffer.from(waiting.content, "base64").toString("utf8") === after) return false;
		await write(branchName, after, waiting.sha);
		return true;
	}
	try {
		await github("/git/refs", "POST", { ref: `refs/heads/${branchName}`, sha: object.sha });
	} catch (error) {
		if (error.status !== 422) throw error;
		await github(`/git/refs/heads/${branchName}`, "PATCH", { sha: object.sha, force: true });
	}
	await write(branchName, after, current.sha);
	const pull = await github("/pulls", "POST", { title: input("message"), head: branchName, base, body: "The sponsors changed. This pull request was opened by the sponsors action." });
	const labels = input("labels").split(",").map((label) => label.trim()).filter(Boolean);
	if (labels.length) await github(`/issues/${pull.number}/labels`, "POST", { labels });
	return true;
}

try {
	const changed = await run();
	console.log(changed ? "The README was updated." : "Nothing changed.");
	if (output) appendFileSync(output, `changed=${changed}\n`);
} catch (error) {
	// Line breaks have to be written like this in a message for GitHub.
	console.log(`::error::${error.message.replaceAll("%", "%25").replaceAll("\r", "%0D").replaceAll("\n", "%0A")}`);
	process.exitCode = 1;
}

// Creates .secrets.json for `npm run deploy`: asks for the site password without
// echoing it and generates a random session-signing key. The file is git-ignored
// and readable only by you. Re-run it to change the password (this signs everyone out).

import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";

const out = path.resolve(import.meta.dirname, "..", ".secrets.json");

function askHidden(question) {
	return new Promise((resolve) => {
		const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
		rl._writeToOutput = (s) => {
			if (s.includes(question)) {
				rl.output.write(s);
			}
		};
		rl.question(question, (answer) => {
			rl.close();
			process.stdout.write("\n");
			resolve(answer);
		});
	});
}

const password = await askHidden("New site password (12+ characters; a few random words works well): ");
if (password.length < 12) {
	console.error("Too short. Use at least 12 characters.");
	process.exit(1);
}
const confirm = await askHidden("Type it again: ");
if (confirm !== password) {
	console.error("The two entries did not match. Nothing was written.");
	process.exit(1);
}

const secrets = { SITE_PASSWORD: password, SESSION_SECRET: randomBytes(48).toString("base64url") };
fs.writeFileSync(out, `${JSON.stringify(secrets, null, "\t")}\n`, { mode: 0o600 });
console.log(`Wrote ${path.basename(out)}. Run \`npm run deploy\` to publish with these secrets.`);

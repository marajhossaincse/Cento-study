// Creates .secrets.json for `npm run deploy`: asks for the tutor password without
// echoing it and generates a random session-signing key. The file is git-ignored
// and readable only by you. Re-run it to change the tutor password; this also renews
// the signing key, so every student and the tutor are signed out once.
// Student passwords are separate: manage them on the Students page.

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

const password = await askHidden("New tutor password (16+ characters; four or more random words works well): ");
if (password.length < 16) {
	console.error("Too short. Use at least 16 characters: this password can manage every student.");
	process.exit(1);
}
const confirm = await askHidden("Type it again: ");
if (confirm !== password) {
	console.error("The two entries did not match. Nothing was written.");
	process.exit(1);
}

const secrets = { ADMIN_PASSWORD: password, SESSION_SECRET: randomBytes(48).toString("base64url") };
fs.writeFileSync(out, `${JSON.stringify(secrets, null, "\t")}\n`, { mode: 0o600 });
console.log(`Wrote ${path.basename(out)}. Sign in as "tutor" with this password after \`npm run deploy\`.`);

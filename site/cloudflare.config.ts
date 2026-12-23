import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/worker/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "past-papers",
		compatibilityDate: "2026-12-17",
		entrypoint,
		// The Worker checks the session before any file or page is served.
		assets: {
			runWorkerFirst: true,
		},
		// Logs only. Traces and Issues are left off to stay inside the free plan.
		observability: {
			enabled: true,
			logs: { enabled: true },
		},
		env: {
			ASSETS: bindings.assets(),
			// Created on first `cf deploy` if no id is given.
			PROGRESS: bindings.kv(),
			// The tutor signs in with this username and the ADMIN_PASSWORD secret.
			ADMIN_USERNAME: bindings.text("tutor"),
			ADMIN_PASSWORD: bindings.secret(),
			SESSION_SECRET: bindings.secret(),
		},
	},
});

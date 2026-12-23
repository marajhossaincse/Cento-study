import workersLint from "@cloudflare/oxlint-config/vite-plus";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflare()],
	fmt: { useTabs: true, printWidth: 140, ignorePatterns: ["public/**"] },
	lint: {
		extends: [workersLint],
		env: workersLint.env,
		options: { typeAware: true, typeCheck: true },
		ignorePatterns: [...(workersLint.ignorePatterns ?? []), "public/**"],
		overrides: [
			{
				// Build scripts run in Node and report progress on the console.
				files: ["scripts/**"],
				rules: { "no-console": "off" },
			},
			{
				// `import * as entrypoint` lets defineConfig infer the Worker's types.
				// cf only reads the entrypoint's path and doesn't load the module.
				files: ["cloudflare.config.ts"],
				rules: { "import/no-namespace": "off" },
			},
			{
				// Workers Logs captures console output from the Worker.
				files: ["src/**"],
				rules: {
					"no-console": ["error", { allow: ["log", "warn", "error"] }],
				},
			},
		],
	},
});

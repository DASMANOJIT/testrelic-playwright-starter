# Loop & Co. — Playwright starter

An independent, fictional handmade accessories storefront for a TestRelic AI Developer Relations internship case study. The single-page site has a responsive navigation, introductory hero, three locally defined products, an about section and a footer. The sample is ready for a reviewer to add TestRelic to the existing Playwright setup.

## Stack and tested environment

| Tool | Version |
| --- | --- |
| Node.js | 22.13.1 |
| pnpm | 12.3.4 |
| Next.js | 16.5.2 |
| React / React DOM | 19.3.1 |
| TypeScript | 5.9.3 |
| Tailwind CSS / Turbopack loader | 4.3.3 |
| Playwright | 1.66.0 |
| ESLint | 9.39.5 |

The lockfile pins the installed dependency versions. Next.js requires Node.js 20.9.0 or later. ESLint 9 and TypeScript 5.9 satisfy the installed Next ESLint configuration and plugins' peer ranges. The existing `pnpm-workspace.yaml` denies dependency build scripts for `sharp` and `unrs-resolver`. The storefront uses locally resized JPEGs directly through Next Image, so it needs no on-demand image optimisation.

## Reproduce locally

Copy the delivered project files, including hidden source files such as `.gitignore` and `.env.example`, into a clean folder. Include `pnpm-lock.yaml`, `pnpm-workspace.yaml`, all configuration files, `src/`, `public/`, and `tests/`. Generated folders such as `node_modules`, `.next` and `test-results` can be recreated locally. Use the Node.js and pnpm versions above.

Run the following commands from that folder.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm dev --hostname 127.0.0.1
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Stop the development server with Ctrl+C when finished. Browser installation and package installation require registry/download access; the running storefront uses local images, local product data and system fonts. On Linux, install Chromium's OS dependencies using `pnpm exec playwright install --with-deps chromium` if required by your system.

Use these commands for a production preview.

```sh
pnpm build
pnpm start --hostname 127.0.0.1
```

## Run Playwright

Playwright starts its own local Next.js server at `http://127.0.0.1:4173` and shuts it down at the end. The port must be available. A separate server is unnecessary. The single Chromium project uses the Desktop Chrome device preset, one worker and zero retries. The mobile test explicitly sets a 390 × 844 viewport.

Run all four tests with the following command.

```sh
pnpm exec playwright test
```

Run the exact primary test used for the tutorial workflow with the following command.

```sh
pnpm exec playwright test storefront.spec.ts --grep 'public page and metadata /$' --workers=1
```

The suite covers four independent scenarios.

| Test | Coverage |
| --- | --- |
| `public page and metadata /` | HTTP 200, main heading, page title, description and collection CTA |
| `all three product cards are visible` | Three named cards and successfully loaded product images |
| `collection navigation works` | Hero and navigation anchors reach the collection |
| `mobile layout and navigation are usable` | Mobile heading, no horizontal overflow, stacked cards and usable section links |

Playwright prints a list report and saves JSON to `test-results/results.json`. Failure screenshots and traces are retained under `test-results/`. Video recording is off. Each run replaces its output directory, so retain previous results separately if you need historical comparisons.

## Future TestRelic integration (SDK 2.17.0)

The active starter uses standard `@playwright/test` imports and native reporters. These instructions are for the reviewer to perform in their own copy after the baseline test passes.

### 1. Install the exact SDK version

```sh
pnpm add -D -E @testrelic/playwright-analytics@2.17.0
pnpm view @testrelic/playwright-analytics@2.17.0 scripts peerDependencies
```

The published SDK declares `@playwright/test >=1.35.0` and a `postinstall` script (`node scripts/postinstall.cjs`). The declared peer range includes Playwright 1.66.0. If pnpm reports a blocked lifecycle script, review the package's postinstall code and intended effects before approving it. For example, after the package is resolved, inspect the installed `node_modules/@testrelic/playwright-analytics/scripts/postinstall.cjs` without executing it. If it is acceptable, run `pnpm approve-builds` and select only the TestRelic SDK. Review any resulting changes to `pnpm-workspace.yaml` and the lockfile. Keep the other existing build decisions in place.

### 2. Change the Playwright wrapper

In `playwright.config.ts`, replace the `defineConfig` import with the TestRelic wrapper and keep the `devices` import from Playwright.

```ts
import { defineConfig } from "@testrelic/playwright-analytics";
import { devices } from "@playwright/test";
```

Keep the entire existing configuration object (including native list/JSON reporters, Chromium, local web server and failure settings) as the first argument. Replace the final `});` of the call with the closing object and second argument below.

```ts
}, {
  outputPath: "./test-results/testrelic-timeline.json",
  includeNetworkStats: true,
  cloud: {
    apiKey: process.env.TESTRELIC_API_KEY,
  },
});
```

The 2.17.0 declaration exports `defineConfig(config, reporterOptions)` from the SDK root. The wrapper appends the TestRelic reporter and supplies defaults, while explicitly supplied Playwright settings take priority. The `cloud.apiKey` and `outputPath` fields are present in the reporter configuration type for its bundled `@testrelic/core@2.10.0` dependency.

### 3. Authenticate with TestRelic cloud

Sign in to [TestRelic](https://testrelic.ai), choose the intended cloud workspace and follow its onboarding to obtain an ingestion API key. Export the key securely in the same shell used to run Playwright. For an interactive zsh session, enter the following commands.

```sh
read -r -s "TESTRELIC_API_KEY?Enter TestRelic API key: "  # zsh
export TESTRELIC_API_KEY
```

Alternatively, copy `.env.example` to `.env` and fill in the value locally. The example contains an empty `TESTRELIC_API_KEY` variable. Playwright does not automatically load dotenv files. Explicitly export the variable or use a trusted environment-loading mechanism. For a shell-compatible `.env` file, the following commands load and export its contents.

```sh
set -a
. ./.env
set +a
```

Keep the key out of source files, logs, screenshots, reports and version control. The application itself does not require an API key.

### 4. Execute the tutorial test

```sh
pnpm exec playwright test storefront.spec.ts --grep 'public page and metadata /$' --workers=1
```

Confirm the Playwright outcome and inspect the TestRelic reporter output. In the TestRelic workspace, find the run matching the new execution time, test name and case-study project. Confirm that its recorded status matches the local run. Open the test's timeline and inspect the captured details. If no new run appears, check the reporter authentication/upload logs, workspace association and access permissions.

### 5. Ask AI about the actual result

With the new cloud run open, use Ask AI if it is available on your TestRelic plan. For example, ask “What was the result of `public page and metadata /` in this run? Summarise the recorded assertions, page navigation and any errors shown in the captured test data.” Compare the answer with the actual run and local Playwright result.

The installation, postinstall behaviour, wrapper execution, enhanced capture and cloud authentication/upload have not been tested against Playwright 1.66.0 in this starter. The package's published export, wrapper signature, peer range and option types were verified from its registry metadata and type declarations, without installing the SDK. Depending on the capture available after installation, consult the versioned SDK instructions for the optional `@testrelic/playwright-analytics/fixture` test import. No cloud session or Ask AI response has been created or verified.

### References

- [SDK 2.17.0 package](https://www.npmjs.com/package/@testrelic/playwright-analytics/v/2.17.0)
- [TestRelic Playwright SDK overview](https://docs.testrelic.ai/lores/sdks/playwright/package-overview)
- [TestRelic API keys](https://docs.testrelic.ai/lores/platform/admin/api-keys)

## Verification

Run these commands from the project directory.

```sh
pnpm install --frozen-lockfile
pnpm install --frozen-lockfile --strict-peer-dependencies
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm exec playwright test
pnpm exec playwright test storefront.spec.ts --grep 'public page and metadata /$' --workers=1
pnpm audit
git diff --check
```

The baseline verification on 18 December 2026 passed all of the above commands. The full Playwright run passed 4/4 tests and the isolated command passed 1/1 test. `pnpm audit` reported no known vulnerabilities at verification time. A first install attempt was blocked by sandbox DNS restrictions and the retry with registry access passed. Initial production builds encountered a Turbopack worker port-permission failure in the restricted environment. A direct Next CLI build (`node node_modules/next/dist/bin/next build`) and the subsequent `pnpm build` both completed successfully. Playwright emitted a harmless `NO_COLOR`/`FORCE_COLOR` environment warning during local execution.

The production homepage was also inspected in Chromium at 1440 × 950 and 390 × 844. All images decoded, no page errors were recorded and all page requests stayed on the local origin. The source and text artifacts under `.next/` and `test-results/` were scanned for common credential patterns, with no matches. The environment template was confirmed empty and the SDK was confirmed absent from the dependency manifest.

Check that generated results and sensitive files are ignored using the following command. `.env.example` should appear in the output of `git ls-files --others --exclude-standard` before its initial commit.

```sh
git check-ignore -v .env .env.local .env.production test-results/results.json playwright-report/index.html testrelic-report/index.html .testrelic/config.json .npmrc
git ls-files --others --exclude-standard
```

## Project structure

```text
.
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── playwright.config.ts
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.json
├── public/
│   └── images/
│       ├── hero-tote.jpg
│       ├── crochet-bag.jpg
│       ├── flower-bouquet.jpg
│       └── daisy-keychain.jpg
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   └── lib/
│       └── products.ts
└── tests/
    └── storefront.spec.ts
```

All products and prices are fictional. The four JPEG images were generated specifically for this sample with OpenAI's built-in image generation tool, based on prompts for an olive-and-cream tote on an oak bench, a cream tote with green handles, a crocheted flower bouquet in kraft paper, and a crochet daisy keychain on linen. The images are stored locally and resized for the web. No proprietary product materials, customer data or real credentials are included.

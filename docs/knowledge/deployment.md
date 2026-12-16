# Build and deployment

How the site is built, deployed and previewed on Cloudflare. The decision to host on Cloudflare is [ADR 0004](../adr/0004-hosting-cloudflare.md).

## Where the site runs

The static output of `npm run build` (`dist/`) is served by the Cloudflare Worker `corporevivo`, connected to this GitHub repository through Workers Builds (Cloudflare's Git integration). Cloudflare builds and deploys on every push; nothing runs on a developer machine and no secret is stored in GitHub.

| Address | What it is |
| --- | --- |
| `https://corporevivo.sedeving.workers.dev` | Production: the last build of the production branch (`develop` while the site is a test version) |
| `https://<name>-corporevivo.sedeving.workers.dev` | A preview of one branch, created from every branch except the production branch |

## The three commands

Workers Builds runs these in Cloudflare, not in GitHub Actions. They are configured in the Cloudflare dashboard (Workers & Pages → `corporevivo` → Settings → Build), which is the only place they live.

| Step | Runs when | Command | What it does |
| --- | --- | --- | --- |
| Build | Every build | `npm run build` | Astro writes the site into `dist/` |
| Deploy | A push to the production branch (`develop`) | `npx wrangler deploy` | Publishes `dist/` as the new production version |
| Preview | A push to any other branch | `npx wrangler preview` | Creates or updates that branch's preview without touching production |

The same dashboard page holds the production branch (`develop`), the root directory (`/`) and the build token. What the Worker serves is configured in the repository, in two files:

| File | Purpose |
| --- | --- |
| `wrangler.jsonc` | The Worker's name (it must match the dashboard), the assets folder `./dist`, the public workers.dev addresses, and the empty `previews` block that `wrangler preview` requires |
| `public/_headers` | Sends `X-Robots-Tag: noindex` on every workers.dev address (see below) |

## Package manager

Cloudflare installs with `npm clean-install` from `package-lock.json` and does not use nub. Locally and in GitHub Actions the project uses nub with the same lockfile, so a dependency change must keep `package-lock.json` valid for both: run `npm clean-install` after changing dependencies, and CI checks the nub side with `nub install --frozen-lockfile`.

Wrangler is not a project dependency. Cloudflare runs `npx wrangler`, which downloads the current version on each build. To pin one version later, add `wrangler` to `devDependencies` (Workers Builds then uses that version); check first how much the lockfile changes, because adding it also updates versions that Astro already uses.

## Testing before merging

A push to any branch other than `develop` starts a preview build of that branch:

1. The pull request shows the check **Workers Builds: corporevivo**. Its link opens the build log in Cloudflare.
2. When the build passes, the preview is a full copy of the site at `https://<branch>-corporevivo.sedeving.workers.dev`, with the branch name in lowercase and slashes turned into hyphens (for example `feat-5-hosting-corporevivo.sedeving.workers.dev`).
3. Production does not change. It is replaced only when a change reaches `develop`.

Both workers.dev switches must be on in the dashboard (Worker → Domains → Worker URL: **Production** and **Preview**). With the Preview switch off, the build still passes but Cloudflare reports "This Preview deployment has no active URLs".

A red preview check means the branch cannot be deployed, whatever the GitHub Actions checks say. The two sets of checks are independent: GitHub Actions runs build, lint and tests, Cloudflare builds and deploys.

## Test versions are public but not indexed

Every workers.dev address sends `X-Robots-Tag: noindex`, so search engines skip the test site while anyone with the link can open it. The rule in `public/_headers` matches `https://:worker.:account.workers.dev/*`, so the future custom domain (#36) is not affected and stays indexable. Check it with:

```bash
curl -sI https://corporevivo.sedeving.workers.dev/es/ | grep -i x-robots-tag
```

## When a build fails

Open the build log: Cloudflare → Workers & Pages → `corporevivo` → Deployments → Build.

| Message | Cause | Fix |
| --- | --- | --- |
| `Missing entry-point to Worker script or to assets directory` | No `wrangler.jsonc`, or its `assets.directory` is wrong | Keep `wrangler.jsonc` with `"assets": { "directory": "./dist" }`; Cloudflare also tries to configure the project by itself when the file is missing |
| `Your Wrangler configuration is missing a previews block` | The preview command ran without a `previews` block | Keep `"previews": {}` in `wrangler.jsonc` |
| The build passes but the deploy fails on the name | `name` in `wrangler.jsonc` differs from the Worker's name in the dashboard | Make them equal |
| `npm clean-install` fails | `package.json` and `package-lock.json` disagree | Regenerate the lockfile and run `npm clean-install` locally |

## Going live on the domain

Today the production branch is `develop`, so every merge publishes the test version. When the site goes live on its own domain, the production branch changes to `main`, the domain is added to the Worker, and the required status checks are set (#36 and #39).

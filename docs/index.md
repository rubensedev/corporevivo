# Knowledge router

Read this before searching anything else. Every question has exactly one owning document: follow the row, do not guess.

## Question to owner

| Question | Owner |
| --- | --- |
| What is this project? | [README.md](../README.md) |
| How do I write or register a document? | [writing-docs.md](knowledge/writing-docs.md) |
| How do I write TypeScript here? (naming, types, imports, errors, `any`) | [typescript.md](knowledge/typescript.md) |
| Why was decision X taken? | [0001-record-architecture-decisions.md](adr/0001-record-architecture-decisions.md) |
| Which stack and architecture does the site use? | [0002-landing-architecture.md](adr/0002-landing-architecture.md) |
| Why own CSS instead of Tailwind? | [0003-styling-approach.md](adr/0003-styling-approach.md) |
| Where is the site hosted, and why? | [0004-hosting-cloudflare.md](adr/0004-hosting-cloudflare.md) |
| Why are page URLs translated per language? | [0005-translated-slugs.md](adr/0005-translated-slugs.md) |
| How is the site built, deployed and previewed on Cloudflare? | [deployment.md](knowledge/deployment.md) |
| What must the landing contain? | [landing-product.md](knowledge/landing-product.md) |
| Which pages does the site have, and where does each section live? | [landing-product.md](knowledge/landing-product.md) |
| How does the landing move (scroll and load effects)? | [landing-behaviour.md](knowledge/landing-behaviour.md) |
| How is a page URL built, and where is the translated slug table? | [landing-behaviour.md](knowledge/landing-behaviour.md) |
| Which photos does the site use, and what is each one's status? | [photography.md](knowledge/photography.md) |
| Where does the site copy live, and which values are still mock data? | [site-copy.md](knowledge/site-copy.md) |
| How do AI assistants find the site? | [ai-discoverability.md](knowledge/ai-discoverability.md) |
| May I, or must I? (issues, branches, commits, pull requests) | [CONTRIBUTING.md](../CONTRIBUTING.md) |
| How do I triage, and what does priority mean? | [triage.md](knowledge/triage.md) |
| How is the GitHub Project set up? | [github-project.md](knowledge/github-project.md) |
| How do I finish the GitHub setup by hand, in order? | [github-setup.md](knowledge/github-setup.md) |
| Which branches exist, and how are they protected? | [branches.md](knowledge/branches.md) |
| How is a release cut? | [releases.md](knowledge/releases.md) |
| How is the package published to npm? | [releases.md](knowledge/releases.md) |
| Where does an agent start? | [AGENTS.md](../AGENTS.md) |

## Lookup rules

1. Start here, never in the source tree.
2. Read the named section, not the whole document.
3. If no row answers your question, the question is new: add a row and the document that answers it, in the same change.
4. Never trust a document over the code. If they disagree, the code is right and the document is a defect you fix immediately.

## Precedence

When two sources disagree, the higher one wins:

```
code  >  generated documents  >  owned documents  >  task logs  >  memory
```

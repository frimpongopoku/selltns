# Selltns

## Keep the help docs current

Every feature change updates the docs that describe it, in the same commit:

- **Guide**: `apps/web/src/lib/guides.ts`. Steps, tips and the button names in them must match the UI. Shop-owner guides have no `audience`; customer guides have `audience: "customer"`.
- **Illustration**: `apps/web/src/components/guides/scenes.tsx`, one scene per guide keyed by slug, one state per step. Keep the step count in sync.
- **FAQs**: `apps/web/src/lib/faqs.ts`. Add a question when a feature changes something people will ask about; fix any answer the change makes wrong.
- **Video**: if the guide has a `video` and what's on screen changed, regenerate it from `videos/` (see `videos/README.md`) and replace `apps/web/public/guides/<slug>.mp4` and its poster.
- **New feature with no guide yet?** Add one, with `covers` listing the files it describes.

`covers` on each guide and FAQ lists the code it describes. The pre-commit hook (`scripts/check-docs.mjs`, enabled by `npm install` through `core.hooksPath`) fails a commit that changes covered code without touching the docs. When the docs really are still accurate, commit with `SKIP_DOCS_CHECK=1`. Don't use that to skip a real update. Moving or renaming a covered file? Update `covers`; `npm run docs:check` reports paths that no longer exist.

## Reading user reports

Problem reports and ideas from the help form: run `npm run tickets` (add `-- --json` or `-- --status=new,in_progress,done`). No login or key needed; it reads the public, de-identified feed at `https://api.selltns.com/support/feed`. Full details (who sent it, their shop) are only in Superadmin → Support.

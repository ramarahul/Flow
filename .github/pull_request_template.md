## Change

Describe the user-visible change and why it is needed. List affected feature IDs
from `FEATURES.md`, including indirect effects.

## Feature preservation

State which behaviors are preserved and how they were verified. For every
removal, restriction, or replacement without parity, describe the loss and link
to the owner's explicit approval. Include migration and user-data impact where
applicable. See `CONTRIBUTING.md` for the procedure.

## Validation

- [ ] Formatting, TypeScript, unit/tooling tests, package validation, and Chromium E2E pass.
- [ ] Add meaningful regression coverage for changed behavior.
- [ ] Explain any manifest permission, host-access, dependency, or data-schema change.
- [ ] Update documentation and assess backward compatibility.
- [ ] For UI changes, follow `docs/DESIGN.md` and review the 300px layout, selection states, and both themes.
- [ ] For a store release, add changelog notes and use `npm run release:prepare -- patch|minor|major` to synchronize versions. Verify the prior store review is complete.

Screenshots or manual Chrome checks, when relevant:

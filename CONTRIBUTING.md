# Contributing to Flow

## 1. Find the source of truth

| Question                                            | Source                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------ |
| Which behavior must be preserved?                   | [Numbered feature catalog](FEATURES.md)                                  |
| How should agents and contributors work?            | [Repository instructions](AGENTS.md) and this guide                      |
| What are the visual and accessibility requirements? | [Design guide](docs/DESIGN.md)                                           |
| How do I verify a change?                           | [Testing guide](docs/TESTING.md) and the verification map in the catalog |
| How is a release prepared?                          | [Release guide](docs/RELEASES.md)                                        |

Read the relevant source and tests alongside the catalog. If the catalog and
working behavior differ, document the discrepancy and preserve existing behavior
until the owner decides which behavior should change.

## 2. Assess impact before editing

1. Check `git status --short` to identify changes already in the worktree.
2. List the affected feature IDs and user-visible acceptance criteria. Trace
   indirect effects through shared controls, command handlers, persisted data,
   permissions, migrations, and packaging as applicable.
3. For each affected ID, identify what will be added, changed, or preserved and
   how it will be verified. Feature IDs remain stable when wording or titles
   change. Assign the next unused ID to a genuinely new capability.
4. Apply the approval rule below before making any change that reduces an
   existing capability, including behavior missing from the catalog.

## Feature preservation

An AI agent must ask the project owner for explicit permission before removing,
disabling, or materially reducing a feature. This includes loss of a supported
input, user setting, keyboard path, data compatibility, or behavior during an
edge case. The same rule applies when the loss is incidental to a bug fix,
refactor, migration, or dependency update.

In the approval request, name each affected ID and behavior, explain exactly
what users would lose and why, describe a way to retain it when feasible, and
identify any impact on existing data. Keep the affected change pending until the
owner approves the specific loss. A request explicitly naming the removal
authorizes that loss only. If implementation reveals additional losses, stop
the affected work and ask about those separately. Continue independent work
that preserves the existing behavior.

### Record an approved retirement

Move the feature heading under **Retired features** in `FEATURES.md` with its
original ID and title. Immediately below it, use `Approval:` with a link to the
owner's approval in the issue or PR. For private approval, use
`Approval: YYYY-MM-DD — Approved scope` without copying private conversation
content.
Describe any retained data and the migration or replacement behavior. For a
partial reduction, keep the ID active, update its behavior, and record the
approved loss and approval reference in the PR or handoff. Never recycle IDs.

## 3. Implement and verify

1. Keep changes within the agreed scope. Maintain compatibility for stored data
   and existing entry points unless the owner approved a specific change.
2. Reproduce bugs with regression tests where practical. Update coverage for
   changed behavior and keep coverage for preserved behavior. Update the catalog
   and verification map when capabilities or their coverage change.
3. Run the relevant checks from [docs/TESTING.md](docs/TESTING.md). Review the diff
   against the affected IDs and any preservation promises before finishing.
4. In the PR or handoff, list affected IDs, preserved behavior, approved losses
   and their references, checks run, and anything still unverified.

The pull request quality check compares catalog IDs with the base revision.
It checks that IDs remain accounted for and that retired entries have an
approval record. The owner review verifies the record and checks changes that
affect behavior without changing a catalog heading.

## References

- Repository-wide agent guidance. [OpenAI guidance for AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- Trace requirements through implementation and verification. [NASA requirements management](https://www.nasa.gov/reference/6-2-requirements-management/)
- Standardize PR evidence and request review for owned files. [GitHub pull request guidance](https://docs.github.com/en/pull-requests/reference/managing-and-standardizing-pull-requests)

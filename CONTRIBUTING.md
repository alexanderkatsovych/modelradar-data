# Contributing to ModelRadar Data

Thanks for helping keep LLM deprecation data accurate — a wrong date here can
cost real teams real downtime.

## How to contribute

1. Edit `models.yaml` (or `events.yaml`) — directly on GitHub or in a fork.
2. Open a pull request describing the change.
3. **Every change must cite an official source** — the provider's deprecations
   page, changelog, or announcement — in the entry's `source_url` and in the
   PR description.

## Rules

- **Dates** are ISO `YYYY-MM-DD`, unquoted, or `null`.
- **`status`** is exactly one of `active`, `deprecated`, `retired`. A model
  whose retirement date has already passed is `retired`.
- **`id`** must be unique and stable — never rename an existing `id`.
- **`successor`** must reference an `id` that exists in the file.
- **`provider`** must be one of the values in the README schema table.
- Set **`verified: true`** only when you have checked the entry against its
  official `source_url`.
- Keep the file grouped by provider (the `# ----` headers) and the field
  order consistent with surrounding entries.

## What makes a good PR

- A missing model, with full lifecycle data and an official source.
- A correction to a date or status, with the source that proves it.
- Marking a model `retired` once its retirement date has passed.

Maintainers review every PR for sourcing and schema correctness before merging.

# Assistant content

Two files: `en.json` and `ar.json`. The component reads them, `lib/assistant.ts` matches a
question against `label`, `questions` and `keywords` by counting hits, and the highest score wins.
Refusal keywords are checked first and always win.

## What changed in the keyboard + content pass

- Every entry answers in 2 to 4 sentences with the specific fact first (employer, date, tool,
  number) and links only where the link adds something.
- `fallback` and `refusal` carry a `card`, so a dead end becomes "email him".
- `pending` holds the questions we cannot answer yet because only Amr has the fact. These are
  not matched, so they fall through to the fallback on purpose.

## Filling a pending entry

1. Add an `answer` and a `card` to the entry.
2. Move it from `pending` into `entries`.
3. Delete its `todo` field.

Nothing else in the code needs to change. The `todo` string says exactly what is missing.

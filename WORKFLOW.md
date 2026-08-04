# Workflow: Vague vs. Precise Prompting (Settings Form)

This document compares two AI-assisted implementations of the same settings form: **round-1-vague** (`"Build a settings form."`) and **round-2-precise** (constraints, accessibility, tests).

## Correctness

Round 1 (`round-1-vague`) uses plain `useState` and submits whatever the user typed. The handler logs values and calls `alert('Settings saved!')` with no validation (`SettingsForm.tsx` lines 7–11 in round 1). Invalid emails like `"not-an-email"` and passwords like `"short"` save successfully.

Round 2 replaces that with a Zod schema and `react-hook-form`. Email must be non-empty and valid (`.min(1)` + `.email()`); password must be at least 8 characters and contain a digit (`.min(8)` + `.regex(/\d/)`). Validation runs on blur (`mode: 'onBlur'`, line 43) so leaving the email field with `"not-an-email"` surfaces `"Enter a valid email address"` immediately. Submit calls an `onSave` prop with typed `SettingsFormData` instead of logging to the console.

Round 1 also uses `type="text"` for both fields (lines 19, 27). Round 2 uses `type="email"` and `type="password"`, and adds `noValidate` on the form (line 55) so browser validation does not fight Zod.

## Accessibility

Round 1 labels are not associated with inputs: `<label>Email</label>` with no `htmlFor`, and inputs have no `id` (lines 17–30). Screen readers cannot reliably link labels to fields. There are no inline error messages and no ARIA attributes.

Round 2 pairs each label with its input (`htmlFor="settings-email"` / `id="settings-email"`, lines 60–66). Errors render in `<p role="alert">` elements with stable ids (`settings-email-error`), and inputs set `aria-invalid` and `aria-describedby` when invalid (lines 68–69, 73–75). This is reviewable: a PR missing `aria-describedby` when `aria-invalid` is true would fail an a11y check.

## Edge cases

| Scenario | Round 1 | Round 2 |
|----------|---------|---------|
| Empty submit | Saves empty strings | Shows required-field errors |
| Invalid email on blur | No feedback | Inline alert + `aria-invalid` |
| Password without a number | Accepted | Regex error on blur/submit |
| Double submit during async save | No guard | Button `disabled={isSubmitting}` |
| Tests | None | 4 Vitest cases in `SettingsForm.test.tsx` |

Round 1 misses every constraint in the assignment. Round 2 covers them and adds tests for invalid email, invalid password, successful submit, and disabled-during-submit.

## Review effort

**Round 1** looked done at a glance (form renders, button works) but needed a full rewrite for production: validation library, a11y, callback API, and tests would all be net-new work — roughly 100% rework.

**Round 2** required one focused fix during review. The first test draft for disabled-during-submit asserted `toBeDisabled()` immediately after click, before React re-rendered `isSubmitting`. That passed intermittently and did not match real async behavior. The corrected test waits for the disabled state, resolves the mocked `onSave` promise, then asserts the button re-enables (`SettingsForm.test.tsx` lines 54–78). Without that fix, CI could flake green while the spec was wrong.

Round 2 also added dependencies (`react-hook-form`, `zod`, Vitest stack) and config (`vite.config.ts` test block, `npm test` script) — expected overhead, but explicit in the prompt.

## Mistake caught in Round 2

The disabled-during-submit test initially checked the button synchronously right after `user.click`. React Hook Form sets `isSubmitting` asynchronously, so the assertion sometimes ran too early. I rewrote the test to `await waitFor(() => expect(submitButton).toBeDisabled())`, hold the pending promise, then resolve it and confirm the button becomes enabled again. Round 1 had no tests, so this class of bug would only show up manually.

## Takeaway

A one-sentence prompt produces a demo UI. A constrained prompt with examples, libraries, a11y requirements, and test expectations produces something closer to merge-ready — but still needs human review on async behavior and test timing.

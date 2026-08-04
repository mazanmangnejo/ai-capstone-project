# [CLAUDE.md](http://CLAUDE.md)

## Project

Capstone project for the Frontend AI Engineering track.

## Stack

- Language: TypeScript

- Framework: (e.g. React + Vite)

- Package manager: npm

- Node version: LTS (see .nvmrc if present)

## Conventions

- Commit messages follow Conventional Commits (feat:, fix:, docs:, chore:, etc.)

- Code formatted with Prettier, linted with ESLint

- Components live in `src/components`, one per file

- Prefer functional components and hooks over classes

## Form rules (code review)

- All forms use **react-hook-form** + **zod** via `zodResolver`; do not build forms with raw `useState` field handlers.
- Every input must have a matching `label[htmlFor]` / `input[id]` pair; validation errors must use `role="alert"`, `aria-invalid`, and `aria-describedby` pointing at the error element's id.
- Password fields must use `type="password"`. New form components require Vitest + Testing Library tests covering invalid input, successful submit, and disabled-during-submit behavior.

## Working with AI assistants

- Explain reasoning briefly before large refactors

- Don't introduce new dependencies without flagging them first

- Keep functions small and testable
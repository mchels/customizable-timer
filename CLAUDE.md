# CLAUDE.md

## Purpose

This repo contains a simple typescript static site with two main features:

1. **Audio Player**: Paste a json of mp3s to get links to players that save progress in localstorage.
2. **Interval Timer**: Customizable workout timer with URL-based sharing, presentation mode, and mobile-friendly features.

## Be concise

Unless otherwise noted, be concise in your output.

## Project Constraints

- **Philosophy**: Simple, fast, maintainable
- **Frontend**: Vanilla HTML/CSS/typescript only (no react, vue etc.)
- **Hosting**: Manual upload (no CI/CD)
- **Commits**: Use conventional commit messages
- **Environment**: Running in Docker — cannot install packages directly. Ask the user to run install commands (e.g., `npm install`).

## Commands

See Makefile.

## Architecture

This project uses vanilla TypeScript. The architecture emphasizes type safety, pure functions, and progressive enhancement.

## BDD & Testing

This project uses Behavior-Driven Development (BDD) with Cucumber for the timer feature.

**Testing Stack:**

- **Cucumber**: BDD acceptance tests with Gherkin feature files
- **Vitest**: Unit tests for pure functions and logic
- **Playwright**: End-to-end browser tests

**Feature Files:**

- Location: `/features/*.feature`
- Format: Gherkin syntax (Given/When/Then scenarios)
- Guidelines: See `CUCUMBER_AGENT_INSTRUCTIONS.md`
- Purpose: Living documentation of requirements and executable acceptance tests

**Writing Feature Files:**

- Focus on domain behavior, not UI implementation (avoid "click button", "see tab", etc.)
- Use domain objects as subjects, avoid personal pronouns ("the timer is paused" not "I pause the timer")
- Use concrete values in examples (not abstract "some amount")
- Use vivid, story-like scenario names that describe the specific behavior
- Keep scenarios short (3-5 steps)
- Remove incidental details that don't clarify the behavior
- Use Background for shared preconditions
- Use Scenario Outline sparingly for parameterized tests
- Use Data Tables for structured input data
- **Critical**: Scenarios should read as domain documentation, not UI test scripts

**Running Tests:**

```bash
npm run test              # Unit tests (Vitest)
npm run test:cucumber     # BDD acceptance tests (Cucumber)
npx playwright test       # E2E browser tests (Playwright)
```

## Development

- Handle Node.js dependencies via npm
- As a starting point, don't write comments or docstrings. Instead, name objects to be self-explanatory. If you write non-standard or non-obvious it's OK to explain it in a comment.
- Validate data types at boundaries (API inputs).- Prefer type safety over runtime flexibility.
- Identify invariants and write them into the code.
- Prefer functions over classes unless there are compelling arguments for handling complex state in a class.
- Prefer immutability.
- Prefer pure functions over functions with side effects.
- Reuse design and html elements when appropriate when creating new pages. E.g., reuse the header instead of re-implmenting it on every page.

## Browser Testing & Screenshots

**Usage**: Ask Claude to "launch a browser and take screenshots" - Claude will:

1. Start background server: `make serve &`
2. Use `mcp__playwright__browser_navigate` to open a browser
3. Use `mcp__playwright__browser_take_screenshot` to capture pages
4. Test interactive elements (dark mode toggle, navigation)

# Cucumber.js / Gherkin — Coding Agent Reference

> **Language**: JavaScript / TypeScript only (cucumber-js). All code examples use CommonJS or ESM as noted.

This reference is distilled from material on [cucumber.io](https://cucumber.io/).

---

## Quick Reference Cheat Sheet

```gherkin
Feature: Feature name          # One per file; groups related scenarios
  Rule: Business rule name     # Optional; groups scenarios for one rule (Gherkin 6+)
    Background:                # Shared Given steps; runs before each scenario in scope
      Given ...

    Scenario: Descriptive name
      Given  <initial context>
      When   <event or action>
      Then   <expected outcome>
      And    <continuation>
      But    <exception/contrast>

    Scenario Outline: Template <param>
      Given I have <count> items
      Examples:
        | count |
        |    5  |
```

| Keyword                | Purpose                                 |
| ---------------------- | --------------------------------------- |
| `Feature`              | File header; groups scenarios           |
| `Rule`                 | Groups scenarios for one business rule  |
| `Background`           | Shared Given steps before each scenario |
| `Scenario` / `Example` | Single concrete example                 |
| `Scenario Outline`     | Template + `Examples` table             |
| `Given`                | Initial context / preconditions         |
| `When`                 | Event or action                         |
| `Then`                 | Expected outcome / assertion            |
| `And` / `But`          | Continuation of previous keyword        |
| `@tag`                 | Metadata for filtering and organizing   |

**Step definition skeleton (JS)**:

```javascript
const { Given, When, Then } = require("@cucumber/cucumber");

Given("I have {int} items", function (count) {
  this.count = count; // `this` = World object; use regular functions, not arrows
});
```

**Install**: `npm install --save-dev @cucumber/cucumber`

**Run**: `npx cucumber-js` or `npm test`

---

## 1. Gherkin Syntax

### Keywords Overview

| Keyword                  | Purpose                | Notes                                        |
| ------------------------ | ---------------------- | -------------------------------------------- |
| `Feature`                | File header            | Required; one per file                       |
| `Rule`                   | Business rule grouping | Gherkin 6+; supports own Background and tags |
| `Scenario` / `Example`   | Concrete test case     | Synonyms                                     |
| `Given`                  | Initial context        | Past tense — the stage is set                |
| `When`                   | Event or action        | Present — curtain rises                      |
| `Then`                   | Expected outcome       | Use assertions to verify                     |
| `And` / `But`            | Continuation           | Replaces repeating Given/When/Then           |
| `*`                      | Bullet-style step      | Replaces any keyword                         |
| `Background`             | Shared Given steps     | Runs before each scenario in scope           |
| `Scenario Outline`       | Parameterized template | Requires `Examples` table                    |
| `Examples` / `Scenarios` | Data rows for Outline  | Each row = one execution                     |

### Feature

- First non-comment keyword; one per `.feature` file
- Optional free-form description after `Feature:` line
- Tags above the `Feature:` line are inherited by all scenarios

```gherkin
@billing
Feature: Invoice generation
  Invoices should reflect all completed orders
```

### Rule

- Groups scenarios that illustrate one business rule
- Supports its own `Background` and tags (scenarios inherit Rule + Feature tags)

```gherkin
Feature: Library reservations

  Rule: Members pay $1 reservation fee
    Background:
      Given Andrew is a member

    Scenario: Single book reservation
      When he reserves one book
      Then he is charged $1.00
```

### Scenario / Example

- Synonyms; use `Scenario` by default
- Follow Given → When → Then; aim for 3–5 steps
- Naming: reveal intention, not mechanics

```gherkin
Scenario: User logs in with valid credentials
  Given I am a registered user
  When I log in with valid credentials
  Then I see my dashboard
```

### Steps: Given / When / Then / And / But / \*

- **Given**: Past context — `"my account has £430"`; never user interactions
- **When**: Single important action — `"I transfer £100"`; behavior not UI mechanics
- **Then**: Observable outcome — `"my balance shows £330"`; assertions on user-visible state
- **And / But**: Avoid repeating the same keyword; `And` and `But` are identical to Cucumber
- **Duplicate text**: If two steps share identical text (ignoring keyword), only the first matches — rephrase to be specific:

```gherkin
# Bad
Given there is money in my account
Then there is money in my account

# Good
Given my account has a balance of £430
Then my account balance should be £330
```

### Background

- Runs before each scenario (after `Before` hooks) in its Feature or Rule scope
- Keep under 4 lines; use vivid names (`"Greg the admin"`, not `"User A"`)
- If Background scrolls off screen, consider refactoring

```gherkin
Feature: Blog posting
  Background:
    Given a global admin named "Greg"
    And a blog named "Greg's rants"

  Scenario: Admin posts to any blog
    When Greg posts to "Greg's rants"
    Then his post is published
```

### Scenario Outline + Examples

- Parameters in `<angle-brackets>` reference column headers
- Each non-header row = one scenario execution
- Multiple `Examples` blocks allowed per Outline (useful for grouping edge cases)

```gherkin
Scenario Outline: Eating cucumbers
  Given there are <start> cucumbers
  When I eat <eat> cucumbers
  Then I should have <left> cucumbers

  Examples: Happy path
    | start | eat | left |
    |    12 |   5 |    7 |
    |    20 |   5 |   15 |
```

### Data Tables

- Pass structured rows to a step definition
- Cell escaping: newline = `\n`, pipe = `\|`, backslash = `\\`

```gherkin
Given the following users exist:
  | name  | email           | role  |
  | Alice | alice@co.io     | admin |
  | Bob   | bob@co.io       | user  |
```

### Doc Strings

- Pass large text blocks (JSON, Markdown, XML, etc.) to a step
- Delimit with `"""` or triple backticks; optional media type after opening delimiter

```gherkin
Given a blog post body:
  """markdown
  # Title
  Some content here
  """
```

### Tags

- Syntax: `@tag_name` on the line before Feature / Rule / Scenario / Examples
- Scenarios inherit tags from Feature and Rule
- Use for filtering runs (`--tags @smoke`), documentation subsets, stakeholder groupings

```gherkin
@smoke @critical
Feature: Login

  @regression
  Scenario: Valid login
    ...

  @wip
  Scenario: Social login
    ...
```

### Comments and Language Header

```gherkin
# language: fr               # Optional; must be first line; default is English
# This is a comment          # Hash at start of line; mid-line comments not supported
```

---

## 2. Writing Good Scenarios

### BRIEF Principles

| Letter    | Principle           | Guidance                                               |
| --------- | ------------------- | ------------------------------------------------------ |
| **B**     | Business language   | Domain terminology only; no UI or technical jargon     |
| **R**     | Real data           | Concrete values; reveals boundary conditions           |
| **I**     | Intention revealing | Describe the rule and outcome, not the button-clicking |
| **E**     | Essential           | Only information needed to understand the rule         |
| **F**     | Focused             | One business rule per scenario                         |
| **Brief** | Brief               | ~5 steps maximum; easier to read and maintain          |

### Declarative vs Imperative Style

**Imperative (avoid)**:

```gherkin
Scenario: Free users see limited articles
  Given I am on the login page
  When I type "freeFrieda@example.com" in the email field
  And I type "validPassword123" in the password field
  And I press the "Submit" button
  Then I see "FreeArticle1" on the home page
  And I do not see "PaidArticle1" on the home page
```

**Declarative (prefer)**:

```gherkin
Scenario: Free users see limited articles
  Given Free Frieda has a free subscription
  When Free Frieda logs in
  Then she sees a free article
  And she does not see a paid article
```

- Describe _what_ the system does, not _how_ the user interacts with the UI
- Imagine it's 1922 — describe business rules without assuming any technology
- If wording must change every time the UI changes, it's too imperative

### Feature File Organization

Organize by **functional area / business capability**, not by user story or UI layer.

```
features/
  customers/
    registration.feature
    login.feature
  orders/
    placing_orders.feature
    payment.feature
  delivery/
    dispatch.feature
    tracking.feature
```

- One Feature per file
- Use hierarchical folders (chapters → sections) mirroring business structure
- Use tags to cross-link related features: `@email` tags all email-related scenarios
- Avoid: one file per user story, organizing by technical layer (controller/service/repo)

### Step File Organization

Organize step definitions by **domain concept**, not by feature file.

```
features/step_definitions/
  user_steps.js          # all User-related steps
  order_steps.js         # all Order-related steps
  payment_steps.js       # all Payment-related steps
  authentication_steps.js
```

- Write steps that are reusable across multiple features
- Keep step definitions thin; delegate logic to helper methods or application code

---

## 3. Step Definitions

### Basic Syntax

```javascript
const { Given, When, Then } = require("@cucumber/cucumber");
// ESM: import { Given, When, Then } from '@cucumber/cucumber'

// ALWAYS use regular functions — arrow functions break World (this) access
Given("I have {int} items in my cart", function (count) {
  this.cartCount = count;
});

When("I remove one item", function () {
  this.cartCount -= 1;
});

Then("my cart has {int} items", function (expected) {
  assert.strictEqual(this.cartCount, expected);
});
```

### Cucumber Expressions

```javascript
Given('I have {int} items and {string} coupon', function (count, coupon) { ... })
When('I wait {float} seconds', function (seconds) { ... })
Then('the status is {word}', function (status) { ... })
Then('the description is {}', function (anything) { ... })
```

Built-in parameter types:

| Type       | Matches                            | JS Type                    |
| ---------- | ---------------------------------- | -------------------------- |
| `{int}`    | Integer                            | `number`                   |
| `{float}`  | Decimal                            | `number`                   |
| `{string}` | Quoted string (`"..."` or `'...'`) | `string` (quotes stripped) |
| `{word}`   | Single word (no spaces)            | `string`                   |
| `{}`       | Anything                           | `string`                   |

- Prefer Cucumber Expressions over RegExp for readability

### Regular Expressions

```javascript
Given(/I have (\d+) cukes in my belly/, function (cukes) { ... })
```

- Use when Cucumber Expressions don't cover the pattern
- Each capture group becomes a step parameter in order

### Custom Parameter Types

```javascript
const { defineParameterType } = require("@cucumber/cucumber");

defineParameterType({
  name: "color",
  regexp: /red|green|blue/,
  transformer: (s) => s.toUpperCase(),
});

Then("the button is {color}", function (color) {
  // color is "RED", "GREEN", or "BLUE"
});
```

### Data Table Access

```javascript
Given("the following users exist:", function (dataTable) {
  const raw = dataTable.raw(); // 2D array including header
  const rows = dataTable.rows(); // body rows only, no header
  const hashes = dataTable.hashes(); // array of objects keyed by header
  const rowsHash = dataTable.rowsHashes(); // object: first col = key, rest = value
});
```

### Doc String Access

```javascript
Given("a request body:", function (docString) {
  const body = JSON.parse(docString); // no automatic parsing; string by default
  this.requestBody = body;
});
```

---

## 4. Hooks and Lifecycle

### Execution Order

```
BeforeAll
  [for each scenario]:
    Before (in declaration order)
      BeforeStep → step → AfterStep  (for each step)
    After (in reverse declaration order)
AfterAll
```

### Before / After (Scenario Hooks)

```javascript
const { Before, After } = require("@cucumber/cucumber");

Before(async function () {
  await this.db.reset();
});

Before(async function (scenario) {
  console.log(`Starting: ${scenario.pickle.name}`);
});

After(async function (scenario) {
  if (scenario.result.status === "FAILED") {
    await this.takeScreenshot();
  }
  await this.cleanup();
});
```

- `Before` runs in declaration order; `After` runs in reverse order
- Both run even if a step fails
- Prefer Gherkin `Background` over `Before` when the setup is meaningful to readers

### BeforeStep / AfterStep

```javascript
const { BeforeStep, AfterStep } = require("@cucumber/cucumber");

BeforeStep(async function ({ pickle, pickleStep }) {
  // Runs before every individual step
});

AfterStep(async function ({ result, pickleStep }) {
  if (result.status === "FAILED") {
    console.log(`Step failed: ${pickleStep.text}`);
  }
});
```

### BeforeAll / AfterAll

```javascript
const { BeforeAll, AfterAll } = require("@cucumber/cucumber");

BeforeAll(async function () {
  await startTestServer(); // no World access; runs once
});

AfterAll(async function () {
  await stopTestServer();
});
```

### Conditional Hooks (Tag Expressions)

```javascript
Before({ tags: "@browser and not @headless" }, async function () {
  this.browser = await launchBrowser();
});

After({ tags: "@database" }, async function () {
  await this.db.rollback();
});

Before({ tags: "@slow or @integration" }, function () {
  setDefaultTimeout(60000);
});
```

### setDefaultTimeout

```javascript
const { setDefaultTimeout } = require("@cucumber/cucumber");

setDefaultTimeout(10 * 1000); // 10 seconds; default is 5000ms

// Per-step override:
Then("slow assertion", { timeout: 30000 }, async function () {
  await this.waitForElement();
});
```

---

## 5. State Management (World)

### The World Object

- Each scenario gets a **new, isolated World instance** — state never leaks between scenarios
- Access via `this` in regular functions (arrow functions break this binding)
- Store anything the scenario needs to share between steps

```javascript
When("I place an order", function () {
  this.orderId = placeOrder(this.cart);
});

Then("the order is confirmed", function () {
  expect(this.orderId).to.exist;
});
```

### Custom World

```javascript
const { setWorldConstructor, World } = require("@cucumber/cucumber");

class AppWorld extends World {
  constructor(options) {
    super(options);
    this.browser = null;
    this.lastResponse = null;
  }

  async openBrowser() {
    this.browser = await launchBrowser();
  }

  async closeBrowser() {
    if (this.browser) await this.browser.close();
  }

  loginAs(username) {
    // reusable helper
    return this.apiClient.login(username);
  }
}

setWorldConstructor(AppWorld);
```

- Constructor receives `{ parameters, attach, log }` from Cucumber
- Access `--world-parameters` JSON via `this.parameters`
- All instances are created fresh per scenario

### State Isolation Rules

- **NEVER** use module-level variables to share state between scenarios
- **NEVER** rely on scenario execution order
- **DO** reset state in `Before` hooks

```javascript
Before(function () {
  this.user = null;
  this.lastResponse = null;
});
```

---

## 6. Assertions

### Node.js assert (Built-in)

```javascript
const assert = require("assert");

Then("the count is {int}", function (expected) {
  assert.strictEqual(this.count, expected);
});

Then("the item exists", function () {
  assert.ok(this.item, "item should exist");
});

Then("the lists match", function () {
  assert.deepStrictEqual(this.actual, this.expected);
});
```

### Chai (Alternative)

```javascript
const { expect } = require("chai");

Then("the result is {word}", function (expected) {
  expect(this.result).to.equal(expected);
});

Then("the list contains {string}", function (item) {
  expect(this.items).to.include(item);
});
```

- No special Cucumber assertion API — use any JS assertion library
- A thrown error marks the step as failed

---

## 7. Mocking and Stubbing

- Prefer exercising real application code; mock only external dependencies
- Use stubs (return fake data), not mocks with expectations
- Restore stubs in `After` hooks

```javascript
const sinon = require("sinon");
const { Before, After } = require("@cucumber/cucumber");

Before(function () {
  this.paymentStub = sinon
    .stub(paymentService, "charge")
    .resolves({ success: true });
});

After(function () {
  this.paymentStub.restore();
});
```

---

## 8. Configuration and Running

### Installation

```shell
npm install --save-dev @cucumber/cucumber
```

### Directory Structure

```
project-root/
├── features/
│   ├── *.feature
│   ├── step_definitions/
│   │   └── *.js           # organized by domain concept
│   └── support/
│       ├── hooks.js
│       └── world.js
├── cucumber.js            # config file
└── package.json
```

### cucumber.js Configuration File

```javascript
module.exports = {
  default: {
    paths: ["features/**/*.feature"],
    require: ["features/step_definitions/**/*.js", "features/support/**/*.js"],
    format: ["progress-bar", "html:reports/cucumber.html"],
    formatOptions: { snippetInterface: "async-await" },
  },

  smoke: {
    tags: "@smoke",
    format: ["progress-bar"],
  },

  ci: {
    format: ["json:reports/report.json", "junit:reports/junit.xml"],
    parallel: 4,
  },
};
```

### CLI Options Reference

| Option                      | Description                    | Example                                  |
| --------------------------- | ------------------------------ | ---------------------------------------- |
| `--tags <expr>`             | Filter by tag expression       | `--tags "@smoke and not @wip"`           |
| `--name <pattern>`          | Filter by scenario name regex  | `--name "login"`                         |
| `--dry-run`                 | Validate without executing     | `--dry-run`                              |
| `--fail-fast`               | Stop on first failure          | `--fail-fast`                            |
| `--parallel <n>`            | Run in parallel with n workers | `--parallel 4`                           |
| `--format <type>`           | Output formatter               | `--format json`                          |
| `--profile <name>`          | Named config profile           | `-p smoke`                               |
| `--require <path>`          | Load files before running      | `--require features/support/**/*.js`     |
| `--retry <n>`               | Retry failed scenarios         | `--retry 1`                              |
| `--order random`            | Randomize order                | `--order random`                         |
| `--timeout <ms>`            | Default step timeout           | `--timeout 10000`                        |
| `--world-parameters <json>` | Pass data to World             | `--world-parameters '{"env":"staging"}'` |

### Running

```shell
# Basic
npx cucumber-js

# With profile
npx cucumber-js -p smoke

# Tag filter
npx cucumber-js --tags "@smoke and not @wip"

# Specific feature
npx cucumber-js features/login.feature

# Dry run (validate only)
npx cucumber-js --dry-run
```

### Tag Expression Syntax

```shell
npx cucumber-js --tags "@smoke and @login"        # AND
npx cucumber-js --tags "@smoke or @sanity"        # OR
npx cucumber-js --tags "not @wip"                 # NOT
npx cucumber-js --tags "(@smoke or @sanity) and not @wip"
```

### package.json Scripts

```json
{
  "scripts": {
    "test": "cucumber-js",
    "test:smoke": "cucumber-js -p smoke",
    "test:ci": "cucumber-js -p ci"
  }
}
```

---

## 9. Reporting

### Built-in Formatters

| Formatter      | Output                    | Use Case                       |
| -------------- | ------------------------- | ------------------------------ |
| `progress`     | `.` / `F` / `?`           | Quick feedback                 |
| `progress-bar` | Animated bar              | Terminal / CI display          |
| `pretty`       | Feature text with results | Local development              |
| `json`         | JSON file                 | CI/CD integration              |
| `html`         | HTML report               | Stakeholder reports            |
| `rerun`        | Failed scenario list      | Re-running failures            |
| `junit`        | JUnit XML                 | Jenkins / CI tools             |
| `usage`        | Step usage stats          | Finding unused steps           |
| `snippets`     | Code snippets             | Copy/paste for undefined steps |

### Multiple Formatters

```javascript
module.exports = {
  default: {
    format: [
      "progress-bar",
      "html:reports/cucumber.html",
      "json:reports/report.json",
      "junit:reports/junit.xml",
    ],
  },
};
```

---

## 10. Debugging

### console.log

```javascript
Given("a product with price {int}", function (price) {
  console.log("Price:", price);
  this.product = { price };
});
```

### Node.js Inspector

```shell
node --inspect-brk ./node_modules/.bin/cucumber-js
# Open chrome://inspect in Chrome DevTools
```

### Pending Steps

```javascript
Then("not yet implemented", function () {
  return "pending"; // or: this.pending()
});
```

Pending steps are reported but don't fail the run (unless `--strict`).

### Screenshots on Failure (Browser Automation)

```javascript
After(async function (scenario) {
  if (scenario.result.status === "FAILED") {
    const screenshot = await this.page.screenshot(); // Playwright API
    this.attach(screenshot, "image/png"); // appears in HTML report
  }
});
```

---

## 11. Anti-Patterns to Avoid

### Feature-Coupled Step Definitions

- **Problem**: One step file per feature file; steps can't be reused
- **Fix**: Organize by domain concept — `user_steps.js`, `order_steps.js`

### Conjunction Steps

- **Problem**: `Given I have shades and a brand new Mustang` — one step does two things
- **Fix**: Split into atomic steps; use `And` to compose them

### Too Many Scenarios

- **Problem**: Exhaustive combinatorial coverage at the BDD level
- **Fix**: Focus on key illustrative examples; push permutation testing to unit tests
- **Avoid**: Large `Scenario Outline` tables for UI tests (slow and brittle)

### Incidental Details

- **Problem**: Scenarios include data irrelevant to the rule being illustrated
- **Fix**: Include only information essential to understanding the rule

### Testing Through the UI Only

- **Problem**: Every scenario goes through the browser — slow, brittle, expensive
- **Fix**: Test business logic at the lowest level possible (domain/API/component); reserve browser for smoke tests and critical journeys

### Writing Scenarios After Code

- **Problem**: Retrofitting specs after implementation; BDD collaboration opportunity lost
- **Fix**: Write scenarios before code to build shared team understanding

### Cucumber as Just a Test Tool

- **Problem**: Using Cucumber as a test runner (like Jest); no collaboration, no documentation value
- **Fix**: Use it as a communication tool; scenarios are living documentation

### BA Writing Scenarios Alone

- **Problem**: Product owner writes all Gherkin without developer/tester input
- **Fix**: Whole team participates in Three Amigos / example mapping sessions

### Vague Scenario Names

- **Problem**: Generic names like `"Test Login"` or `"Sign Up"`
- **Fix**: Name like a Friends episode — `"This is the one where the balance is zero"`

### Boilerplate Feature Descriptions

- **Problem**: `"As a user, I want X so that I can X"` — circular, no value
- **Fix**: Document business rules, constraints, and open questions

### No Given / When / Then Separation

- **Problem**: Mixed context, action, and outcome in steps
- **Fix**: Given = context, When = one important action, Then = assertion

### Ignoring the Test Pyramid

- **Problem**: Most tests are slow end-to-end UI tests
- **Fix**: Unit tests at the base; integration/API in the middle; few UI tests at the top

---

## 12. Common Gotchas

### Arrow Functions Lose World Context

```javascript
// WRONG — arrow functions bind `this` lexically; World is unavailable
Given("a user", () => {
  this.user = new User(); // ERROR: `this` is undefined
});

// CORRECT
Given("a user", function () {
  this.user = new User(); // OK
});
```

### Undefined Steps

- Cause: step definitions not loaded (`require` path misconfigured)
- Fix: check `require` in `cucumber.js`; run `--dry-run` to see which steps have no match

### Duplicate / Ambiguous Step Definitions

- Cause: multiple step definitions match the same text (keywords are interchangeable — `Given X` and `Then X` both match `X`)
- Fix: check for overlapping patterns; use anchors (`^`, `$`) if needed

### Arity Mismatch

```gherkin
Given I have {int} apples and {int} oranges
```

```javascript
// Must accept exactly 2 parameters
Given('I have {int} apples and {int} oranges', function (apples, oranges) { ... })
```

### Forgetting to Return/Await Promises

```javascript
// WRONG — promise is ignored; step passes before async work completes
When("I fetch data", function () {
  fetch(url).then((r) => {
    this.data = r;
  });
});

// CORRECT
When("I fetch data", async function () {
  this.data = await fetch(url);
});
```

### State Leaking Between Scenarios

```javascript
// WRONG — module-level variable leaks state
let user;

Given("a user exists", function () {
  user = createUser();
});

// CORRECT — use World
Given("a user exists", function () {
  this.user = createUser();
});
```

### Pending / Skipping Scenarios

```javascript
// Mark a step pending:
Then("not yet implemented", function () {
  return "pending";
});

// Tag-based skip (run with `--tags "not @skip"`):
// @skip
// Scenario: ...
```

### Timeouts

```javascript
setDefaultTimeout(30 * 1000); // global default

// Per-step override:
Then("slow thing", { timeout: 60000 }, async function () {
  await this.waitForResult();
});
```

### Helper Methods Instead of Calling Steps From Steps

```javascript
// WRONG — don't call step functions directly
Given("I am logged in", function () {
  this.step('I visit "/login"'); // unsupported; fragile
});

// CORRECT — put shared logic in World helper methods
setWorldConstructor(
  class extends World {
    async loginAs(username) {
      // shared login logic
    }
  },
);

Given("I am logged in as {string}", async function (username) {
  await this.loginAs(username);
});
```

---

## 13. Advanced Patterns

### Browser Automation (Selenium WebDriver)

> **Note**: Playwright is a good alternative to Selenium — it offers a modern API, faster execution, and first-class async support.

```javascript
const { Given, When, Then, After } = require("@cucumber/cucumber");
const { Builder, By, Key, Capabilities } = require("selenium-webdriver");

// Store driver in World for step access
setWorldConstructor(
  class extends World {
    constructor(options) {
      super(options);
      this.driver = new Builder()
        .withCapabilities(Capabilities.chrome())
        .build();
    }
  },
);

Given("I am on the search page", async function () {
  await this.driver.get("http://www.example.com");
});

When("I search for {string}", async function (term) {
  const input = await this.driver.findElement(By.name("q"));
  await input.sendKeys(term, Key.RETURN);
});

Then(
  "the title contains {string}",
  { timeout: 60000 },
  async function (expected) {
    const title = await this.driver.getTitle();
    assert.ok(title.includes(expected));
  },
);

After(async function (scenario) {
  if (scenario.result.status === "FAILED") {
    const shot = await this.driver.takeScreenshot();
    this.attach(shot, "image/png");
  }
  await this.driver.quit();
});
```

**Page Object pattern with World**:

```javascript
class LoginPage {
  constructor(driver) {
    this.driver = driver;
  }
  async login(username, password) {
    await this.driver.findElement(By.id("username")).sendKeys(username);
    await this.driver.findElement(By.id("password")).sendKeys(password);
    await this.driver.findElement(By.css("button[type=submit]")).click();
  }
}

setWorldConstructor(
  class extends World {
    constructor(options) {
      super(options);
      this.driver = new Builder()
        .withCapabilities(Capabilities.chrome())
        .build();
      this.loginPage = new LoginPage(this.driver);
    }
  },
);
```

### API Testing

```javascript
const axios = require("axios");

setWorldConstructor(
  class extends World {
    constructor(options) {
      super(options);
      this.client = axios.create({ baseURL: this.parameters.baseUrl });
      this.lastResponse = null;
    }
  },
);

When("I make a GET request to {string}", async function (path) {
  this.lastResponse = await this.client.get(path);
});

Then("the response status is {int}", function (status) {
  assert.strictEqual(this.lastResponse.status, status);
});

Then("the response body contains {string}", function (field) {
  assert.ok(field in this.lastResponse.data);
});
```

- Store the HTTP client and last response in World
- Mock external services with sinon stubs or nock; restore in `After`
- For richer API testing: [PactumJS cucumber boilerplate](https://github.com/pactumjs/pactum-cucumber-boilerplate)

### Parallel Execution

cucumber-js supports `--parallel <n>` to run scenarios concurrently across worker processes.

```shell
npx cucumber-js --parallel 4
```

**Requirements for parallel safety**:

- Each worker gets its own World instance (automatically)
- No shared global state or module-level variables
- Database changes must be isolated per scenario (transactions, rollback, unique IDs)
- Temp files must use unique names per worker
- Fixtures/test data must be pre-existing and read-only, or created/destroyed per scenario

### CI Integration

```yaml
# GitHub Actions example
- name: Install dependencies
  run: npm ci

- name: Run Cucumber
  run: npx cucumber-js -p ci

- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: cucumber-report
    path: reports/
```

- Cucumber exits with non-zero status on any failure — CI uses this automatically
- Use `--retry 1` for flaky tests in CI
- Commit `reports/rerun.txt` to re-run only failures: `npx cucumber-js @reports/rerun.txt`

---

## 14. Data Builders Pattern

Use builders for complex object setup without cluttering feature files.

```javascript
class UserBuilder {
  constructor() {
    this.data = {
      name: "Default User",
      email: "user@example.com",
      role: "customer",
    };
  }
  withName(name) {
    this.data.name = name;
    return this;
  }
  withRole(role) {
    this.data.role = role;
    return this;
  }
  build() {
    return { ...this.data };
  }
}

Given("a customer named {string}", function (name) {
  this.user = new UserBuilder().withName(name).build();
});

Given("an admin user", function () {
  this.user = new UserBuilder().withRole("admin").build();
});
```

---

## 15. World Parameters

Pass runtime configuration to World via `--world-parameters`:

```shell
npx cucumber-js --world-parameters '{"baseUrl":"https://staging.example.com","env":"staging"}'
```

```javascript
setWorldConstructor(
  class extends World {
    constructor(options) {
      super(options);
      this.baseUrl = this.parameters.baseUrl || "http://localhost:3000";
    }
  },
);
```

# SauceDemo Test Automation Suite

![Playwright Tests](https://github.com/arjunrkumar/saucedemo-automation/actions/workflows/playwright.yml/badge.svg)

An end-to-end automated test suite for [saucedemo.com](https://www.saucedemo.com), built with **Playwright** and **JavaScript**, using the **Page Object Model (POM)** design pattern. This project was built from scratch as a hands-on learning exercise transitioning from 4 years of manual QA into automation testing.

## Tech Stack

- **Playwright** (JavaScript) — browser automation and test runner
- **Page Object Model** — separates locators/actions from test logic
- **GitHub Actions** — CI pipeline that runs the full suite on every push
- **Google Chrome** (via Playwright's `channel` option) — see [Notes](#notes) for why

## Test Coverage

**20 tests** across four areas:

| Area | Tests | What's covered |
|---|---|---|
| **Login** | 7 | Valid login, invalid username/password, locked-out user, empty field validation (username, password, both) |
| **Cart** | 4 | Add single/multiple items, remove item, cart contents verification |
| **Checkout** | 5 | Full happy-path checkout, missing first/last name, missing postal code, order total math validation (subtotal + tax = total) |
| **Broken user regression (`problem_user`)** | 4 | Documents known sort bugs (price ascending/descending, name Z-A) using `test.fail()`; confirms name A-Z sort still works correctly |

## API Testing

In addition to UI automation, this repo includes API-level tests against a public REST API (JSONPlaceholder), covering full CRUD operations:

| Test | Method | What's verified |
|---|---|---|
| Get existing post | GET | Status 200, correct fields present |
| Get non-existent post | GET | Status 404 |
| Create post | POST | Status 201, response reflects submitted data |
| Update post | PUT | Status 200, updated fields reflected |
| Delete post | DELETE | Status 200 |

## Project Structure

```
saucedemo-automation/
├── .github/workflows/
│   └── playwright.yml       # CI pipeline — runs on every push
├── pages/
│   ├── LoginPage.js         # Login form locators + actions
│   ├── InventoryPage.js     # Product list, cart actions
│   └── CheckoutPage.js      # Checkout form, order totals
├── tests/
│   └── sourcedemo.spec.js   # All 20 test cases
└── playwright.config.js
```

## Running the Tests Locally

```bash
npm install
npx playwright test              # run headless
npx playwright test --headed     # watch it run in a real browser
npx playwright test --ui         # interactive debug mode
```

View the last HTML report:
```bash
npx playwright show-report
```

## Highlights

- **Page Object Model** — all locators and page interactions are centralized in `pages/`, so tests read as plain descriptions of behavior (`loginPage.login(...)`, `inventoryPage.addBackpackToCart()`) rather than raw selector strings.
- **Order total validation** — reads live subtotal/tax/total values off the page, parses them, and asserts the math is actually correct (`toBeCloseTo` handles floating-point rounding).
- **Bug tracking with `test.fail()`** — rather than treating a known app bug as a broken test, `problem_user`'s sort issues are explicitly documented as expected failures, so the suite distinguishes real regressions from known, tracked bugs.
- **CI/CD** — every push automatically triggers the full suite on a clean GitHub Actions runner, independent of any local environment.

## Notes

This project was developed on macOS 12 (Monterey), which Playwright's bundled browser downloads no longer support. Locally, tests run against system-installed Google Chrome via `channel: 'chrome'` in `playwright.config.js`. This has no effect on CI — GitHub Actions runners use a current Ubuntu image with no such compatibility constraint.

## Author

Built by [Arjun Kumar](https://github.com/arjunrkumar) — transitioning from manual QA into automation testing.

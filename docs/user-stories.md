# User stories

Backlog for the Vwon CTC E-commerce App. One story is delivered in one feature branch and one pull request.

Every story statement begins with `As a user,`.

## Definition of Ready

A story is ready when it has acceptance criteria, identified dependencies, known test data, and no unresolved blocker.

## Definition of Done

A story is done only when acceptance criteria are met, relevant lint/build/tests have been run with real results, documentation is updated, security and ownership checks are covered, and the PR is reviewable.

## US-001 Repository foundation

**Title:** Repository, application foundation, coding standards, environment configuration, and CI skeleton

**Story:** As a user, I want a clean JavaScript Next.js repository with documented setup, environment placeholders, linting, and a CI skeleton so that later stories start from a repeatable baseline.

**Dependencies:** Phase 0 approval

**Acceptance criteria:**

- Given a clean checkout, when a developer follows the README, then dependencies install and the app starts locally.
- Given the repository, when files are inspected, then application code is JavaScript with `jsconfig.json`, App Router, ESLint, and pinned packages.
- Given environment setup, when `.env.example` is opened, then it lists variable names and safe placeholders only.
- Given a pull request, when the CI skeleton runs, then install, lint, and build jobs are defined.
- Given Git, when the default branch is inspected, then it is `main`.
- Given the public training repository, when pull-request CI runs, then it uses free GitHub-hosted runners and does not require a payment method.

**Negative cases:** TypeScript application files are not introduced. Secrets are not committed.

**Security notes:** `.gitignore` excludes `.env` files and instructor CSVs.

**Test notes:** `npm run lint` and `npm run build` must be executed and reported.

**Completion evidence:** README setup steps, lint/build output, CI workflow file.

## US-002 Shared layout and design system

**Title:** Responsive shared layout, header, navigation, footer, design tokens, accessibility baseline

**Story:** As a user, I want a consistent responsive layout with branding, navigation, and accessible controls so that every later page looks and behaves like one application.

**Dependencies:** US-001

**Acceptance criteria:**

- Given any page shell, when it renders, then header, main content, and footer are present with Vwon CTC branding.
- Given the footer, when it renders, then it shows phone `+91 9653301129`, email `vwonctc@gmail.com`, and website `https://vwonctc.vercel.app/`.
- Given the footer, when it renders, then it does not show `Practice website for Vwon CTC Students`.
- Given the header, when it renders, then it does not show a standalone `Vwon CTC` label beside the brand mark.
- Given catalogue and public error pages, when they render, then the page background is `#83C8E4` and header and footer stay dark navy.
- Given desktop, tablet, and mobile widths, when the layout is viewed, then navigation remains usable.
- Given keyboard use, when the user tabs through the shell, then focus is visible and controls have accessible names.
- Given the login visual shell, when `/login` is opened, then the page shows `Practice website for Vwon CTC Students`, a dark technology background, and a computer-parts illustration rather than a globe.
- Given the login window, when it renders, then the top of the form does not show a standalone `Vwon CTC` heading.

**Negative cases:** No dead header links. Contact details match the supplied institute values.

**Security notes:** Branding images are local or clearly licensed.

**Test notes:** Keyboard and viewport checks. Confirm footer contacts, light-blue page background, and login computer-parts illustration. Confirm logos only after visual review of the Downloads branding files.

**Completion evidence:** Screenshots of desktop and mobile shells.

## US-003 Authentication and student accounts

**Title:** Supabase authentication, student login, logout, protected routes, and 30-account provisioning

**Story:** As a user, I want to sign in with a training username and password, stay signed in for a session, and sign out safely so that only provisioned students can use the shop.

**Dependencies:** US-002, Supabase project or documented local Supabase

**Acceptance criteria:**

- Given the login page, when it loads, then username placeholder is `Enter Username`, password placeholder is `Enter Password`, and the Login button is blue with white text.
- Given the login page, when it loads, then the form sits on a dark technology layout with a computer-parts illustration and sufficient contrast.
- Given valid `Username1` / `password1` through `Username30` / `password30`, when Login is submitted, then the student reaches `/products`.
- Given invalid credentials, when Login is submitted, then `Either username or password is incorrect` appears in red below the password field.
- Given a guest, when a shop URL is opened, then the user is sent to `/login`.
- Given a signed-in student, when Logout is used, then protected pages are not usable through browser back navigation.
- Given instructor setup, when accounts are provisioned, then passwords are stored only in Supabase Auth and a local gitignored CSV can be generated for private distribution.

**Negative cases:** Unknown usernames and wrong passwords produce the same error. Customers cannot change their role. Admin password is not hardcoded.

**Security notes:** Rate-limit login. Never log passwords. Map usernames to synthetic emails on the server.

**Test notes:** Positive login, negative login, logout, back-button, guest redirect, session persistence.

**Completion evidence:** Provisioning runbook, login screenshots, auth test results.

## US-004 Product catalogue listing

**Title:** Product catalogue seed data and product listing page with nine products

**Story:** As a user, I want to see nine computer-hardware products after login so that I can start shopping from a deterministic catalogue.

**Dependencies:** US-003

**Acceptance criteria:**

- Given a signed-in student, when `/products` loads, then exactly nine seeded products appear.
- Given desktop width, when the grid renders, then products appear as three columns by three rows.
- Given a product card, when it renders, then it shows a real product photo, name, short description, INR price, stock status, and Add to Cart.
- Given Vwon Training Graphics Card, when its photo is shown, then the image is a graphics card and not a fan.
- Given an out-of-stock product, when Add to Cart is attempted, then the action is blocked with clear feedback.
- Given catalogue data, when prices and stock are shown, then they come from the backend.
- Given the signed-in header, when it renders, then Products is aligned with Logout.
- Given a signed-in student, when the header renders, then the username is not shown beside Logout. An avatar is shown instead, and hovering or focusing the avatar shows that student's username.

**Negative cases:** Guests cannot view the listing. Inactive products are hidden.

**Security notes:** Client cannot override price or stock.

**Test notes:** Count of nine products, real product photos, graphics-card image, header alignment, avatar hover username, responsive grid, stock states.

**Completion evidence:** Seed script, listing screenshot, product API response.

## US-005 Product details, search, filter, and sort

**Title:** Product details, search, filtering, sorting, and empty/no-results states

**Story:** As a user, I want to open a product, search, filter, and sort the catalogue so that I can find hardware quickly.

**Dependencies:** US-004

**Acceptance criteria:**

- Given a product card, when it is opened, then the detail view shows full description, SKU, price, stock, image, and quantity selection.
- Given a search term, when it matches name or description, then only matching products appear.
- Given a category filter and a sort option, when they are applied, then the list updates and Clear filters restores the full catalogue.
- Given a search with no matches, when results render, then a no-results state is shown.

**Negative cases:** Unknown slug shows not-found. Quantity cannot exceed stock.

**Security notes:** Detail API returns only active products to students.

**Test notes:** Search, filter, sort, clear, no-results, detail page.

**Completion evidence:** UI screenshots and API tests for query params.

## US-006 Customer cart

**Title:** Customer cart creation, persistence, item add/update/remove, and totals

**Story:** As a user, I want a persistent cart with quantity controls and server-calculated totals so that I can prepare an order.

**Dependencies:** US-005

**Acceptance criteria:**

- Given an empty cart, when `/cart` opens, then it shows a cart icon followed by `There is nothing to checkout. Add a product`, and Continue Shopping returns to `/products`.
- Given Continue Shopping, when it renders, then the label is white.
- Given Add to Cart, when the same product is added again, then quantity increases on one line.
- Given a populated cart, when it renders, then image, name, unit price, quantity controls, line total, remove action, subtotal, discount, shipping, tax, and grand total are shown.
- Given Checkout and Continue Shopping, when they render on the cart totals panel, then the two buttons sit side by side with visible space between them.
- Given quantity controls, when they render, then they use `+` and `-` instead of Increase and Decrease.
- Given quantity controls, when quantity is changed, then the minimum is one and the maximum is available stock.
- Given refresh or re-login, when the same student returns, then the cart is still present.
- Given the header, when items are in the cart, then the cart icon shows a live item count and opens `/cart`.

**Negative cases:** Another student's cart cannot be read or changed by swapping IDs. Unavailable products cannot be added.

**Security notes:** Totals are calculated on the server in paise.

**Test notes:** Empty cart with cart icon, `+` and `-` quantity controls, white Continue Shopping label, add, duplicate add, update, remove, persistence, ownership.

**Completion evidence:** Cart screenshots, API ownership tests.

## US-007 Address book and shipping

**Title:** Customer address book and checkout shipping information

**Story:** As a user, I want to save and choose shipping addresses and enter checkout shipping details so that an order can be delivered in the demo.

**Dependencies:** US-006

**Acceptance criteria:**

- Given the address book, when a student adds, edits, chooses, or deletes an address, then only that student's addresses change.
- Given checkout, when shipping is entered, then the heading `Shipping details` is bold and recipient name, address line 1, city, state/region, postal code, and country are collected. Address line 2 is not shown on checkout.
- Given the country field, when the student types, then the typed characters stay in the textbox, autosuggest shows matching countries, and keyboard selection works. There is no separate country dropdown.
- Given a saved address, when it is selected, then checkout uses that address.
- Given validation errors, when submit fails, then non-sensitive values are preserved and inline messages are accessible.

**Negative cases:** Another student's address ID is rejected. Required fields cannot be skipped.

**Security notes:** Address ownership is enforced on the server.

**Test notes:** CRUD, default address, checkout selection, IDOR attempt.

**Completion evidence:** Address book screenshots, API ownership tests.

## US-008 Coupon validation

**Title:** Coupon validation and discount calculation for vwonctc

**Story:** As a user, I want to apply a coupon beside a coupon textbox so that a valid training discount updates the order total.

**Dependencies:** US-006

**Pricing business rules:**

Money is stored and calculated as integer paise on the server. The browser never supplies the discount, tax, shipping, or grand total.

1. Subtotal is the sum of server prices times quantities for available cart lines.
2. Seed coupon `VWONCTC` gives 10% off eligible merchandise. The discount is rounded half-up to the nearest paise and cannot exceed the subtotal.
3. Discounted merchandise = subtotal − discount.
4. Shipping is ₹99 when discounted merchandise is below ₹2,000. Shipping is ₹0 when discounted merchandise is ₹2,000 or more, or when the cart is empty.
5. Tax is 18% GST on discounted merchandise only, rounded half-up to the nearest paise. Shipping is not taxed.
6. Grand total = discounted merchandise + tax + shipping. The total cannot be negative.

Worked example for one Vwon Wireless Mouse at ₹799.00:

- Subtotal ₹799.00
- 10% discount ₹79.90
- Discounted merchandise ₹719.10
- Tax 18% of ₹719.10 = ₹129.44
- Shipping ₹99.00 because ₹719.10 is below ₹2,000
- Grand total ₹947.54

**Acceptance criteria:**

- Given checkout, when the coupon controls render, then the textbox and Apply Coupon button sit beside each other.
- Given `vwonctc`, `VWONCTC`, or the code with surrounding spaces, when Apply Coupon is used, then `Coupon code applied successfully` appears in green and the server discount is shown.
- Given a valid coupon, when totals refresh, then tax is 18% of merchandise after the discount, shipping uses the discounted merchandise threshold, and the grand total matches the server.
- Given an invalid, expired, or ineligible code, when Apply Coupon is used, then `OOPS that is not the correct coupon code….` appears in red.
- Given an applied coupon, when the cart changes, then discount, shipping, tax, and grand total are recalculated on the server.
- Given a second apply or a stacking attempt, when it is submitted, then the server rejects it.
- Given an applied coupon, when Remove coupon is used, then the discount returns to zero and tax and shipping are recalculated without the coupon.
- Given an empty cart, when a coupon is submitted, then the response asks the student to add a product and does not treat the code as invalid.

**Negative cases:** Client-supplied discount amounts are ignored. Negative totals cannot occur. Another student's cart cannot receive or keep this student's coupon.

**Security notes:** Coupon lookup trims whitespace and compares case-insensitively. Students cannot read the coupon table. Calculation is server-side. The applied coupon is stored on the cart.

**Test notes:** Valid, invalid, case, whitespace, re-apply, remove, tax after discount, shipping threshold after discount.

**Completion evidence:** Checkout coupon screenshots, pricing unit tests.

## US-009 Checkout validation and simulated payment

**Title:** Checkout validation and simulated payment experience

**Story:** As a user, I want a clearly labelled demo payment form with validation so that I can practise checkout without real money or real card storage.

**Dependencies:** US-007, US-008

**Acceptance criteria:**

- Given checkout, when the payment section renders, then it is labelled `Demo payment — no real money will be charged`.
- Given a desktop checkout view, when the page loads, then Shipping details, Coupon code, and Payment sit side by side in that order, Payment is on the far right, and the three sections have the same height.
- Given the payment section, when it renders, then Place Order and Back to cart sit side by side at the bottom.
- Given the card number field, when digits are entered, then only 16 digits are accepted and extra digits are ignored.
- Given dummy card `4111111111111111`, a future expiry, a 3-digit CVV, and a cardholder name, when format validation runs, then the form can proceed.
- Given the expiry field, when `1230` is entered, then it is treated as `12/30`.
- Given missing or invalid required fields, when Place Order is attempted, then accessible inline errors appear in red.
- Given a validation error on another payment field, when Place Order is attempted, then the entered card number stays in the Card number field.

**Negative cases:** Real payment gateways are not called. Full PAN and CVV are not stored or logged.

**Security notes:** Document sample dummy values. Do not imply bank authorization.

**Test notes:** Digit limit, required fields, dummy success path, card number kept after a validation error on another field.

**Completion evidence:** Checkout screenshots, payment helper unit tests.

## US-010 Order creation and confirmation

**Title:** Secure order creation, inventory reservation/decrement, idempotency, and confirmation

**Story:** As a user, I want Place Order to create one confirmed training order and show a Thank You page so that I can complete the purchase journey safely.

**Dependencies:** US-009

**Acceptance criteria:**

- Given a valid checkout, when Place Order is submitted, then the server verifies authentication, cart, prices, stock, shipping, coupon, and totals before creating the order.
- Given success, when confirmation loads, then the heading is `Your order placed successfully. Thank you.`
- Given success, when confirmation loads, then it shows a unique order number, date, status, items, quantities, prices, discount, shipping, tax, final total, and shipping summary.
- Given confirmation labels and values, when the page renders, then a colon sits between each parameter and its value, for example `Order number: VWON-2027-000005`.
- Given confirmation, when payment information is shown, then only a masked indicator appears, for example `Payment: ****1111`.
- Given confirmation items, when the page renders, then Product, Qty, Price, and Line total appear one below the other.
- Given confirmation, when Order History is clicked, then `/orders` opens.
- Given a double-click or retry with the same idempotency key, when the request is repeated, then only one order exists.
- Given Place Order, when submission is in progress, then the button is disabled and progress is shown.

**Negative cases:** Empty cart, stale stock, or tampered totals cannot create an order. Duplicate orders are not created.

**Security notes:** Stock decrement is atomic. Order items snapshot name, SKU, and price.

**Test notes:** Happy path, idempotency, stock conflict, confirmation content.

**Completion evidence:** Confirmation screenshot, order API tests, inventory before/after evidence.

## US-011 Order history

**Title:** Customer order history and pagination/empty state

**Story:** As a user, I want to see only my own orders in a readable history so that I can find a past training purchase.

**Dependencies:** US-010

**Acceptance criteria:**

- Given a student with no orders, when Order History opens, then an empty state is shown.
- Given a student with orders, when history opens, then only that student's orders appear in a table with vertical and horizontal lines, plus Order ID, product image, product name, price, ordered date, View, and Cancel.
- Given a multi-item order, when the row renders, then the order is grouped clearly and not duplicated ambiguously.
- Given many orders, when history grows, then pagination or load-more is available.
- Given history, when it renders, then status, quantity, and total amount are visible.
- Given View, when the next screen opens, then the heading is `Order Summary`.

**Negative cases:** Another student's orders never appear.

**Security notes:** History queries are scoped to the session customer.

**Test notes:** Empty state, own orders, pagination, isolation.

**Completion evidence:** History screenshots, API isolation tests.

## US-012 Order summary and cancellation

**Title:** Order detail/summary page and order cancellation rules

**Story:** As a user, I want to view a complete order summary and cancel only eligible orders so that I can review or reverse a training purchase safely.

**Dependencies:** US-011

**Acceptance criteria:**

- Given View, when summary opens, then it shows order number, date, status, items, quantities, unit and line prices, subtotal, coupon/discount, shipping, tax, grand total, shipping address, and simulated payment status.
- Given `Pending`, `Confirmed`, or `Processing`, when Cancel is confirmed, then the server sets `Cancelled` and restores inventory once.
- Given `Shipped`, `Delivered`, `Cancelled`, or `Failed`, when Cancel is attempted, then the action is refused with a reason.
- Given a later catalogue price change, when an old order is viewed, then snapshot prices remain unchanged.

**Negative cases:** Cancel without confirmation does not change status. A second cancel does not restore stock twice. Other students' order numbers return not found or forbidden.

**Security notes:** Status transitions are enforced on the server.

**Test notes:** View, eligible cancel, ineligible cancel, snapshot immutability, ownership.

**Completion evidence:** Summary screenshot, cancellation tests.

## US-013 Admin products and inventory

**Title:** Admin dashboard and product/inventory management

**Story:** As a user, I want a protected admin dashboard so that an instructor can manage products, availability, and stock.

**Dependencies:** US-004, US-003 admin provisioning

**Acceptance criteria:**

- Given an admin, when `/admin` opens, then product, inventory, coupon, order, and test-data sections are reachable.
- Given a customer, when an admin URL or API is requested, then the server returns forbidden.
- Given admin product forms, when a product is created, updated, activated, or deactivated, then validation runs and the catalogue reflects the change.
- Given a product referenced by historical orders, when delete is attempted, then the product is archived or deactivated instead of removed.
- Given stock edits, when quantity is saved, then the value cannot become negative.

**Negative cases:** Hidden UI is not the only protection. Students cannot call admin APIs.

**Security notes:** Admin actions write audit logs without secrets.

**Test notes:** Role checks, product CRUD, archive rule, stock validation.

**Completion evidence:** Admin screenshots, authorization tests.

## US-014 Admin coupons and order status

**Title:** Admin coupon management and order status management

**Story:** As a user, I want instructors to manage coupons and fulfilment status so that training data and order lifecycle stay controlled.

**Dependencies:** US-013, US-012

**Acceptance criteria:**

- Given admin coupon management, when a coupon is created or deactivated, then validity dates, usage limits, minimum cart value, discount type, maximum discount, and eligibility can be configured.
- Given the seed coupon, when the training environment is reset, then `vwonctc` exists.
- Given admin order management, when orders are searched or filtered, then details can be opened.
- Given a status update, when the transition is allowed, then the order changes and an audit log is written.
- Given an invalid transition, when it is submitted, then the server rejects it.

**Negative cases:** Customers cannot change fulfilment status. Deactivated coupons cannot be applied.

**Security notes:** Audit metadata excludes secrets and card data.

**Test notes:** Coupon admin, invalid transitions, customer forbidden checks.

**Completion evidence:** Admin coupon/order screenshots, transition tests.

## US-015 API validation and documentation

**Title:** API validation, OpenAPI documentation, and Swagger UI

**Story:** As a user, I want a versioned, documented API so that students can practise API testing against a predictable contract.

**Dependencies:** US-010, US-014

**Acceptance criteria:**

- Given `/api/v1` endpoints, when they respond, then JSON shapes, status codes, and error codes are consistent.
- Given malformed params, query strings, or bodies, when a request is sent, then the server rejects it without stack traces.
- Given local or QA, when `/api/docs` is opened, then Swagger UI renders `docs/api/openapi.yaml`.
- Given OpenAPI, when it is compared with live handlers, then every implemented endpoint is documented.

**Negative cases:** Unexpected fields are rejected. Internal database errors are not leaked.

**Security notes:** Swagger UI is local/QA only.

**Test notes:** Contract checks and negative API tests.

**Completion evidence:** OpenAPI file, Swagger screenshot, API test results.

## US-016 Security hardening

**Title:** RLS/security hardening, audit logging, and security documentation

**Story:** As a user, I want server authorization, RLS, and security documentation so that students can learn safe access control.

**Dependencies:** US-015

**Acceptance criteria:**

- Given every business table, when policies are inspected, then RLS is enabled and ownership/admin rules are tested.
- Given IDOR attempts against cart, address, and order IDs, when they are sent, then access is denied.
- Given security docs, when `docs/security.md` is opened, then threat model, RLS, auth, secrets, simulated payments, and a checklist are present.
- Given deployed configuration, when headers and errors are inspected, then stack traces are hidden and security headers are present.

**Negative cases:** Role, price, and ownership values from the browser are ignored.

**Security notes:** Parameterized queries only. No tokens in localStorage unless the chosen auth architecture requires and secures it.

**Test notes:** RLS tests, IDOR tests, header checks.

**Completion evidence:** Security doc, policy SQL, authorization test results.

## US-017 Seed, reset, and recovery

**Title:** Seed, reset, and recovery tooling for QA test data

**Story:** As a user, I want instructors to restore known seed data so that each class starts from a deterministic state.

**Dependencies:** US-013, US-016

**Acceptance criteria:**

- Given seed scripts, when they run twice, then products, coupon, and fixtures remain consistent.
- Given admin reset for one student, when confirmation is provided, then only that student's cart, addresses, and orders are restored as documented.
- Given full QA reset, when confirmation is provided, then catalogue, coupon, inventory, and optional fixtures return to the known baseline.
- Given `QA_RESET_ENABLED` is not true, when reset is called, then the server refuses.
- Given the runbook, when an instructor follows `docs/runbooks/qa-reset.md`, then seed, reset, and recovery steps are clear.

**Negative cases:** Reset is not publicly callable. Destructive reset requires explicit confirmation.

**Security notes:** Service role stays on the server.

**Test notes:** Idempotent seed, student reset, full reset, disabled reset.

**Completion evidence:** Runbook, reset test results.

## US-018 Playwright automation framework

**Title:** Playwright UI/API automation framework, reports, fixtures, and test data catalogue

**Story:** As a user, I want a Playwright JavaScript framework with stable locators so that students can automate UI and API journeys.

**Dependencies:** US-012, US-015

**Acceptance criteria:**

- Given Playwright, when the suite runs, then fixtures, helpers or page objects, and environment configuration are in place.
- Given core journeys, when smoke and regression projects run, then login, catalogue, cart, checkout, coupon, confirmation, history, cancel, admin access, and reset are covered as implemented.
- Given API tests, when Playwright request context runs, then happy path, validation, authorization, ownership, not-found, and conflict cases are included.
- Given failures, when a test fails, then screenshot, trace, and HTML report output are available.
- Given `docs/locator-reference.md`, when a critical control is looked up, then Playwright and Selenium locator examples exist.
- Given `docs/test-strategy.md`, when it is opened, then pyramid, data, reporting, and defect handling are described.

**Negative cases:** Tests do not depend on order or fixed sleeps. Defect suites stay separate from the clean suite.

**Security notes:** Test data uses dummy personal and payment values only.

**Test notes:** Tags for smoke, regression, API, and defect-demonstration.

**Completion evidence:** Test commands, report path, locator reference.

## US-019 CI/CD and QA deployment

**Title:** GitHub Actions CI, Vercel QA deployment, environment configuration, and runbooks

**Story:** As a user, I want pull-request checks and a QA deployment path so that changes are verified before they reach the shared training site.

**Dependencies:** US-018, GitHub, Vercel, Supabase QA project

**Acceptance criteria:**

- Given a pull request, when GitHub Actions runs, then install, lint, unit tests, API tests, Playwright smoke tests, and production build execute on free GitHub-hosted runners without a payment method.
- Given branch protection guidance, when it is documented, then PR required, status checks required, no direct pushes to `main`, and review approval are listed.
- Given QA deployment, when Vercel is configured, then local and QA environment variables are separate.
- Given preview deployments, when they run, then they use safe test data.
- Given operations docs, when deployment, rollback, and migration order are needed, then the runbooks explain them in beginner language.
- Given `/api/health`, when QA is up, then the readiness check succeeds.

**Negative cases:** Secrets are not stored in the repository. Production deployment is not required.

**Security notes:** Secrets live in GitHub, Vercel, and Supabase stores.

**Test notes:** CI run evidence and health check.

**Completion evidence:** Workflow file, QA URL when available, runbooks.

## US-020 Intentional defect branches

**Title:** Three isolated instructor-controlled defect branches and defect exercise pack

**Story:** As a user, I want three isolated training defects so that students can practise finding failures without damaging the clean baseline.

**Dependencies:** US-018

**Acceptance criteria:**

- Given `main`, when the clean suite runs, then it is defect-free.
- Given instructor materials, when the register is opened, then exactly three defects are documented with ID, title, story, preconditions, steps, expected result, actual result, severity, layer, and instructor notes.
- Given defect branches `defect/DEF-001-ui-business-rule`, `defect/DEF-002-api-authorization`, and `defect/DEF-003-inventory-calculation`, when one is checked out, then only that defect is present.
- Given recovery, when the instructor returns to the known-good branch or tag, then the clean state can be verified.
- Given the student site, when it is deployed, then the instructor register is not published.

**Negative cases:** Defect branches are not merged to `main`. Defects do not leak another student's data, charge money, or corrupt the shared baseline.

**Security notes:** Instructor-only details stay out of student docs.

**Test notes:** Clean suite versus defect-demonstration suite.

**Completion evidence:** Branch names, instructor recovery notes, clean-suite results.

## US-021 Cursor agents and harness

**Title:** Cursor agent instructions, agent workflow, Bugbot review guidance, harness guardrails, and traceability

**Story:** As a user, I want agent instructions, review checklists, and a verification loop so that students can practise AI-assisted delivery safely.

**Dependencies:** US-001, US-018

**Acceptance criteria:**

- Given the repository, when agent files are opened, then Requirement Analysis, Test Design, Implementation, Code Review, Test Execution/Failure Analysis, and Documentation agents have narrow instructions.
- Given the sample workflow, when it is followed, then it covers story to tests to branch/PR to Bugbot to remediation to automated tests to failure analysis to human approval to merge.
- Given guardrails, when they are read, then allowed/denied commands, protected paths, secret handling, retry limits, stop conditions, and human-approval gates are defined.
- Given Bugbot guidance, when a review is prepared, then the checklist covers correctness, security, authorization, data integrity, accessibility, tests, and maintainability.
- Given traceability, when a PR template is used, then story, acceptance criteria, tests, and evidence can be linked.

**Negative cases:** Agents are not instructed to merge, deploy production, reset data, or change roles without human approval.

**Security notes:** Cloud Agent guidance includes diff, test, and permission review before accepting changes.

**Test notes:** Documentation review; no claim that Bugbot replaces human review or CI.

**Completion evidence:** Agent docs, harness diagram, Bugbot checklist.

## US-022 Handover pack

**Title:** Student/instructor handover pack, exercise workbook, and final acceptance evidence

**Story:** As a user, I want student and instructor handover materials so that a class can start, practise, and recover the training environment.

**Dependencies:** US-017, US-019, US-020, US-021

**Acceptance criteria:**

- Given instructor setup, when the 30-account CSV is generated locally, then it contains account number, username, and password and is marked private.
- Given students, when the quick-start is opened, then login, browsing, cart, demo checkout, order history, limitations, and reset guidance are present.
- Given instructors, when the instructor guide is opened, then provisioning, roles, reset, defect switching, expected automation outcomes, and recovery are present.
- Given the exercise workbook, when it is opened, then UI, API, negative, locator, debugging, defect, accessibility, authorization, and CI tasks are included.
- Given traceability, when the matrix is opened, then story, acceptance criterion, test case, automation, and PR/commit can be mapped.
- Given Word and Jira exports, when they are generated, then the backlog document and import CSV exist without invented Jira project keys.
- Given final acceptance, when the test report is written, then exact commands, pass/fail/skip counts, limitations, and evidence links are included.

**Negative cases:** The account CSV is not committed or published. Defect details stay out of student-facing docs.

**Security notes:** Training credentials are shared privately by the instructor.

**Test notes:** Final regression evidence must use real command output.

**Completion evidence:** Handover files, Word backlog, Jira CSV, final test report.

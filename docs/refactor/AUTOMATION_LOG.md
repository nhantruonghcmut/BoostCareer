# BoostCareer automation work log

Status: COMPLETE
Phase: UI/UX

## Baseline and checkpoint

- Source commit `8da9930` includes the deployed Oracle Object Storage and Gemini integration, the backend query split, shared frontend API clients, and the refactored CV dialogs and employer job manager.
- This checkout is isolated from deployment. No production credentials or database dumps are present.
- Begin by reconciling the roadmap in `REFACTOR_PLAN.md` and `HANDOFF.md` with the actual tree and tests. Treat the historical handoff as background evidence.
- Record an inventory, a dependency-ordered backlog with acceptance criteria, and two planning passes before implementation. Prioritize remaining large controllers and feature screens. Move to UI/UX only after the refactoring backlog is validated.

## Run entries

Append the date and phase, scoped plan, changed files, decisions, risks, sub-agent ownership, commands and results, unresolved issues, commit IDs, and the next independently verifiable task. Record when checks require external services or fixtures and how the remaining behavior can be validated safely.

## Program backlog and completion criteria

The historical roadmap and handoff were checked against the clean `automation/boostcareer` tree at `c013cad`, based on `8da9930`. Hardening, lazy routes, shared API clients, recruiting query modules, CV dialog extraction, and employer job form extraction already exist in history. There is no Git remote or local issue tracker in this checkout. Findings in the two refactor documents serve as the initial issue inventory. The old handoff's push script and live storage instructions are outside this program. Java and database dumps are outside the deployed Node/React refactor. Broad toolchain migration, response standardization, and storage backfills are excluded because their compatibility and deployment risks are independent of the targeted backlog.

### Phase 1 in priority order

- [x] Establish a service-free baseline for backend upload and frontend tests and build. Identify baseline warnings and gaps.
- [x] Separate employer and jobseeker controllers by domain, preserving route import surfaces and handler behavior. Compare exports, route wiring and representative responses with mock-backed checks.
- [x] Refactor public guest queries and AI controllers around their current domains. Verify list/detail payloads, pagination, AI fallback and error behavior using fixtures.
- [x] Extract jobseeker profile and CV form sections and employer company profile sections. Verify tab state, loading and mutation flows, including errors and cancellation.
- [x] Extract public job search and detail concerns. Verify filters, pagination, transitions and responsive behavior. Review database round trips using representative fixtures and change only measured, compatible operations.
- [x] Run backend and frontend suites, production build with a local API URL, and local regression checks for public, authenticated, cross-role and stored CV workflows. Record unresolved gaps before changing phase.

### Phase 2 in priority order

- [x] Audit the login, job search/detail, CV/profile, employer job and candidate workflows for reproducible defects and fix confirmed findings.
- [x] Audit keyboard operation, focus, accessible names, narrow-screen overflow and layout consistency in those workflows. Fix and verify against existing branding, Vietnamese copy and navigation.
- [x] Modernize dated shared controls in the audited workflows where changes preserve their interactions, labels and visual identity.
- [x] Run the two suites and production build again, verify changed workflows with synthetic fixtures on desktop and narrow layouts, and record results and remaining limitations. Set the exact completion line only after all criteria are satisfied.

## 2026-11-30 · Phase 1 · Service-free baseline

### Planning pass 1

The backend's only discovered test is `backend/src/test/cv-upload-test.js`, which mixes ESM with CommonJS and attempts to invoke storage. Replace it with assertions against the existing upload middleware using synthetic multipart fixtures and local Supertest requests. Inspect the frontend's three existing suites and run the normal CRA production build against a loopback API URL. Dependencies are missing in both directories. Run `npm ci` independently and preserve lockfiles. Do not invoke historical push or upload scripts.

### Planning pass 2

Verify the upload middleware contract through multipart parsing for accepted formats, rejected MIME/extension combinations and configured size limits. Keep request handling inside a test-only Express app and prevent storage or database calls. Assign the backend test file to an implementation agent and give a second agent read-only frontend baseline and compatibility review. The lead will install dependencies, review the patch for isolation, run both suites and the build, and checkpoint only validated changes. If unrelated baseline failures occur, record their reproduction and distinguish them from this slice's changes. Acceptance requires a passing backend suite and an observed, reproducible frontend baseline.

The frontend review confirmed nine tests across three suites: signed-out redirects, employer job mutations with mocked API hooks, and modal rendering and submission. The date-fns scratch files are empty and outside Jest discovery. Signed-in and cross-role routes, profile/CV and job-search workflows, and browser focus and viewport checks remain later acceptance work. Both installs are in progress using the committed locks.

### Intermediate validation

- Both `npm ci --no-audit --no-fund` runs passed on Node 24.22.3 and npm 11.19.1. No lockfile changes. Backend `node -e 'require("bcrypt")'` passed despite the lifecycle-script warning.
- Backend `npm test` passed 8/8. The replacement test drives the existing upload middleware with synthetic multipart requests and guards against object storage calls. Upload filter handling, rather than full app error serialization, is the scope of this test.
- Frontend `CI=true REACT_APP_API_URL=http://127.0.0.1:4000 npm test -- --watchAll=false --runInBand` passed 9/9 across three suites. Existing output includes React test API, select option and Router warnings. The loopback production build also passed.
- Phase 2 audit candidates from the frontend review include the document language and placeholder meta description in `frontend/public/index.html`.

### Checkpoint

- `CI=false REACT_APP_API_URL=http://127.0.0.1:4000 npm run build` passed. React Scripts reported existing ESLint warnings, an old Browserslist data warning, and the Node `fs.F_OK` deprecation. The built main bundle contains the loopback URL.
- `git diff --check` passed. The baseline checkpoint consists of this log and the replacement test. No route or application source changes were required.
- The next slice is the recruiting controller split documented below.

## 2026-11-30 · Phase 1 · Recruiting controller boundaries

### Planning pass 1

The domain SQL modules already landed in `1b58f56`. Current employer and jobseeker controllers still have over 700 lines each and interleave job, company/profile, candidate/CV and account/notification operations. Extract domain-specific handler modules under `backend/src/controllers/employer/` and `backend/src/controllers/jobseeker/`, retaining the existing controller entry files as explicit re-exports. The routes, middleware, model facades, database and storage services are dependencies. Risks include missing exports, routing namespace drift, changed error messages and inadvertent changes to file/DB side effects. The baseline test suite covers multipart filters only, so this slice needs representative route checks.

### Planning pass 2

Assign employer controllers to one agent, jobseeker controllers to a second and local route regression tests to a third, with exclusive paths. Preserve every handler name and body, including existing imports through model facades, and confirm route and middleware files remain byte-identical. The lead will review relocated handlers against the parent commit, check syntax and run backend tests. Exercise permissions and representative successful response envelopes using synthetic JWTs and stubbed database calls. Keep all backend service integrations local or mocked. Acceptance requires unchanged exports and handlers, representative local route tests, and the previously observed frontend baseline.

### Intermediate validation

- Baseline checkpoint `0120012` landed before staging recruiting files.
- Employer extraction compares equal to the parent for 28 handler bodies after normalizing EOLs and trailing whitespace. Facade export names also match.
- Existing employer `getJobseekerCV` is exported, references an undefined legacy query and has no active route. Keep it on the audit inventory. Active stored CV behavior is covered separately.
- The new route tests mount the real recruiting routers with existing authorization and response middleware. Database queries are mocked and object storage calls fail the test. The initial test attempt occurred during jobseeker extraction and hit a syntax error in an in-progress module. Re-run after the jobseeker changes settle.

### Checkpoint

- The employer and jobseeker agents extracted eight and seven domain modules respectively. Existing controller entry files explicitly re-export their original APIs. The route test agent added `backend/src/test/recruiting-routes.test.js`.
- The lead compared all 28 employer and 27 jobseeker handler expressions with `0120012` using Babel parser positions, ignoring line endings and trailing whitespace. The expressions and facade export sets match. `git diff --exit-code 0120012 -- backend/src/routes backend/src/middlewares backend/src/models` confirmed that routing, middleware and models were unchanged.
- After the jobseeker agent corrected three in-progress extraction boundaries, `node --check` passed for all backend source files. Backend `npm test` passed 14/14. The new tests cover missing credentials, cross-role denial in both directions, owner-scoped job rows, and preservation of encrypted and legacy stored CV references.
- Frontend `CI=true REACT_APP_API_URL=http://127.0.0.1:4000 npm test -- --watchAll=false --runInBand --silent` passed 9/9. The prior build covers the same frontend source. No lockfiles changed.
- The active route checks use one read per successful fixture and do not exercise live MySQL, storage or AI. Next work is the guest query and AI controller slice.

## 2026-11-30 · Phase 1 · Public queries and AI controller boundaries

### Planning pass 1

At checkpoint `2fd53ef`, `guestModels.js` still combines eight public queries for jobs, companies and marketplace summaries. Split by domain with the existing imports preserved through the facade. `aiControllers.js` still mixes HTTP handling with candidate and job text formatting and cache decoding. Extract the pure text formatters and cache representation helpers while retaining the existing provider selection and retry, prompts, cache writes and response contracts. Review the documented AI cache behavior and provider service before implementation. There are 14 backend tests with no guest or AI coverage. Existing Phase 2 audit candidates now also include logging of the jobseeker password-change body and CV deletion's legacy storage reference fallback.

### Planning pass 2

Assign guest query extraction and guest fixture tests to one agent, AI extraction and AI fixtures to a second, and cross-module contract review to a third agent with read-only ownership. Keep guest SQL text, bind order, public routes and data mappings unchanged. Preserve cache normalization of database dates and JSON values, input text passed to the provider and the existing endpoint error responses. Acceptance requires identical guest query expressions and route wiring, synthetic fixture tests for guest list/detail and AI cache and error behavior, and the complete local backend suite. Any provider fallback check must intercept the provider call with local fixtures. No changes to dependencies or infrastructure are part of this slice.

The guest review identified distinct existing response envelopes across search, related jobs, company listings and company detail. Preserve each envelope and its empty-result behavior. Add public job sort allowlisting and title-plus-skill bind order to the Phase 2 bug audit. The checked-in tree has no separate AI cache design document, so the current controller, model, provider service and baseline history are the contract sources.

### Checkpoint

- Guest agent split the eight public queries into four modules behind the existing model facade. Guest route fixtures cover job pagination and binds, empty company results, job detail and its view-update transaction, and the missing-ID response.
- AI agent extracted cache and text-format modules, keeping the HTTP handlers and original exports. Seven AI fixtures cover cache hits, stale/incomplete cache writes, candidate and job text sent to Gemini, a synthetic retry, and validation and provider errors. The review confirmed Gemini retries the same provider once for transient errors. The existing garbled AI success text is a Phase 2 audit finding.
- Lead and read-only reviewer confirmed all eight guest query bodies and all 12 AI function bodies preserve their tokens, with guest-only trailing whitespace normalization in the moved SQL. Routes, provider service and AI database model match `2fd53ef`.
- All backend source files passed `node --check`. `npm test --prefix backend` passed 25/25, with database and provider calls stubbed. `git diff --check` passed. Browser and live-service behavior are outside these fixture checks. The frontend profile slice is underway under the plans below.

## 2026-11-30 · Phase 1 · Profile screen boundaries

### Planning pass 1

The largest remaining profile screens are jobseeker profile layout (`Profile/index.js`, 1,016 lines), built-in CV sections (`Profile/yourCVwithUs.js`, 1,094 lines) and employer company profile (`Profile/companyProfile.js`, 783 lines). Git history already contains the CV modal components. Extract the jobseeker profile dialogs, display sections for the built-in CV, and company info/location/benefit sections. Keep routing and feature-local API hooks in their existing entry points where moving them would affect subscription or state lifetimes. Existing frontend tests cover routing, employer job management and shared modal structure, with no dedicated profile coverage. Watch for changes to Bootstrap DOM/target relationships, controlled form state, payload fields, reset behavior and asynchronous feedback.

### Planning pass 2

Assign jobseeker profile layout/dialog modules and their tests to one agent and employer company profile modules/tests to another. The lead owns `yourCVwithUs.js` and new `cvSections/` paths, separately from the previous CV dialog extraction. Preserve JSX class names, IDs, callbacks and section order. Exercise real entry components with local mocked RTK hooks, including loading and error handling where present, tab/modal targets, and representative submissions, success and cancellation. Run all frontend tests and a production build with the loopback API URL, then compare the diff and known warnings. Existing dialog and section behavior issues become Phase 2 findings unless required to preserve the contract.

### Intermediate validation

- Company agent extracted three section components and their form hooks, keeping queries and mutation ownership in the route component. Four targeted tests passed.
- Jobseeker agent extracted three dialogs through one feature-local frame and retained page state and tab routing. Five targeted tests and scoped ESLint passed.
- Lead extracted eight built-in CV display sections, kept dialog state in the entry point and consolidated delete selection. Three targeted tests passed for experience reset and edit payload, skill and language delete selection, and cancel. Full frontend suite and loopback build started.
- Phase 2 inventory additions include duplicate dialog IDs, labels and keyboard triggers on the jobseeker profile, premature modal dismissal, profile debug output, the employer controlled-input warning, and employer benefit pending flags after failures.

### Checkpoint

- Reviewed the profile markup, Bootstrap targets and preserved route entry points. The company page now owns queries and delegates its three sections to feature-local modules. The jobseeker layout owns data and mutations and delegates avatar, profile and expected-job dialogs. Built-in CV displays are isolated from mutation state, and unused CV state and subscriptions were removed after confirming they had no consumers.
- `CI=true REACT_APP_API_URL=http://127.0.0.1:4000 npm test --prefix frontend -- --watchAll=false --runInBand --silent` passed 21/21 across six suites. `CI=false REACT_APP_API_URL=http://127.0.0.1:4000 npm run build --prefix frontend` passed with baseline warnings elsewhere. The lead repeated both after removing unused built-in CV state. `git diff --cached --check` passed. Backend source is identical to `786d187`.
- The UI tests use real route entry components and mocked hooks, with Bootstrap target attributes and event delegation tested at the DOM level. Actual keyboard focus behavior requires a browser check in Phase 2. Continue with public search and detail under the plans below.

## 2026-11-30 · Phase 1 · Public job search and detail

### Planning pass 1

The public job list (`WorkManagePage/index.js`, 711 lines) and detail (`WorkManagePage/workDetail.js`, 716 lines) mix visual sections with search/filter and recruiting workflows. The previous guest fixture tests establish paging and detail backend behavior, while frontend search/detail coverage is absent. Extract the filter and results/paging view from search and the related jobs and other appropriate display concerns from detail. Retain the current routes, hooks, filter/request shapes and mutation behavior. Audit DB round trips in employer job writes and jobseeker overview using source and synthetic counts before proposing changes. State lifetime, URL synchronization, locale-sensitive formatting and anonymous vs signed-in query behavior are the key risks.

### Planning pass 2

Assign the search entry and `search/` helpers to one agent, detail entry and `detail/` helpers to another, and the DB query review to a third read-only agent. Each screen owner can add focused local mocked tests in its own path. Keep UI markup, request parameters, navigation and role-safe interactions stable. Verify the filter apply/reset behavior, page changes and route transitions using React Testing Library with memory routing, and exercise detail content, loading or related results, and applying/saving where feasible. Use full suites and a loopback production build. Record the search list's unstable default derived jobs array and any other confirmed behavioral bugs for Phase 2. A batch SQL change requires proven row/order/transaction compatibility and measured query savings, with a separate plan if justified.

### Synthetic database round-trip review

The reviewer used a mocked connection with 3 certifications, 2 languages and 5 skills. Employer create used 11 SQL statements and update used 14, excluding BEGIN/COMMIT. With empty arrays both used one statement, and update preserved stored requirements. A batch could reduce the rich fixture to 4 and 7 statements, respectively. Defer the batch decision until there is evidence from a representative MySQL fixture for duplicate and foreign key failures, transaction rollback, and packet bounds. Jobseeker overview currently uses 12 sequential queries. Three may be combinable, but first address the independently verified total-view bind bug. The installed driver binds a date where the one-placeholder query expects the profile ID. Add this to Phase 2. No database or schema changes were made.

### Checkpoint

- Search agent extracted filters, results and pagination. The route entry still owns applied and draft filters, sorting and navigation. A stable default jobs array prevents repeated updates before search data arrives. Six focused tests passed. Browser request tracing confirmed the existing anonymous saved-jobs request, which is assigned to Phase 2 along with URL draft synchronization and accessible filters.
- Detail agent extracted the header, information and related jobs sidebar. The entry point retains requests, actions and analysis dialog. Four focused tests passed for public navigation, saved/applied mutations and analysis. Phase 2 will address missing status UI, jobseeker-only query gating and the anonymous AI login action. Existing detail effect-dependency warnings are recorded.
- `CI=true REACT_APP_API_URL=http://127.0.0.1:4000 npm test -- --watchAll=false --runInBand --silent` from frontend passed 31/31. `CI=false REACT_APP_API_URL=http://127.0.0.1:4000 npm run build` passed with existing warnings. Chromium 145 against the loopback build and intercepted API fixtures validated search-to-detail navigation and the anonymous apply dialog including Escape dismissal at 1280 and 390 px. Both screens measured zero document overflow with this fixture at both widths.
- `git diff --cached --check` passed. No unbatched SQL changes were made. The Phase 1 regression gate below closes remaining auth and encrypted download coverage.

## 2026-11-30 · Phase 1 · Local regression gate

### Planning pass 1

The existing 25 backend tests cover multipart, guest, AI, owner job lists and recruiting role boundaries, including stored CV reference preservation. The profile frontend checkpoint `b5c2fc1` adds 12 tests. Close the verified gap between a stored CV reference and the encrypted storage reader, and exercise the auth cookie flow against the real application router with synthetic user rows. Tests need no external credentials or live services. Search/detail UI validation remains in progress under the preceding slice.

### Planning pass 2

Delegate backend route fixture expansion to an agent while the two frontend owners finish their disjoint work, and have the lead run the full suites and build after integration. Use actual routes, existing status/response middleware, a synthetic password hash and guarded DB and S3 stubs. Acceptance is successful cookie-authenticated recruiting access, denial of other roles and non-owner CV access, authorized encrypted CV read with preserved bytes and response headers, full suites and production build with a loopback API URL. Run an additional boot/health check on loopback using synthetic config, and document readiness limits. Change the phase marker only after the full Phase 1 backlog passes and outstanding issues are assigned to the finite Phase 2 backlog.

### Intermediate validation

- Backend fixture agent mounted the real route aggregator and added synthetic login and stored encrypted CV cases. Targeted and full backend test runs pass, pending lead rerun at the complete gate.
- A sanitized-environment boot of `node index.js` bound only to loopback. Real HTTP probes verified `/health` returns 200 and `/ready` returns the expected 503 when the synthetic loopback database port is closed. SIGTERM shutdown exited 0. Successful database readiness is outside this smoke check.
- Playwright 1.58.2 and Chromium were installed into temporary caches for desktop and narrow viewport checks. Browser API requests are intercepted and non-loopback assets are blocked. No dependency declaration or lockfile changed.

### Phase 1 completion checkpoint

- Search and detail checkpoint `274734b` passed the frontend suite and loopback build. The same frontend source is included here.
- The backend agent added six integration cases in `backend/src/test/recruiting-routes.test.js`. Lead reran `npm test --prefix backend`, which passed 31/31. Tests assert real bcrypt login and signed cookie reuse, cross-role authorization, saved legacy/encrypted references, private PDF/attachment headers and exact decrypted bytes. Unauthorized encrypted CV requests reach no storage calls.
- The build, targeted browser checks, local health and shutdown smoke, and both suites meet the Phase 1 acceptance criteria. `git diff --cached --check` passed. Lockfiles still match `8da9930`. Successful MySQL readiness, live provider/storage integrations and real-data throughput were outside the local checks.
- Phase 2 can start. Prioritize confirmed fixes within the existing recruiting workflows and repeat the end-to-end local gate before completion.

## 2026-11-30 · Phase 2 · Confirmed workflow defects and control improvements

### Prioritized audit findings

1. Backend correctness and data minimization. Restrict public job sort to the three shipped choices, fix title/skill bind order and empty skill handling, correct the jobseeker overview total-view parameter, remove login and password-change credential debug payloads, and repair the garbled Vietnamese AI success message.
2. Public recruiting. Gate private list/detail requests to jobseekers, keep URL-backed search controls synchronized, expose detail loading/error and related-job states, and give search filters and key detail controls accessible names. Keep public routes and authenticated apply/save behavior.
3. Profile and company. Repair profile dialog label references, keyboard interaction and reliable save feedback, and fix the confirmed benefit pending and company phone warnings. Retain form and mutation contracts.
4. Login and shared actions. Improve login form keyboard and error semantics, use unique login dialog labeling, remove unnecessary modal instances in the audited search/detail paths, and update the Vietnamese document metadata. Preserve copy, branding and existing registration/login paths. Audit employer jobs and candidate actions using fixtures, and fix concrete accessibility or workflow issues from that review.
5. Re-run backend/frontend suites, loopback build and Chromium checks at desktop and narrow widths for public and authenticated flows. Check keyboard actions and visible focus. Record any remaining limits and distinguish backlog items outside the validated audit.

### Planning pass 1

Phase 1 completed at `85d68bd` with 31 backend and 31 frontend tests. The work log contains confirmed bugs from route fixtures, source audits and intercepted Chromium requests. Reproduce each fix with local data and target feature files only. Maintain menu links, CV permissions and stored references. Principal dependencies are route contracts, RTK Query skip and cache behavior, Bootstrap focus management and Redux auth thunk payloads. Risks include role gating regressions, changed defaults, duplicate IDs, click/submit regressions and async controls stuck in pending states.

### Planning pass 2

Give the backend defects and focused tests to one agent, search/detail and their feature-local controls/tests to a second, and jobseeker/company profile and their tests to a third. The lead owns login page/shared login control, Vietnamese document metadata and employer jobs/candidate audit. Coordinate any LoginModal prop use across the lead and search/detail owner. Preserve backend envelopes and allowed sorts, and restrict logged information to existing non-sensitive telemetry. Build and run all tests with synthetic data. Browser acceptance covers signed-out login and search/detail keyboard navigation at 1280 and 390 px, authenticated representative profile and employer screens, progress/error states, and absence of horizontal document scrolling with the test fixtures.

### Backend checkpoint

- Backend agent fixed the sort allowlist and parameter order for search, overview profile binding, credentials in auth/debug and error body diagnostics, and the Vietnamese AI success message. Tests cover the supported sort choices, scalar/comma/repeated skill values, missing filters, overview bind and auth log redaction. Lead made the skill join return distinct job IDs, so a job matching two selected skills counts and appears once, and extended the SQL assertion.
- `npm test --prefix backend` passed 39/39 with synthetic fixtures. `git -c core.whitespace=cr-at-eol diff --cached --check` passed and preserves existing CRLF backend files. Routes, role gates, response envelopes and lockfiles are preserved. Search behavior is verified at the SQL and bind contract with stubs, with no live database performance claims.
- The frontend fixes and browser exercise are the next checkpoint. Login form work also removed a frontend auth debug statement that printed the credential-bearing thunk action. Employer candidate review found a detail action reading an ID absent from the query payload. Employer job edit review found form fields retained defaults over stored working type and requirements. Both have local fixes and regression coverage in progress.

## 2026-11-30 · Phase 2 · Session recovery and private cache isolation

### Planning pass 1

The independent integration review found that the shared authenticated RTK base query requests the wrong refresh method and path, and the persisted store never clears private recruiting caches when the authenticated principal changes. Same-argument queries could otherwise show previous saved/applied, profile or AI data on a shared browser. Fix the normal auth/store entry points in `baseQueryWithAuth.js` and `store.js`, with tests. The backend refresh contract is POST `/api/auth/refresh` with cookies. Risks include changing guest caches, hydration behavior, retry recursion and in-flight results.

### Planning pass 2

The backend review agent owns the independent store/base query fixes and tests while the lead finishes frontend UI validation. Preserve current logout behavior on refresh failure and replay the original request once after successful refresh. Reset employer and jobseeker RTK cache state on principal changes, including force logout, and retain guest/category caches. Test refresh through a mocked fetch and auth changes on the real store without network. Re-run complete local suites and build before final browser verification.

### Intermediate UI integration

- Search/detail and profile/company owners completed their scoped fixes and tests. Lead added inline login errors with focus, unique dialog and field labels, retained keyboard access on shared bookmark and employer row actions, preserved stored edit selections and normalized the candidate detail ID. Independent Chromium review reproduced a registration backdrop leak, so the modal registration link now hides the dialog before navigation.
- The first integrated frontend run passed 44/44 and built successfully. Chromium then found focus could leave a failed login dialog, and an employer edit with missing optional requirements could throw on opening. Lead fixed both and added a null-field regression. The final integrated build, all suites and Chromium rerun are in progress.

### Session checkpoint

- Session agent corrected RTK refresh to cookie-authenticated POST `/api/auth/refresh`, replays the original request once after success, and ignores obsolete responses after abort. Backend refresh-only requests now receive canonical token claims in the same protected request.
- The store aborts and resets the private employer and jobseeker caches when ID or role changes, including logout. Guest/category cache entries survive and no reset occurs for same-principal updates.
- Lead reviewed the session diff. `npm test --prefix backend` passed 41/41. The full frontend suite passed 52/52 including seven new mocked refresh and store tests. Production build passed. `git -c core.whitespace=cr-at-eol diff --cached --check` passed. No live service or credential use. Final UI checkpoint is awaiting the Chromium workflow gate.

### Browser corrections before final validation

- At 1280 px the updated login, search/detail, jobseeker avatar retry, employer jobs, candidate and company workflows all passed. At 390 px the first pass found a 68 px employer dashboard overflow. Lead added a shrinkable main panel, a scoped responsive table, and keyboard-accessible dashboard navigation and employer row controls. The next pass cleared employer jobs and exposed a separate 13 px candidate card overflow. Lead now lets candidate text wrap beside a responsive avatar.
- Chromium also verified the failed login remains in the dialog, Escape returns focus to the initiating control, registration removes Bootstrap's overlay and scroll lock before navigating, and an avatar retry closes the correctly labelled profile dialog only after success. Narrow overflow is being rechecked against the final bundle.

### Final UI and program checkpoint

- Public search now keeps URL-backed filters synchronized, encodes experience bands using the existing backend values, names keyboard controls, and skips private requests for anonymous and employer sessions. Job detail loads current-argument data, separates loading/empty/error states, provides retry and uses one named sign-in dialog. AI scores display a legitimate zero distinctly from absent data.
- Profile and company screens retain labelled Bootstrap dialogs, supported CV references and existing mutation payloads. Failed profile, company and employer job mutations retain their controls and drafts for retry. Job edit restores stored schedule, gender and marital requirements and tolerates null optional text. Employer job actions are keyboard operable in a contained table, candidate calls-to-action use the returned profile ID, and cards wrap on narrow screens. Shared login uses validated named controls and Vietnamese document metadata.
- `npm test --prefix backend` passed 41/41. `CI=true REACT_APP_API_URL=http://127.0.0.1:4000 npm test --prefix frontend -- --watchAll=false --runInBand --silent` passed 52/52 in 12 suites. `CI=false REACT_APP_API_URL=http://127.0.0.1:4000 npm run build --prefix frontend` passed, with existing React Scripts, ESLint and Browserslist warnings. The bundle contains the loopback API URL.
- Ran the temporary Playwright 1.58.2 harness with Chromium 145 against the built app served on loopback. At 1280 and 390 px, the fixtures passed keyboard login submission and inline error feedback, public search-to-detail navigation, anonymous request gating, bookmark/apply keyboard dialogs and focus return, backdrop-free registration navigation, jobseeker avatar failure and retry, employer edit and renewal, candidate action links, and company phone display. The tested screens had zero horizontal document overflow and no uncaught page errors. API requests were intercepted and non-loopback assets blocked.
- `git -c core.whitespace=cr-at-eol diff --cached --check` passed. Both lockfiles match `8da9930`. All work is in the local branch. Verification used synthetic rows, mock storage and Gemini, and an unavailable loopback database readiness fixture. Live service behavior, real-data SQL throughput and compatibility of legacy CV object deletion were outside the validated scope. Employer write batching, overview read consolidation, dormant CV export cleanup and UI outside the audited workflows remain separate follow-up opportunities.

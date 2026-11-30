# BoostCareer automation work log

Status: ACTIVE
Phase: REFACTOR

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
- [ ] Refactor public guest queries and AI controllers around their current domains. Verify list/detail payloads, pagination, AI fallback and error behavior using fixtures.
- [ ] Extract jobseeker profile and CV form sections and employer company profile sections. Verify tab state, loading and mutation flows, including errors and cancellation.
- [ ] Extract public job search and detail concerns. Verify filters, pagination, transitions and responsive behavior. Review database round trips using representative fixtures and change only measured, compatible operations.
- [ ] Run backend and frontend suites, production build with a local API URL, and local regression checks for public, authenticated, cross-role and stored CV workflows. Record unresolved gaps before changing phase.

### Phase 2 in priority order

- [ ] Audit the login, job search/detail, CV/profile, employer job and candidate workflows for reproducible defects and fix confirmed findings.
- [ ] Audit keyboard operation, focus, accessible names, narrow-screen overflow and layout consistency in those workflows. Fix and verify against existing branding, Vietnamese copy and navigation.
- [ ] Modernize dated shared controls in the audited workflows where changes preserve their interactions, labels and visual identity.
- [ ] Run the two suites and production build again, verify changed workflows with synthetic fixtures on desktop and narrow layouts, and record results and remaining limitations. Set the exact completion line only after all criteria are satisfied.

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

# Verification record

Updated December 3, 2026. Pre-course 3.1 adds the optional practice AI wish and updates the existing practice-setting item. Optional email linking from pre-course 3.0/post-course 2.0 remains unchanged. The delivery now contains two independent GitHub Pages projects, `ai-surgeons-pre-course` and `ai-surgeons-post-course`, each with its own `index.html`, runtime assets, tests, configuration, documentation and deployment workflow.

## Automated and package checks

All **59 tests pass in each standalone project** on Node.js 24.15.0, with no installed dependencies. JavaScript syntax checks pass. The shared test suite covers original survey requiredness, tools/scales/sliders/N/A, radial geometry/accessibility, optional demographics, conditional collaboration, escaped text, payloads and mocked submissions.

Email-specific checks cover optional blank addresses, malformed email, configurable required-email branches, trimming/lowercasing without dot or plus-tag removal, independent pre/post state, and a valid address plus separate explicit permission for course follow-up. Collaboration contact permission is independent and never inferred from the survey email. Current payloads have `participant_email` and `course_followup_contact_permission`; no participant-code field or generator remains.

An independent audit confirmed that the original eight pre-course questions and their choices, examples, instructions and scales remain unchanged. The original eight questions are now numbered 1–4 and 6–9. Versions are `ai-surgeons-pre-course-3.1` and `ai-surgeons-post-course-2.0`.

Each package was checked for the correct entry-point survey type, complete relative HTML/module dependencies, preserved configured public endpoint, optional-email setting, and a blank optional cross-survey URL. Each workflow publishes the nine runtime files plus generated `.nojekyll` and does not require the other project's HTML. ZIPs include the hidden workflow and all source/tests/docs; temporary QA files, response exports and `.Rhistory` are excluded.

## Browser checks

Browser checks used isolated temporary pre/post pages with synthetic data and mocked fetch. Those fixtures are outside the deliverables, contain no live endpoint, and were not published. No test email or response was sent to the live Formspree form.

- Both standalone survey flows run under a repository-style subpath. The pre-course original items, two profiles and N/A remain intact; post-course retains repeated confidence/future interests, output controls and its single future-interest profile.
- Either survey can reach review with a blank email and unchecked course follow-up. A pre-course mock payload explicitly contained blank email, false follow-up permission and no old code field.
- Requesting follow-up without an address shows an inline error; unchecking that optional request permits completion. Invalid entered email shows an error; a valid address permits continuation and review editing.
- Mixed-case pre-course email and the same lowercase post-course address produced equal normalized `participant_email` values with the plus tag preserved. No email appears in either URL.
- The post-course email and permissions start empty/unchecked rather than transferring values from pre-course. A pre-course follow-up opt-in did not opt into collaboration. A post-course collaboration opt-in did not opt into course follow-up; its alternative collaboration email could remain blank.
- Pending submission disables duplicate clicks/navigation. Mocked 500 failures preserved answers; explicit mocked 200 retries confirmed success. The post-course retry retained an identical email/permission payload and submission metadata, with two deliberately dispatched requests total. Success retained profiles/table/print access.
- At **320px mobile width**, email controls and review navigation fit without horizontal overflow; email input height was about 54px. Keyboard Tab moved from email to the follow-up checkbox; Space toggled the checkbox and its conditional requirement label. Error focus and accessible labels/descriptions were inspected.

## New practice-question checks

- Page 1 contains exactly one Question 5 after Question 4 and before navigation. Its five-row optional textarea has a linked label and description, and the exact helper is italic. Required Questions 1–4 are unchanged.
- Question 5 and practice setting were both skipped in a browser flow with blank email; review showed “Not provided” for both and the request counter remained zero.
- A two-line wish survived Continue/Back navigation and review editing and retained line breaks in the review and captured JSON payload. Current use, future interests, projects and comments visibly use numbers 6, 7, 8 and 9.
- The existing setting item starts blank and offers the seven requested choices. Other reveals an optional labeled textbox; leaving it blank permits review, with “Not provided” for Other details.
- Entered Other text survives switching away and returning. Switching to Academic hides the field and omits its content from review; both canonical and legacy Other payload fields are blank. Selecting Other again restores the text and includes it in both aliases on explicit submission.
- Tab from the wish moves to Back; Tab from the setting select reaches its revealed Other textbox. At 320px, both new controls fit at 288px width without horizontal overflow; the setting select is 52px high, textarea about 160px high, and focus outlines are visible. Labels, descriptions and optional requiredness were inspected. This is not a full screen-reader audit.
- Two deliberate browser mock requests exercised a 500 failure and later 200 success. Pending Submit was disabled; failure preserved answers, multiline text and setting selection. Automated mocks also verify active Other, inactive Other, blank fields, escaping, all setting values, metadata, stable original fields and exclusion of pre-only additions from post payloads.
- The package generator now removes stale generated tests absent from shared source. Both standalone folders pass the same 59 current tests; ZIP validation checks their workflow and relative module dependencies.

## Deployment repair

The reported failed run contained two artifacts named `github-pages` from different attempts of the same run. The workflow now names its artifact with both run ID and attempt and uses that same name for upload and deploy. It includes `sections.js` in the published assets and uses Node 24-compatible configure/upload/deploy actions. The existing public Formspree configuration is preserved. A direct update through the GitHub connection returned HTTP 403 (“Resource not accessible by integration”) before any tree or commit was created. The live repository was not changed by this update. The complete pre-course package includes the deployment fix for upload. Local and mocked checks do not establish live Formspree receipt.

## Privacy, print and limits

The UI states that email identifies responses, is sent privately with answers through Formspree, and is not published by this app. Course follow-up and collaboration use separate unchecked permissions. A different collaboration contact email is optional; permitted collaboration contact may use the survey email without copying it into another answer. Neither permission authorizes public sharing or research participation.

No analytics, persistent response storage, response logging, public dashboard or automatic invitation/reminder sender is included. Email/contact review sections are excluded from the participant profile printout. Existing radial/print layouts are retained; native PDF pagination, a physical phone touch test and a full screen-reader walkthrough remain launch checks.

## Before sharing the public links

1. Extract and upload each complete package's contents to its own repository, replacing the old workflow where applicable. Use each package's [DEPLOYMENT.md](DEPLOYMENT.md) and README. The pre-course target is the existing `sagesnbt/aitoolkitpresurvey` repository; the post-course package is ready for a separate repository. A ZIP download itself does not publish a site.
2. Confirm each active Formspree endpoint, recipients, spam/CAPTCHA and domain configuration. Perform clearly labeled synthetic pre/post submissions from the final public URLs; verify all original values, type/timepoint/version, optional email, both permissions, dashboard receipt and intended notifications. **Live receipt and delivery remain unverified.**
3. Check each published root URL and refresh it on a phone; confirm physical touch and final PDF output. Exclude launch/test responses from evaluation.
4. Before collection for publication, confirm participant information, consent wording/process and institutional review requirements for identifiable email linkage. Review [SURVEY_REVIEW.md](SURVEY_REVIEW.md), [DATA_DICTIONARY.md](DATA_DICTIONARY.md) and [EVALUATION_PLAN.md](EVALUATION_PLAN.md).

Email matching is a private analysis step using unique normalized addresses at both timepoints. Blank, unmatched or ambiguous records remain unpaired; do not infer aliases or matches from names/demographics. Use a restricted linkage/permission roster and separate analysis IDs. Older code-based records do not automatically match the new email scheme. The app makes no competence, clinical-benefit or causal-effect claim and computes no overall aptitude or improvement score.

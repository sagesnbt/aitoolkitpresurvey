# Pre-Course Survey — standalone GitHub Pages project

This folder is the complete **pre-course survey** project. Its own `index.html` opens the correct survey at the site's root. Upload its contents to **your existing pre-course repository**. No files from the other survey project are needed.

Local preview: `npm start`, then open **http://127.0.0.1:4181/survey/**. Run `npm test` for the included checks. No dependency installation or build is required.

Email is optional. Participants should use the same address in both surveys for private response linking. Course follow-up and collaboration contact permissions are separate and start unchecked. Email is excluded from profile printouts. No invitations or follow-up emails are sent automatically.

Follow [DEPLOYMENT.md](DEPLOYMENT.md) to upload and publish this project. The configured public Formspree endpoint is retained in `config.js`; change it there if this survey should use a separate form. Publication status is shown in the destination repository’s Actions tab; extracting this package does not publish it.

## Full setup, privacy and evaluation documentation

A static, mobile-friendly application for **Building Your AI Toolkit: A Hands-On AI Course for Surgeons**, delivered as **two independent GitHub Pages packages**, `ai-surgeons-pre-course` and `ai-surgeons-post-course`. Each package has its own `index.html` and can be deployed to its own repository. Participants open a regular URL without an account or app installation. [Course information](https://www.sages.org/course-info/?courseID=97).

The application has no runtime dependencies, build step, custom backend, analytics, or private API credentials. All application assets are included and use relative URLs so they work at a GitHub Pages repository subpath. This delivery supplies source and local previews. See [VERIFICATION.md](VERIFICATION.md) for the validation record; live Formspree receipt remains unverified.

## Preview and checks

Install Node.js 18 or later, extract one delivery ZIP, and open a terminal in that package's folder:

```sh
npm start
```

Open [http://127.0.0.1:4181/survey/](http://127.0.0.1:4181/survey/). The pre-course package opens pre-course; the post-course package opens post-course. The `/survey/` prefix exercises a repository-style subpath, and the root URL also works. Run one preview at a time or set different `PORT` values. Stop the server with Ctrl+C. No `npm install` is needed; Node is used only for preview and tests, while GitHub Pages serves files directly.

```sh
npm test
```

See [VERIFICATION.md](VERIFICATION.md) for checks performed and remaining launch setup. Opening `index.html` directly with a `file:` URL is not the supported preview method because the application uses JavaScript modules.

## Configure Formspree

1. Create a Formspree account and a new form. Configure the course directors' notification recipient in Formspree, and complete any email verification or form activation requested by the dashboard.
2. Keep the existing configured public endpoint in `config.js`, or copy the endpoint from a new form. The configuration has this shape (the placeholder below is an example, not a replacement for the configured form):

   ```js
   export const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";
   export const POST_FORMSPREE_ENDPOINT = FORMSPREE_ENDPOINT;
   export const REQUIRE_PARTICIPANT_EMAIL = false;
   export const OTHER_SURVEY_URL = "";
   ```

   Each standalone package uses its configured `FORMSPREE_ENDPOINT`, with `POST_FORMSPREE_ENDPOINT` kept as a compatibility alias. Both packages retain the existing form by default; `survey_type`/`timepoint` distinguish their submissions. To collect separately, replace the active endpoint in the post-course package with a second public endpoint and activate/configure that form too. The shared development source supports a separately configured `POST_FORMSPREE_ENDPOINT`. Endpoints are public; never add account passwords, API keys, or CAPTCHA secret keys to the repository.

   Email is **optional**, as requested: keep `REQUIRE_PARTICIPANT_EMAIL = false` in both projects. An entered address must be valid; selecting course follow-up requires an address or unchecking that permission. Blank email with no follow-up request is allowed and remains unpaired. The flag can support a future reviewed required-email policy, but that is not this delivery's setting.

   Leave `OTHER_SURVEY_URL` blank to hide cross-survey navigation. After both projects are deployed, it may be set to the other survey's full HTTPS URL. Never include participant information in that URL.
3. Check spam and CAPTCHA settings in Formspree. For an uninterrupted browser-side flow, configure a supported on-page CAPTCHA if the form requires one, or select the form's appropriate CAPTCHA setting in the dashboard. Adding a CAPTCHA requires its public widget/token integration in the application; this package does not include one. Never place its secret key in the site. See [Formspree CAPTCHA settings](https://help.formspree.io/articles/form-and-project-settings/recaptcha-settings).
4. If using **Restrict to Domain**, enter the final published hostname, such as `your-account.github.io`, without protocol or repository path. Local preview or a different hostname may then be treated as spam. Keep the cross-origin referrer available; `no-referrer` and `same-origin` policies can cause submissions to be marked as spam. See [Formspree domain restrictions](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain).

The app sends a JSON `POST` with `Accept: application/json` and `Content-Type: application/json`. It displays success only for a successful HTTP response, disables submission while a request is pending, and preserves answers after a failure. A missing or placeholder endpoint permits local review but cannot submit. There are no automatic retries; participants deliberately select Retry. See [Formspree's manual fetch example](https://formspree.io/blog/formspree-ajax/) and [current AJAX documentation](https://help.formspree.io/articles/building-your-form/submit-forms-with-javascript-ajax).

Formspree imposes account-plan submission limits and a system limit of 20 posts per minute per form. A 429 response displays a wait-and-retry message. Do not load-test the live endpoint. See [official limits](https://help.formspree.io/articles/form-and-project-settings/system-limits).

## Publish on GitHub Pages

Create or select a separate destination repository for each package. **Extract each ZIP and upload its contents, not the ZIP itself or an enclosing folder.** In each repository, place that package's `index.html`, JavaScript/CSS/assets, and hidden `.github`/`.nojekyll` files at the root. Do not mix the two packages or place one inside the other. Keep real responses, exports, participant details, and private credentials out of either repository.

For the included workflow:

1. Push the files to the repository's `main` branch.
2. In GitHub, open **Settings → Pages → Build and deployment → Source**, and select **GitHub Actions**.
3. The included `.github/workflows/pages.yml` publishes on pushes to `main` and supports manual **Actions → Deploy to GitHub Pages → Run workflow**. If your default branch has another name, update the workflow's branch setting.
4. When deployment succeeds, use the URL shown in **Settings → Pages**. A project URL is normally `https://your-account.github.io/your-repository/`. Open that URL on a phone and refresh it before sharing.

The previously identified [pre-course repository URL](https://sagesnbt.github.io/aitoolkitpresurvey/) may continue to host the pre-course package. The new post-course repository name and URL are not assumed. Obtain its actual URL from that repository's **Settings → Pages**; post-course opens at that new site's root `index.html`. Updating local files does not deploy either package. Check each final URL directly and refresh it before sharing.

The Actions workflow creates `.nojekyll` in the published artifact. Browser uploads may omit hidden folders: if `.github` was omitted, use **Add file → Create new file**, enter exactly `.github/workflows/pages.yml`, and paste the supplied workflow's complete contents. Replace any default `name: CI` template. Repeat for each repository.

Alternatively, disable the included deployment workflow, choose **Deploy from a branch**, select `main` and **/(root)**, and save. Keep `.nojekyll` at the root. Use one publishing method; the included custom workflow is intended for the GitHub Actions source setting. [GitHub's publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) cover both options.

GitHub Pages requires no Node server. Each standalone survey uses `index.html` and an in-page flow, so no server-side route fallback or cross-project dependency is required. GitHub Pages sites are public; publish only survey code and content.

## Content and data model

The original supplied source was `AI_for_Surgeons_Pre_Course_Survey.docx`; no PDF or sketch was supplied. The existing eight pre-course questions, choices, examples, and anchors are preserved, including the existing **past 30 days** timeframe for current-use Q6 (formerly Q5). The circular profiles follow the original prompt's five-spoke description. New wording and choices are proposals for director review, documented in [SURVEY_REVIEW.md](SURVEY_REVIEW.md).

- Edit `survey-data.js` for the course title/link, original questions, new demographic/output choices, domain examples, colors, `PRE_SURVEY_VERSION`, and `POST_SURVEY_VERSION`. These versions are `ai-surgeons-pre-course-3.1` and `ai-surgeons-post-course-2.0`; `SURVEY_VERSION` remains a pre-course compatibility alias. Increase the affected version when survey meaning or response coding changes. Keep shared measures consistent across both packages when releasing updates.
- `model.js` defines initial answers, validation, payload field names, and submission. Keep stable keys when editing display wording. Changing keys or scales requires coordinated changes to validation, exports, and meaningful tests.
- `app.js` implements separate guided flows according to the HTML entry point; `sections.js` contains new section controls/instructions; `charts.js` renders radial profiles; `styles.css` includes mobile and print layouts. Keep asset imports relative.
- Pre-course Questions 1–4 and 6–7 are required. New Question 5, practice AI wish, is optional and uses a five-row multiline field on Your Starting Point. Current-use Q6 retains integer 1–10 ratings or explicit `"N/A"`; future-interest Q7 retains integer 1–10 ratings. Unconfirmed slider positions remain unanswered. Q8–Q9, all demographics, participant email, course follow-up permission, and collaboration remain optional.
- Post-course repeats pre-course confidence and future-interest wording/scales exactly. Output type(s), status, and work mode are required with explicit no-output/not-applicable options. Activity description, next steps, support needs, feedback, email, follow-up permission, and collaboration are optional. Selecting an Other output requires its description. Immediate post-course does not repeat past-30-days use or infer a change in it.
- Profiles describe independent self-reported measures. The app does not calculate competence, causal effects, improvement from use versus interest, or overall AI aptitude.

See [DATA_DICTIONARY.md](DATA_DICTIONARY.md) for exact fields, types, option keys, missingness, and the five stable domain keys. Pre-course sends `survey_type: "pre_course"`, `timepoint: "pre_course"`; post-course sends `survey_type: "post_course"`, `timepoint: "immediate_post_course"`. Chart coordinates and images are not submitted. A deliberate retry reuses the submission ID; this helps identify duplicates but does not guarantee server-side deduplication.

The optional **participant email** replaces the earlier participant-code system. Ask participants to enter the same address in both surveys. Matching trims surrounding whitespace and lowercases the address while preserving plus tags and dots. Link only unique valid email pairs; keep missing, duplicate, or ambiguous records unpaired rather than guessing. The email identifies responses and must stay private. Use random analysis IDs and a separate restricted linkage file for analysis. Earlier code-based exports cannot automatically pair with this scheme. See [EVALUATION_PLAN.md](EVALUATION_PLAN.md).

## Privacy, responses, and launch check

Answers stay in memory in the active tab and are sent only after Submit. Back navigation preserves them; refreshing or closing the tab clears them. Pre- and post-course answers are independent. Available profiles remain after successful submission and can be printed or saved as PDF using the participant's browser. There is no persistent browser storage, response/email URL, console logging of responses, analytics, or public dashboard.

Do not enter patient-identifying or confidential information. Participant email is an identifier used for private pre/post linkage. Optional course-email permission is unchecked by default and separate from collaboration contact permission. With collaboration permission, directors may use the survey email or an optional alternative labeled **Email for collaboration (if different)**; leaving the alternative blank does not prevent permitted contact using the survey email. No email entry alone authorizes contact, and the app never copies/autofills between the two fields. Neither permission is needed to complete the survey. Formspree processes submitted answers and directors receive them; the app does **not** promise anonymity. Segregate identifiers/contact information from analysis data and keep all response exports outside this public source package and repository. No project description or contact detail is automatically published; future sharing requires clear permission covering information and audience.

For private completion tracking, directors can compare eligible pre/post receipts by normalized participant email and maintain a restricted follow-up roster with the source permission record. Contact only within the recorded permission's scope. Do not infer permission from email alone or automatically overwrite an earlier opt-in with an unchecked later submission; the team needs a documented process for reconciling permissions and withdrawals. The app does not send invitations, reminders, or follow-up emails automatically.

**Before collecting data for publication**, the course/research team must confirm participant information, consent wording/process, and institutional review requirements, including identifiable email linkage. New survey items and the evaluation plan are proposals, not an approved protocol or permission to publish. Course follow-up and collaboration contact permissions are not research consent. See [SURVEY_REVIEW.md](SURVEY_REVIEW.md) and [EVALUATION_PLAN.md](EVALUATION_PLAN.md).

Directors access responses in the configured form's **Submissions** tab in Formspree and through the form's configured notifications. CSV/JSON export availability depends on the Formspree plan. See [Formspree export instructions](https://help.formspree.io/articles/form-and-project-settings/exporting-submissions/).

**Before launch, perform an end-to-end submission of each survey from its final published URL using clearly labeled synthetic responses.** Check confirmation, type/timepoint/version, ID/timestamp, optional email/skipping and normalization, both independent contact permissions, original ratings including a pre-course N/A, demographics, private collaboration fields, all post-course outputs, spam inbox, dashboard receipt, and intended notification delivery. Check each package's selected endpoint and failure/retry flow. No live Formspree receipt or notification delivery has been tested. Local and mocked tests cannot establish those results.

## Latest pre-course additions and deployment repair

Pre-course 3.1 adds optional Question 5, “What’s one thing in your practice you wish AI could take off your plate?”, with the requested italic helper and `practice_ai_wish` payload. Existing current-use/future-interest/project/comments questions are visibly numbered 6/7/8/9; their wording, choices, scales and existing payload keys are unchanged.

The existing practice-setting question is updated in place with seven choices. Canonical `practice_setting` and `practice_setting_other` fields are provided alongside legacy `demographic_practice_setting` and `demographic_setting_other` aliases. These are duplicate representations of one question, not separate measures. Other text is blank unless Other is selected. See the data dictionary for the revised categories and historical-version handling.

The Pages workflow publishes `sections.js` with the other assets and uses one artifact name containing the run ID and attempt, shared by upload and deploy. Rerunning the single deployment job therefore creates a distinct artifact instead of selecting earlier attempts. Configure/upload/deploy use current Node 24-compatible action versions.

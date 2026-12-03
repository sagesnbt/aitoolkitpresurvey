# Publish the pre-course survey

This folder is a complete, independent GitHub Pages project. Its entry point is `index.html`; do not rename it or depend on `post.html` in another repository.

1. Extract this ZIP. Open the extracted `ai-surgeons-pre-course` folder and upload **its contents**, not the ZIP or the enclosing folder, to your existing pre-course repository. `index.html` must appear at the repository root.
2. Include all application files, `package.json`, `tests/`, and `.github/workflows/pages.yml`. The workflow runs the tests and publishes only runtime assets. On a Mac, Command+Shift+Period reveals hidden files/folders in Finder.
3. If the hidden workflow folder was omitted, use GitHub **Add file → Create new file**, name it exactly `.github/workflows/pages.yml`, and paste the complete supplied workflow. Replace an existing/default workflow with this version; it does not expect the other survey's HTML file.
4. Commit to `main`. Under **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
5. Open **Actions → Deploy to GitHub Pages**. Run the workflow manually if necessary and wait for success. The actual shareable URL is shown under **Settings → Pages**. Open and refresh it on a phone before sharing it with participants.

The nine required runtime files are `index.html`, `styles.css`, `app.js`, `sections.js`, `config.js`, `survey-data.js`, `model.js`, `charts.js`, and `favicon.svg`. The workflow copies all of them and generates `.nojekyll`. Keep the tests and package file in the repository so its checks can run.

## Configuration and final check

- `FORMSPREE_ENDPOINT` in this project's `config.js` is the active public form endpoint. The post alias follows that value. Both delivered projects retain the existing form by default; type/timepoint/version distinguish the submissions. To use a second form, change this value in the post-course project and activate/configure that form.
- `REQUIRE_PARTICIPANT_EMAIL = false` implements the requested optional-email policy. Entered email must be valid; requesting course follow-up needs an address or unchecking that request. Missing email responses remain unpaired.
- `OTHER_SURVEY_URL = ""` hides navigation to the other survey. Once both sites exist, this can be set to the other site's full HTTPS URL. Do not put participant information in it. No new post-course repository name or URL has been assumed.
- Before launch, submit a clearly labeled synthetic response from each final public URL. Verify all values, optional email, separate permissions, survey type/timepoint/version, Formspree dashboard receipt and intended notifications. These live receipts are unverified.
- Before collection for publication, review [SURVEY_REVIEW.md](SURVEY_REVIEW.md) and confirm participant information, consent wording/process and institutional review requirements. Keep email/contact/response exports private and outside the repository. Use [DATA_DICTIONARY.md](DATA_DICTIONARY.md) and [EVALUATION_PLAN.md](EVALUATION_PLAN.md) for careful linking and analysis.

You can alternatively use GitHub Pages **Deploy from a branch → main → /(root)** with `.nojekyll` present, after disabling an older competing deployment workflow. Use one publishing method consistently.

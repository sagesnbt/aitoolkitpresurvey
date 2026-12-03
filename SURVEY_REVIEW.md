# Proposed additions for course-director review

The new questions and instructions below are implemented draft wording for review, not validated measures or approved research materials. The original eight pre-course questions retain their existing wording, answer choices, domain examples, and scales. Demographic, email-linkage, course-follow-up, collaboration, and post-course wording should be confirmed by the course directors before use. Content choices are centrally defined in `survey-data.js`; email/collaboration instructions and conditional controls are in `sections.js`.

Before collecting data intended for publication, the course/research team must confirm participant information, consent wording/process, and institutional review requirements, including identifiable email linkage. The application does not add a research consent checkbox or claim institutional approval. Course follow-up and collaboration contact permissions are not research or publication consent. See [EVALUATION_PLAN.md](EVALUATION_PLAN.md).

## Optional demographics — pre-course only, all new

The section introduction reads: “These details help describe who the course reaches. Every item is optional. You can leave all of them blank, or choose Prefer not to answer. Please leave out employer names and exact locations.” Each select defaults to **Skip this question**. Conditional descriptions are also optional.

| Proposed question | Proposed choices |
| --- | --- |
| What is your age range? | Under 30; 30–39; 40–49; 50–59; 60–69; 70 or older; Prefer not to answer |
| How do you describe your gender? | Woman; Man; Nonbinary; Prefer to self-describe; Prefer not to answer. Self-description appears only for Prefer to self-describe |
| What is your current professional role or training stage? | Resident; Fellow; Attending surgeon; Medical student; Retired surgeon; Other; Prefer not to answer. Optional Please specify for Other |
| How many years have you been in independent surgical practice? | Still in training; Fewer than 5 years; 5–9 years; 10–19 years; 20–29 years; 30 or more years; Not applicable; Prefer not to answer |
| What is your surgical specialty or subspecialty? | General surgery; Minimally invasive or bariatric surgery; Colorectal surgery; Surgical oncology; Breast or endocrine surgery; Cardiothoracic surgery; Vascular surgery; Pediatric surgery; Transplant surgery; Trauma or acute care surgery; Urology; Orthopaedic surgery; Neurosurgery; Plastic surgery; Otolaryngology; Other; Not yet specialized; Prefer not to answer. Optional Please specify for Other |
| Which option best describes your current practice setting? | Academic / university-based; Community-based; Private practice; Mixed practice settings; Other — please specify; Not currently in clinical practice; Prefer not to answer. Optional Other practice setting field |

Review the age/practice-year bands, inclusiveness and relevance of specialty/role choices, and whether the proposed single-select specialty is appropriate for this cohort. The app asks for no employer, exact location, or date of birth. Small combinations of these categories can still be identifying; keep reporting safeguards in place.

## Optional participant email and course follow-up — revised in both surveys

Section heading: **Link your responses by email**. Field label: **Email address · Optional**. The user explicitly selected optional email; `REQUIRE_PARTICIPANT_EMAIL = false` is the final setting in both projects. The email approach replaces the earlier code-generation/entry system; new payloads have no participant-code field.

Pre-course instructions:

> Enter an email address you can use again in the post-course survey so the course directors can link your responses.

The optionality sentence is: “You can leave it blank and still complete the survey; responses without an email will remain unpaired.”

Post-course instructions:

> Enter the same email address you used in the pre-course survey so the course directors can link your responses.

Post-course repeats the optionality sentence above. Both forms display this privacy explanation:

> Your email identifies your responses. It will be sent privately with your answers to the course directors through Formspree and is not published by this app. Entering it does not give permission to contact you.

Each has a separate initially unchecked checkbox:

- Pre-course: **Please email me the post-course survey and course follow-up.**
- Post-course: **Please email me future follow-up about this course.**

The accompanying scope reads:

> This is a separate, optional request for course-related email. If you select it, enter an email address above. It does not give permission for project collaboration, research participation, public sharing, or publication.

An entered email is validated; blank is allowed unless course follow-up is checked. Checking follow-up changes the field label to **Required for follow-up**; participants can uncheck it and clear the email to skip. There is no persistent storage or email in the URL. The app collects the permission but does not send invitations, reminders, or follow-up automatically.

Matching trims surrounding whitespace and lowercases the address only; plus tags and dots are preserved. Unique eligible pre/post emails can be linked privately; missing or ambiguous emails remain unpaired. The team should review the matching/disclosure safeguards and separate linkage file in the evaluation plan, including unusual case-sensitive mailbox collisions. Historical code-based responses cannot automatically pair with new email-based submissions.

Email entry is not permission for course contact. Do not infer permission from a matching email, combine course follow-up and collaboration permissions, or automatically overwrite an earlier opt-in from a later unchecked box. Directors need a documented process for reconciling permissions and withdrawals.

## Optional collaboration — new in both surveys

Introduction: “Share your interest in working with others on surgical AI projects. You can skip this entire section.”

Question: **Are you interested in collaborating on surgical AI projects?** Choices: **Yes; Maybe; No**, initially unselected, with a Clear selection control.

For Yes or Maybe, the form explains: “All fields below are optional. Details are sent to the course directors through Formspree and are not published by this app. You can express interest without providing contact details. If you grant collaboration contact permission, the directors may use your survey email; provide a different address below only if you prefer.” It offers:

- **Name · Optional**
- **Email for collaboration (if different) · Optional** — validate only if entered; clearing it permits continuation. The review screen calls it **Alternative email for collaboration · private contact field**.
- **What project idea or problem would you like to address? · Optional**
- **What expertise, skills, or resources could you contribute? · Optional**
- **What expertise, skills, or resources would you like from collaborators? · Optional**

A separate checkbox is initially unchecked:

> I give the course directors permission to contact me about potential collaboration using my survey email or the collaboration contact details I provide.

Its accompanying scope reads:

> This permission is only for direct contact. It does not authorize sharing your project descriptions, contact details, or other information with a forum, other participants, or the public. Any future sharing will need a separate, clear permission covering the information and its audience.

Optional details entered while Yes/Maybe is active are sent privately on Submit even if contact permission is unchecked; unchecked permission gives no authorization for that collaboration contact. With this separate permission, directors may use the survey email or a provided alternative; a blank alternative does not prevent permitted contact using the survey email. The app does not autofill/copy between the two email fields and never uses the alternative for pre/post matching. No/blank interest omits all conditional collaboration details from the payload. Review this distinction and the intended director contact process. No forum, public listing, automatic project sharing, or sharing permission is implemented.

## Immediate post-course — separate new survey

Entry point: the post-course package's own `index.html` in a separate repository/site. The shared source additionally retains `post.html` for development. Welcome subtitle: **Post-Course Survey**. Introduction: “Share your experience, the work you undertook, and what you would like to explore next.”

The welcome explains: “Confidence and learning interests are self-reported. This immediate survey does not measure clinical benefit, validated competence, or changes in past-30-days AI use.” Post-course has its own answers and submission, and does not import pre-course answers or infer historical use from an immediate reflection.

### Repeated measures — exact pre-course wording and scales

These are identified as repeated measures, distinct from the newly drafted output questions:

1. **How confident are you in your ability to use AI tools effectively for professional tasks?** Five choices in the same order: Not at all confident; Slightly confident; Moderately confident; Very confident; Extremely confident. Numeric coding remains 1–5. A response is required and is not preselected.
2. **How interested are you in learning to use or build AI tools in each of the following areas?** Five independent integer 1–10 ratings, with the same order, examples, and anchors as pre-course Q7 (formerly Q6): **1 = Not at all interested; 10 = Extremely interested**. The existing five domains are Surgical and intraoperative work; Clinical work outside the OR; Research; Education and communication; Entrepreneurship and new ventures. Existing-tool use and creating new tools are both included. All five require a deliberate choice/confirmation; no N/A is added.

No post-course past-30-days current-use measure is added. The post-course profile shows reported future learning interests only and is not a skills or improvement assessment.

### New course activity and output questions — proposed wording

The section explains: “Tell us about your hands-on work and what you would like to do next. These are your descriptions of immediate course outputs; they are not an assessment of competence or clinical benefit.”

| Proposed question | Choices/control and requirement |
| --- | --- |
| What hands-on activity or project did you undertake during the course? | Optional text. Hint: “Briefly describe what you tried or worked on. If you did not undertake an activity, you may say so or leave this blank.” |
| What tangible outputs did you create during the course? | Required multiselect: Prototype; Automation; Analysis; Educational resource; Project plan; Other; No output yet (select this option only). Hint: “Select all that apply. Select No output yet on its own if you have not created an output.” |
| Other output — please describe | Text required only when Other output is selected |
| What is the current status of your course output or project? | Required single choice: Planned; Started; Working prototype; Usable output; No output yet; Not applicable |
| Was your hands-on work individual or collaborative? | Required single choice: Individual; Collaborative; Both individual and collaborative; Not applicable — I did not undertake hands-on work |
| What are your intended next steps after the course? | Optional text |
| What support, skills, or resources would help you take those next steps? | Optional text |
| What feedback would you like to share about the course? | Optional text |

The optional email/course-follow-up and collaboration section follow these questions. Review all new output choices and their definitions, especially whether “Usable output” needs a course-specific description and how an overall project status should be interpreted for multiple outputs. “Usable” must not imply clinical validation, deployment approval, or patient benefit. The draft deliberately allows reporting no output or no hands-on activity without blocking completion.

## Privacy and review boundaries

Both welcome screens explain that Formspree sends responses to the course directors only when Submit is selected; they retain the instruction not to enter patient-identifying or confidential information. Email identifies responses, stays private, and is not published by the app. Responses are not promised to be anonymous. Answers remain in memory in the active tab and clear on closing/refreshing. No contact permission authorizes a public forum or publication.

Before publishing either standalone site, directors should review the wording/choices, optional email, distinct contact-permission scopes, and handling of identifiable linkage, demographics, and free text. Before collection for publication, complete the participant-information/consent/institutional-review decisions above. Technical tests and mocked submissions do not constitute content validation, research approval, or verification of live Formspree receipt. Neither standalone package has been deployed or live-submitted by this update.

## Requested pre-course 3.1 changes

Question 5 is inserted after the existing primary-learning-goal question on Your Starting Point. It is optional, with a five-row multiline textbox and submission key `practice_ai_wish`.

**What’s one thing in your practice you wish AI could take off your plate?**

*Think of something that makes you say, “There has to be a better way to do this.”*

Current use, future interests, project/workflow and additional comments become visible Questions 6, 7, 8 and 9. Only their visible numbers change; original prompts, scales, choices and response keys are retained.

The existing practice-setting question is replaced in place with the choices listed above. Its Other description remains optional. Review shows Not provided when the question or an active Other description is blank. The new canonical payload keys and legacy aliases refer to this one question; no duplicate practice-setting item is created.

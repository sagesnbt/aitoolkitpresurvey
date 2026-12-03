# Survey data dictionary

This describes the JSON payloads built by `model.js` using the choices in `survey-data.js`. It describes the application contract, not a guarantee that every record received by a public form is valid. Check exported values and types before analysis. Formspree CSV exports may represent arrays or booleans as text; retain the source export and document any parsing.

## Versions and conventions

| Entry point | `survey_version` | `survey_type` | `timepoint` |
| --- | --- | --- | --- |
| Pre-course package `index.html` | `ai-surgeons-pre-course-3.1` | `pre_course` | `pre_course` |
| Post-course package `index.html` | `ai-surgeons-post-course-2.0` | `post_course` | `immediate_post_course` |

The eight original pre-course items retain their existing wording and meaning. Pre-course 3.0/post-course 2.0 replace the earlier participant-code scheme with optional participant email and a separate course follow-up permission. Demographics remain pre-course only; collaboration remains optional in both. Earlier code-based exports cannot automatically pair with this scheme. Record historical versions separately rather than repurposing collaboration emails or guessing matches. The editable shared source also retains `post.html` for development; each standalone delivery opens at its own root `index.html`.

- Numeric scales remain JSON numbers. Categorical keys and optional free text are strings. Checkboxes produce arrays; permission is a boolean.
- Optional blank text or single-select answers are `""`, not `null`. Submitted required ratings are never `null`; in-memory unanswered slider state is `null` and cannot pass submission validation.
- A field omitted because it belongs only to the other survey type is structurally absent, not a participant's refusal. Conditional collaboration details are absent unless Yes/Maybe is selected.
- `prefer_not_to_answer`, `not_applicable`, `no_output_yet`, and current-use Q6 literal `"N/A"` are substantive explicit categories, not blank or zero.
- Text values are trimmed. Inactive Other/self-description values are sent as `""`, so hidden stale text is not exported. No chart coordinates or images are submitted.

## Fields shared by both surveys

| Field | JSON type / values | Required and interpretation |
| --- | --- | --- |
| `survey_version` | String; values above | Always; instrument/content version |
| `survey_type` | String; `pre_course` or `post_course` | Always; identifies instrument |
| `timepoint` | String; `pre_course` or `immediate_post_course` | Always; intended collection timepoint, not proof of attendance |
| `submission_id` | String | App-generated on first submit attempt; reused on deliberate retry. A transport identifier, not a participant key or guarantee of deduplication |
| `submitted_at` | ISO 8601 timestamp string | Client time at first submit attempt; reused on retry. Not independently verified server time |
| `participant_email` | String; `""` or validated email trimmed and lowercased | Optional direct identifier for private linkage; preserves plus tags/dots. Blank remains unpaired. It is not contact permission |
| `course_followup_contact_permission` | Boolean | Always; `true` only for an explicitly checked course-email permission and valid participant email. Independent of collaboration contact permission |
| `confidence` | Integer 1–5 | Required; self-reported professional AI confidence |
| `confidence_label` | String; labeled anchor below | Required readable companion to `confidence` |
| `future_interest_<domain>` | Five integer fields, each 1–10 | Required; self-reported future learning interests, repeated exactly at both timepoints |
| `collaboration_interest` | String; `yes`, `maybe`, `no`, or `""` | Optional; collaboration interest, not publication consent |
| `collaboration_contact_permission` | Boolean | Always; unchecked initially. Forced `false` when interest is No/blank. Only `true` authorizes the stated director contact purpose |

Confidence is coded `1 = Not at all confident`, `2 = Slightly confident`, `3 = Moderately confident`, `4 = Very confident`, `5 = Extremely confident`. The companion `confidence_label` contains the words only, without the number. The exact question is “How confident are you in your ability to use AI tools effectively for professional tasks?”

Future interest asks “How interested are you in learning to use or build AI tools in each of the following areas?” The anchors are `1 = Not at all interested` and `10 = Extremely interested`. It covers improving existing-tool use and creating tools. No future-interest N/A or zero is available.

### Stable domain fields

Each key below expands into `future_interest_<key>` in both surveys and `current_use_<key>` in pre-course only.

| Domain key | Domain and preserved examples |
| --- | --- |
| `surgical_intraoperative` | Surgical and intraoperative work — surgical planning, surgical video analysis, intraoperative decision support |
| `clinical_outside_or` | Clinical work outside the OR — documentation, billing and coding; reviewing your own outcomes or performance; institutional quality improvement |
| `research` | Research — literature review, data management and analysis, scientific writing |
| `education_communication` | Education and communication — teaching materials, presentations, patient education, email, professional communications, social media |
| `entrepreneurship` | Entrepreneurship and new ventures — developing apps, businesses, AI agents, or websites |

## Original pre-course fields

These fields are omitted from post-course payloads.

| Field | JSON type / values | Requirement and interpretation |
| --- | --- | --- |
| `ai_experience_key` | String; `everyday_use`, `professional_use`, `building_with_guidance`, `independent_building`, `not_yet_used` | Required single choice; the last is outside the four-level scale |
| `ai_experience` | String | Readable experience label plus its description, when present |
| `selected_tools` | Array of readable tool-label strings | Required, one to five selections. “I have not used AI tools in the past 30 days. (Select this option only.)” is exclusive. These are labels, not internal tool keys |
| `other_tool` | String | Required description only when Other selected; otherwise `""` |
| `primary_learning_goal_key` | String; `optimize_existing` or `explore_build` | Required binary higher-priority goal |
| `primary_learning_goal` | String | Readable goal label plus its description |
| `current_use_<domain>` | Five fields; integer 1–10 or literal string `"N/A"` | Required numeric response or N/A for each domain; refers to past 30 days. `1 = Never`, `10 = For nearly every relevant task` |
| `project_description` | String | Optional project/workflow response, visible Q8 (originally Q7); `""` if skipped |
| `additional_comments` | String | Optional additional response, visible Q9 (originally Q8); `""` if skipped |

Tool labels are ChatGPT; Claude; Google Gemini; Microsoft Copilot; GitHub Copilot; Cursor; OpenEvidence; Doximity’s AI tools; Institution-specific AI tools, including those integrated into your electronic medical record (EMR); Other — please specify; and the exclusive no-recent-use label above. A nonselected tool is not evidence of never having used it.

## Optional pre-course demographics

All fields are optional strings with `""` for a skipped question. The entire demographic section is omitted from post-course. Stored keys below are exact; readable labels/choices are in `survey-data.js` and [SURVEY_REVIEW.md](SURVEY_REVIEW.md).

| Field | Permitted nonblank keys |
| --- | --- |
| `demographic_age_range` | `under_30`, `30_39`, `40_49`, `50_59`, `60_69`, `70_plus`, `prefer_not_to_answer` |
| `demographic_gender` | `woman`, `man`, `nonbinary`, `self_describe`, `prefer_not_to_answer` |
| `demographic_professional_role` | `resident`, `fellow`, `attending_surgeon`, `medical_student`, `retired_surgeon`, `other`, `prefer_not_to_answer` |
| `demographic_practice_years` | `still_in_training`, `under_5`, `5_9`, `10_19`, `20_29`, `30_plus`, `not_applicable`, `prefer_not_to_answer` |
| `demographic_surgical_specialty` | `general_surgery`, `minimally_invasive_bariatric`, `colorectal`, `surgical_oncology`, `breast_endocrine`, `cardiothoracic`, `vascular`, `pediatric`, `transplant`, `trauma_acute_care`, `urology`, `orthopaedic`, `neurosurgery`, `plastic`, `otolaryngology`, `other`, `not_yet_specialized`, `prefer_not_to_answer` |
| `demographic_practice_setting` | Compatibility alias of `practice_setting`; current keys: `academic`, `community`, `private_practice`, `mixed`, `other`, `not_in_clinical_practice`, `prefer_not_to_answer` |
| `demographic_gender_description` | Optional free text when gender is `self_describe`; `""` otherwise |
| `demographic_role_other` | Optional free text when professional role is `other`; `""` otherwise |
| `demographic_specialty_other` | Optional free text when specialty is `other`; `""` otherwise |
| `demographic_setting_other` | Compatibility alias of `practice_setting_other`; optional free text only for Other, `""` otherwise |

No date of birth, employer name, or exact location is requested. Combinations of demographic categories may still identify someone in a small cohort.

## Immediate post-course fields

These fields are omitted from pre-course payloads. They are new proposed items, not repeated baseline measures.

| Field | JSON type / values | Requirement and interpretation |
| --- | --- | --- |
| `hands_on_activity` | String | Optional description of activity/project undertaken during the course |
| `tangible_outputs` | Array of stable keys: `prototype`, `automation`, `analysis`, `educational_resource`, `project_plan`, `other`, `no_output_yet` | Required at least one; `no_output_yet` is exclusive. Multiple other output types may be selected |
| `tangible_output_labels` | Array of readable labels in selection order | Readable companion to `tangible_outputs`; do not count it as another measure |
| `tangible_output_other` | String | Required when `other` selected; otherwise `""` |
| `output_status` | String; `planned`, `started`, `working_prototype`, `usable_output`, `no_output_yet`, `not_applicable` | Required single choice describing output/project status |
| `output_status_label` | String | Readable companion label |
| `work_mode` | String; `individual`, `collaborative`, `both`, `not_applicable` | Required single choice; Not applicable means no hands-on work undertaken |
| `work_mode_label` | String | Readable companion label |
| `intended_next_steps` | String | Optional intended next steps after the course |
| `remaining_support_needs` | String | Optional support, skills, or resources sought |
| `course_feedback` | String | Optional course feedback |

Outputs, status, and work mode are self-reported. They are not independent assessments of technical quality, clinical readiness, learning, or clinical benefit. Flag inconsistent combinations for documented review rather than silently recoding them.

## Conditional private collaboration fields — both surveys

Only when `collaboration_interest` is `yes` or `maybe` are the following optional trimmed strings included. They are omitted entirely for No or skipped interest, including any previously entered hidden values.

| Field | Meaning |
| --- | --- |
| `collaboration_contact_name` | Optional name; direct identifier, not a matching key |
| `collaboration_contact_email` | Optional alternative email for collaboration, if different from the survey email; validated only when entered. Direct identifier, never a matching key. Blank does not prevent permitted contact using `participant_email` |
| `collaboration_project_idea` | Optional project idea/problem; may contain identifying details |
| `collaboration_contribute` | Optional expertise, skills, or resources offered |
| `collaboration_seeking` | Optional expertise, skills, or resources sought |

Entered optional details are submitted privately even if contact permission remains unchecked; unchecked means no permission for the stated collaboration contact. With `collaboration_contact_permission: true`, directors may use `participant_email` or the optional alternative `collaboration_contact_email`; a blank alternative does not mean contact is prohibited when a survey email and permission are present. The app never copies/autofills one email into the other, and an alternative email is not used for pre/post matching. Permission is never inferred from either address. Collaboration permission does not authorize public sharing, a project forum, research participation, publication, or sharing details with other participants. Keep all collaboration detail fields separate from the analysis extract and restrict access. Any future matching forum needs additional explicit permission covering the information and audience.

## Participant email, permissions, and evaluation

`REQUIRE_PARTICIPANT_EMAIL = false` is the final requested setting in both projects. A participant can leave the address blank and complete the survey without follow-up permission. If entered, it must pass the email validator. Checking course follow-up requires a valid participant email; to skip, clear the address and leave that checkbox unchecked. A future reviewed change to the flag could require email, but that is not this delivery's setting.

The application normalizes `participant_email` by trimming surrounding whitespace and lowercasing the whole address; it does **not** remove plus tags or dots, rewrite providers/domains, or guess aliases. For example, `Person+AI@example.org` becomes `person+ai@example.org`, while `person@example.org` remains a different matching value. This is the app's convention, not proof of mailbox ownership or universal equivalence: SMTP permits case-sensitive local parts. Suspected case-related collisions need private review and remain ambiguous until resolved. [RFC 5321, section 2.4](https://www.rfc-editor.org/rfc/rfc5321#section-2.4).

Use only unique valid normalized-email pairs with one eligible response at each timepoint. Blank/invalid email, multiple distinct responses for an email at either timepoint, shared addresses, and suspected collisions remain unpaired pending documented review. Do not guess matches using names, demographics, text similarity, collaboration email, or provider-specific alias rules. Do not automatically link historical code-based exports to these email-based responses.

Email identifies responses and is not stored persistently in the browser or placed in URLs. Keep it in a restricted linkage/contact file and replace it with a random analysis ID in the analysis dataset. Do not publish emails, linkage files, contact fields, or identifiable free text. See [EVALUATION_PLAN.md](EVALUATION_PLAN.md) for duplicate handling and careful summaries.

The pre-course checkbox requests the post-course survey and course follow-up; the post-course checkbox requests future follow-up about this course. Entered email without a checked box does not authorize these emails. Keep permission evidence with its source submission/timepoint. Do not automatically treat a later unchecked box as an opt-out that overwrites a prior opt-in, or treat a prior opt-in as permission for unrelated purposes; use a documented team process for reconciliation and withdrawals. Neither this permission nor collaboration contact permission is research consent or permission for public sharing. The app collects these choices but sends no invitations, reminders, or follow-up emails automatically.

## Pre-course 3.1 additions and visible numbering

| Field | Type / values | Interpretation |
| --- | --- | --- |
| `practice_ai_wish` | Optional trimmed string; internal newlines preserved; `""` if skipped | New visible Q5 on Your Starting Point: “What’s one thing in your practice you wish AI could take off your plate?” No numeric rating or score |
| `practice_setting` | Optional string: `academic`, `community`, `private_practice`, `mixed`, `other`, `not_in_clinical_practice`, `prefer_not_to_answer`; `""` if skipped | One revised single-select practice-setting question on About You & Email |
| `practice_setting_other` | Optional trimmed string for Other; `""` otherwise | Empty is allowed even when Other is selected; inactive stale text is not sent |

Practice-setting labels in order: Academic / university-based; Community-based; Private practice; Mixed practice settings; Other — please specify; Not currently in clinical practice; Prefer not to answer. The internal `demographics.practice_setting` and `demographics.setting_other` keys are retained. The canonical fields mirror the legacy `demographic_practice_setting` / `demographic_setting_other` fields; do not count aliases as additional questions or responses. Historical `not_applicable` is a broader old category and must not be silently recoded as the new `not_in_clinical_practice` category. Use version-aware reporting. These new fields are absent from post-course payloads.

Visible pre-course numbering: 1 experience; 2 confidence; 3 tools; 4 primary goal; 5 practice AI wish; 6 current use (formerly 5); 7 future interests (formerly 6); 8 project/workflow (formerly 7); 9 additional comments (formerly 8). Existing original response keys remain unchanged. Pre-course 3.1 adds the optional narrative and revised setting categories; post-course remains 2.0 with unchanged measures.

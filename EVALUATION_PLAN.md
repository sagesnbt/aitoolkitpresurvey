# Proposed course evaluation plan

This is a descriptive evaluation plan for **Building Your AI Toolkit: A Hands-On AI Course for Surgeons**. It is a proposal for course/research-team review, not a research protocol, consent form, or determination of institutional review requirements. The app records participants' reports and does not verify competence, clinical benefit, or course effects.

## Confirm before collection for publication

Before collecting data intended for publication, the course/research team must confirm participant information, consent wording/process, and institutional review requirements, including identifiable email linkage. Decide the purpose, inclusion rules, access controls, retention, and reporting before examining results; record those decisions and instrument versions. Submitting a survey, supplying email, and agreeing to course or collaboration contact are not research consent. Do not state that approval or exemption has been obtained unless established.

Review the proposed new wording in [SURVEY_REVIEW.md](SURVEY_REVIEW.md). The application currently gives a general privacy notice. It does not invent research-consent language, publication permission, or an anonymity promise. Optional identifying collaboration information means the complete collection must be handled as potentially identifiable.

## Questions and measures

1. **Who responded before the course, and what do they want to learn?** Summarize optional age bands, gender, role/training stage, independent-practice years, specialty, and practice setting. Describe baseline experience, confidence, tools, primary learning goal, current use, and five future-interest domains separately.
2. **How do self-reported confidence and future interests differ immediately after the course?** Repeat the exact pre-course confidence item and five-domain future-interest measure. Report all-respondent summaries at each timepoint and a separate paired analysis where valid, unique participant emails permit linking.
3. **What did participants report undertaking or producing?** Describe hands-on activity, output types, status, individual/collaborative work, next steps, support needs, and optional course feedback. These are self-reported outputs, not independently assessed quality, usability, or patient outcomes.

Pre-course current use refers to the **past 30 days**. It is not repeated as an immediate post-course outcome. Never subtract current use from future interest, calculate an overall AI aptitude score, or present the radial profiles as an improvement score.

## Prepare a restricted analysis dataset

Export submissions from the configured Formspree form(s) into a private, access-controlled location outside the source repository. Keep an untouched source export with restricted access and create a documented analysis copy. Use [DATA_DICTIONARY.md](DATA_DICTIONARY.md) to check versions, survey type/timepoint, field types, keys, ranges, and explicit missing values. Exclude clearly labeled launch/test submissions from evaluation; document exclusion counts and reasons. Client timestamps describe submission attempts and do not establish attendance, completion duration, or exact course exposure.

Create a restricted linkage file mapping normalized participant email and submission IDs to a randomly assigned analysis ID. The analysis copy uses that ID, not email or a reversible email-derived identifier. Keep names, both email fields, contact permissions, and collaboration project-matching details outside the analysis copy; `collaboration_interest` may support aggregate summaries. Review/redact all free text for identifying or confidential details. A separately held linkage file supports pseudonymized analysis, not a promise of anonymity. Never publish it.

Course follow-up permission and collaboration contact permission authorize their separate stated private contact purposes only. Neither authorizes a forum listing, publication, or sharing with other participants. Future sharing needs clear permission naming the information and audience. Do not build a public matching dataset from these exports.

## Link only defensible pairs

- Use `participant_email` only, with surrounding whitespace trimmed and the whole address lowercased exactly as implemented. Preserve plus tags and dots; never rewrite aliases/providers or infer matches from names, collaboration emails, demographics, wording, or timing.
- Pair an address only with **one eligible pre-course response and one eligible immediate post-course response**, compatible versions, and correct survey type/timepoint. Email is optional; blank-email responses remain in unpaired summaries.
- Collapse identical-content retransmissions with the same submission ID once, with an audit entry. Quarantine conflicting reused IDs, multiple distinct responses at one timepoint, shared-email ambiguity, or suspected normalization collisions. Do not automatically choose the first/latest response or count duplicates as separate participants.
- Lowercasing is an application convention; some mailbox local parts can be case-sensitive. Suspected case collisions require private review. Unresolved ambiguity stays unpaired. Do not strip plus tags/dots to force a pair. See the technical note in [DATA_DICTIONARY.md](DATA_DICTIONARY.md).
- Missing, invalid, unmatched, or ambiguous emails stay unpaired; retain otherwise eligible records for timepoint summaries and report exclusions from pairing. Historical code-based exports cannot be automatically linked to the new scheme.

Report submissions, eligible responses by timepoint, emails supplied, unique matched pairs, unpaired responses, duplicate/ambiguous records, and exclusions. State each measure's paired denominator. Email is not verified ownership and matching does not establish attendance or course exposure.

## Private completion tracking and follow-up

The team can keep a restricted roster of normalized participant emails, pre/post receipt status, and the source submission/timepoint for each contact permission. This can identify unique pre-only addresses for permitted post-survey invitations, without exposing an individual-level dashboard. Use verified Formspree receipts, not local or mocked submissions. The app does not send invitations/reminders automatically.

Supplying email alone gives no contact permission. Contact only within the relevant explicit permission's scope; collaboration permission is independent and permits using the survey email or a provided alternative collaboration email. A blank alternative does not cancel that permission, and the alternative must never be used as a pre/post matching key. Retain source records and adopt a documented process for withdrawals or conflicting choices. Do not automatically overwrite an earlier opt-in with a later blank/false checkbox or infer permission for an unrelated purpose. Remove identifiers from the analysis copy; the contact roster remains private.

## Descriptive analysis

Report counts and denominators for every result. For categorical demographics, tools, goals, output types, status, and work mode, use counts and percentages with the relevant respondent denominator. For multiselect tools and output types, explain that percentages can sum above 100%. Do not treat an unselected tool as proof the participant has never used it: Q3 asks for up to five recently frequent tools.

Treat the confidence item and 1–10 interest/use ratings as ordered self-reports. Show category distributions and median/interquartile range where helpful, retaining the exact scale anchors. Report current-use Q6 `N/A` separately and exclude it from numeric summaries; it is not zero. Analyze five domains individually rather than averaging them into a new score.

For valid paired confidence and each interest domain, show pre/post distributions and paired transitions or counts whose responses were higher, unchanged, or lower. Describe these as changes in reported confidence or interest. If numerical paired differences are shown, identify them as descriptive score differences on the original scale, with no assumption of equal clinical meaning between adjacent values. Do not call reduced interest a worse outcome; it may reflect changed priorities.

Keep the main analysis descriptive, particularly for a small or voluntary cohort. Any later inferential tests, interval estimates, covariate models, or multiple-comparison approach should be prespecified with suitable methodological support; do not add significance testing after selecting favorable domains. An uncontrolled pre/post comparison cannot establish a causal course effect.

For outputs, report the proportions with no output yet, each reported output type, and each output status. Keep `No output yet` and `Not applicable` distinct from missing. Output status is a participant's description; a reported usable output is not evidence of clinical readiness, deployment, validation, or safety. Use work mode to describe how work was undertaken, without treating collaboration as a measure of effectiveness.

Optionally code activity, support, next-step, and feedback text using a documented set of themes. Use more than one reviewer when feasible, record how disagreements were resolved, and describe themes with denominators. Redact identifying details; do not publish verbatim text without the applicable permission and review.

## Missingness and small groups

Distinguish optional blank responses, explicit `Prefer not to answer`, structural fields absent from a survey type, current-use Q6 `N/A`, and invalid records. Do not impute skipped demographics or silently convert missing to a negative answer. Required browser controls reduce missingness among completed app submissions but do not make all incoming Formspree records valid. Report item-level missingness and the number of complete pairs for each comparison.

Participation and providing email are voluntary. Respondents, paired respondents, and nonrespondents may differ. If counts and disclosure risk allow, describe baseline differences between paired and pre-only respondents. Without a reliable eligible-attendee denominator, report counts rather than claiming a course response rate. Report loss to follow-up and its possible effect on paired findings.

Set a small-cell disclosure rule before reporting; a possible starting rule is to suppress cells below five and use complementary suppression where totals would reveal them. This is a proposed reporting rule, not a guarantee against identification. Combine categories only when substantively appropriate and agreed in advance; otherwise omit the subgroup analysis. Avoid detailed cross-tabulations of age, gender, specialty, and role that could single out people in a small course. Do not publish identifiable project descriptions or individual radial profiles.

## Interpretation and reporting

State the setting, dates, recruitment, voluntary participation, wording/versions, timepoints, missingness, pairing rules, and exclusions. Report the observed cohort, not all surgeons. Discuss self-selection, nonresponse, unmatched records, email errors/shared addresses/alias differences or normalization collisions, response-shift and recall/social-desirability effects, no comparison group, immediate follow-up, and unverified outputs.

Use language such as “Among matched respondents, self-reported confidence was higher immediately after the course.” Do not claim validated competence, sustained behavior change, clinical benefit, or a causal effect. Retain the distinction between interest, confidence, past-30-days use, and course outputs throughout tables, figures, and the manuscript. No analysis or publication is performed automatically by this application.

## Optional practice priorities and updated practice setting

The new pre-course `practice_ai_wish` narrative may be summarized as descriptive themes after private review/redaction of potentially identifying or confidential text. Report its optional missingness; do not treat blank answers as absence of a practice need or derive an aptitude score. The existing setting item is revised, not duplicated. Use `practice_setting` once in analysis; `demographic_practice_setting` is a compatibility alias. Similarly, `practice_setting_other` and its legacy alias are one conditional narrative. Compare historical setting categories only with explicit version-aware mapping; the new non-clinical-practice category is not automatically equivalent to historical Not applicable.

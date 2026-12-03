import { FORMSPREE_ENDPOINT, POST_FORMSPREE_ENDPOINT, REQUIRE_PARTICIPANT_EMAIL, OTHER_SURVEY_URL } from './config.js';
import { COURSE_TITLE, experienceOptions, confidenceOptions, toolOptions, goalOptions, domains, questions, projectInstruction, commentsInstruction, profileExplanation, demographicFields } from './survey-data.js';
import { createAnswers, toggleTool, toggleOutput, isRating, validateStep, validateAll, buildPayload, submitSurvey } from './model.js';
import { profileSvg } from './charts.js';
import { demographicsMarkup, collaborationMarkup, collaborationDetailsMarkup, outputsMarkup, outputControlsMarkup, demographicSummary, collaborationSummary, outputSummary, emailSummary, practiceWishMarkup } from './sections.js';

const app = document.querySelector('#app');
const surveyType = document.body.dataset.surveyType === 'post' ? 'post' : 'pre';
const isPost = surveyType === 'post';
const surveyName = isPost ? 'Post-Course Survey' : 'Pre-Course Survey';
const endpoint = isPost ? POST_FORMSPREE_ENDPOINT : FORMSPREE_ENDPOINT;
const answers = createAnswers(surveyType);
let step = 0, errors = {}, sending = false, sent = false, submissionError = '', metadata = null, editing = false;
const steps = isPost
  ? ['Welcome', 'Confidence', 'Future interests', 'Hands-on work', 'Email & collaboration', 'Review & submit']
  : ['Welcome', 'Your starting point', 'Current AI use', 'Future interests', 'Projects & comments', 'About you & email', 'Collaboration', 'Review & submit'];
const reviewIndex = steps.length - 1;
document.title = `${surveyName} · Building Your AI Toolkit`;
document.querySelector('.site-footer span:last-child').textContent = surveyName;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const checked = condition => condition ? ' checked' : '';
const announce = message => { document.querySelector('#announcer').textContent = message; };
const errorFor = key => `<p class="field-error" id="${key}-error"${errors[key] ? '' : ' hidden'}>${errors[key] || ''}</p>`;
const description = (key, hint = '') => `aria-describedby="${hint ? hint + ' ' : ''}${key}-error"${errors[key] ? ' aria-invalid="true"' : ''}`;

function welcome() {
  let otherUrl = '';
  try { const configured = new URL(OTHER_SURVEY_URL); if (configured.protocol === 'https:') otherUrl=configured.href; } catch {}
  return `<main id="main" class="welcome" tabindex="-1">
    <div class="welcome-copy"><p class="eyebrow">${isPost ? 'Reflect on your hands-on course' : 'A starting point for your course'}</p><h1>${COURSE_TITLE}</h1>
      <p class="subtitle">${surveyName}</p><p class="welcome-intro">${isPost ? 'Share your experience, the work you undertook, and what you would like to explore next.' : 'Help us tailor the course to your experience and goals. No prior coding experience is required.'}</p>
      <button class="button primary" data-action="start">Begin ${isPost ? 'post-course' : 'pre-course'} survey</button><p class="small-note">${isPost ? 'Confidence, interests, and immediate course outputs' : '9 questions, plus optional participant details'}</p>
      ${otherUrl ? `<p class="other-survey-link"><a href="${esc(otherUrl)}">${isPost ? 'Looking for the pre-course survey?' : 'Finished the course? Open the post-course survey.'}</a></p>` : ''}
    </div>
    <aside class="welcome-art" aria-label="The five survey domains"><p class="eyebrow">Your work. Your possibilities.</p>${profileSvg(null, 'welcome', true)}
      <p class="art-caption">Five domains.<br><em>${isPost ? 'Keep building on your ideas.' : 'One toolkit shaped around you.'}</em></p>
    </aside>
    <div class="welcome-bottom"><div><h2>${isPost ? 'Your reflections and next steps' : 'Start with your experience'}</h2><p>${isPost ? 'Confidence and learning interests are self-reported. This immediate survey does not measure clinical benefit, validated competence, or changes in past-30-days AI use.' : 'Share the tools you use, the areas you want to explore, and the ideas you might bring to the course. Demographics and collaboration details are optional.'}</p><p class="small-note">${REQUIRE_PARTICIPANT_EMAIL ? 'An email address is required.' : 'You may optionally provide an email address.'} Use the same address in both surveys to let the course directors link your responses. Permission for course follow-up and project collaboration is requested separately.</p></div>
      <div><h2>Your responses</h2><p>Responses will be sent to the course directors through Formspree when you select Submit. Please do not enter patient-identifying or confidential information.</p><p class="small-note">An email address identifies your responses. Email and other contact details are private to this submission and are not published by this app. Responses are not promised to be anonymous. Your answers stay in this tab; closing or refreshing it clears them.</p></div></div>
  </main>`;
}
function navigation() {
  return `<aside class="survey-rail" aria-label="Survey sections"><p class="eyebrow">${surveyName}</p><ol>${steps.slice(1).map((label, i) => `<li class="${step === i + 1 ? 'active' : step > i + 1 ? 'done' : ''}"${step === i + 1 ? ' aria-current="step"' : ''}><span class="step-number">${step > i + 1 ? '✓' : i + 1}</span><span>${label}</span></li>`).join('')}</ol><p class="rail-note">${isPost ? 'Your reflections, outputs, and next steps.' : 'A clearer picture of where you are, and where you want to go.'}</p></aside>`;
}
function questionHeader(number, key, instruction) {
  return `<legend><span class="question-number">Question ${number}</span>${questions[key]}</legend><p class="field-hint" id="${key}-hint">${instruction}</p>`;
}
function radioOptions(name, options) {
  return options.map(([key, title, text]) => `<label class="option"><input type="radio" name="${name}" value="${key}" required${checked(answers[name] === key)} ${description(name, `${name}-hint`)}><span><strong>${title}</strong>${text ? `<span class="option-description">${text}</span>` : ''}</span></label>`).join('');
}
function toolsMarkup() {
  return `<div class="tool-counter" role="status" aria-live="polite">${answers.tools.length} of 5 selected</div><div class="tool-grid">${toolOptions.map(([key, label]) => `<label class="option tool-option ${key === 'none' || key === 'institution_specific' ? 'span-two' : ''}"><input type="checkbox" name="tools" value="${key}" id="tool-${key}"${checked(answers.tools.includes(key))} aria-describedby="tools-hint tools-error tool-limit"><span>${label}</span></label>`).join('')}</div>
    <p id="tool-limit" class="field-error" role="status" aria-live="polite"></p>
    <div class="other-field"${answers.tools.includes('other') ? '' : ' hidden'}><label for="other">Other AI tool <span class="required-word">(required)</span></label><input id="other" name="other" type="text" value="${esc(answers.other)}" autocomplete="off" ${description('other')}>${errorFor('other')}</div>`;
}
function experienceStep() {
  return `<p class="eyebrow">Your starting point</p><h1 id="step-heading" tabindex="-1">A little about your experience</h1><p class="section-intro">Tell us how AI fits into your work today, and what brings you here. Questions 1–4 are required. Question 5 is optional.</p>
    <fieldset id="experience-field">${questionHeader(1, 'experience', 'Select the highest level you can comfortably perform.')}<div class="option-stack">${radioOptions('experience', experienceOptions)}</div>${errorFor('experience')}</fieldset>
    <fieldset id="confidence-field">${questionHeader(2, 'confidence', 'Select one.')}<div class="confidence-grid">${confidenceOptions.map((label, i) => `<label class="confidence-option"><input type="radio" name="confidence" value="${i + 1}" required${checked(answers.confidence === i + 1)} ${description('confidence', 'confidence-hint')}><span><b>${i + 1}</b>${label}</span></label>`).join('')}</div>${errorFor('confidence')}</fieldset>
    <fieldset id="tools-field">${questionHeader(3, 'tools', 'Select up to five. If you have used fewer than five, select all that apply. The no-recent-use option must be selected on its own.')}<div id="tools-controls">${toolsMarkup()}</div>${errorFor('tools')}</fieldset>
    <fieldset id="goal-field">${questionHeader(4, 'goal', 'Select one, even if both interest you.')}<div class="option-stack">${radioOptions('goal', goalOptions)}</div>${errorFor('goal')}</fieldset>${practiceWishMarkup(answers)}`;
}
function postConfidenceStep() {
  return `<p class="eyebrow">Confidence · Repeated pre-course measure</p><h1 id="step-heading" tabindex="-1">Reflect on your confidence</h1><p class="section-intro">This is the same professional-confidence question used before the course. Your response is self-reported.</p><fieldset id="confidence-field"><legend>${questions.confidence}</legend><p class="field-hint" id="confidence-hint">Select one.</p><div class="confidence-grid">${confidenceOptions.map((label,i)=>`<label class="confidence-option"><input type="radio" name="confidence" value="${i+1}" required${checked(answers.confidence === i+1)} ${description('confidence','confidence-hint')}><span><b>${i+1}</b>${label}</span></label>`).join('')}</div>${errorFor('confidence')}</fieldset>`;
}
function ratingCard(domain, group) {
  const value = answers[group][domain.key], na = value === 'N/A', selected = isRating(value);
  const id = `${group}_${domain.key}`, sliderValue = selected ? value : 5;
  const low = group === 'current' ? 'Never' : 'Not at all interested';
  const high = group === 'current' ? 'For nearly every relevant task' : 'Extremely interested';
  return `<fieldset class="rating-card" id="${id}-field" style="--domain-color:${domain.color};--domain-pale:${domain.pale}">
    <legend id="${id}-label"><span class="domain-dot"></span>${domain.name}</legend><p class="domain-examples" id="${id}-examples">${domain.examples}</p>
    <div class="rating-top"><span class="rating-state ${selected ? 'answered' : ''}" id="${id}-state" aria-live="polite">${na ? 'Not applicable' : selected ? `Selected: ${value} / 10` : 'Unanswered'}</span>${group === 'current' ? `<label class="na-option"><input type="checkbox" name="na" data-group="${group}" data-key="${domain.key}"${checked(na)} aria-label="Not applicable: ${domain.name}">Not applicable</label>` : ''}</div>
    <div class="slider-controls"><input type="range" min="1" max="10" step="1" value="${sliderValue}" id="${id}-range" name="rating" data-group="${group}" data-key="${domain.key}" aria-labelledby="${id}-label" aria-describedby="${id}-examples ${id}-anchors ${id}-state ${id}-error"${errors[id] ? ' aria-invalid="true"' : ''} aria-valuetext="${na ? 'Not applicable' : selected ? `${value} out of 10` : 'Unanswered; thumb at 5. Adjust or use Confirm 5 to answer.'}"${na ? ' disabled' : ''} style="--fill:${(sliderValue - 1) / 9 * 100}%">
      <div class="precise-rating"><label class="sr-only" for="${id}-number">${domain.name}: exact ${group === 'current' ? 'current-use' : 'future-interest'} rating, 1 to 10</label><input type="number" min="1" max="10" step="1" inputmode="numeric" id="${id}-number" name="exact-rating" data-group="${group}" data-key="${domain.key}" value="${selected ? value : ''}" placeholder="—" aria-describedby="${id}-state ${id}-error"${na ? ' disabled' : ''}><span>/ 10</span></div></div>
    <div class="scale-anchors" id="${id}-anchors"><span>1 · ${low}</span><span>10 · ${high}</span></div>
    <button type="button" class="confirm-rating" data-action="confirm-rating" data-group="${group}" data-key="${domain.key}" aria-label="Confirm ${sliderValue} out of 10 for ${domain.name}"${na ? ' disabled' : ''}>Confirm ${sliderValue}</button>${errorFor(id)}
  </fieldset>`;
}
function ratingsStep(group) {
  const current = group === 'current';
  return `<p class="eyebrow">${isPost ? 'Future interests · Repeated pre-course measure' : `Question ${current ? '6' : '7'} · ${current ? 'Current AI use' : 'Future learning interests'}`}</p><h1 id="step-heading" tabindex="-1">${current ? 'Where are you now?' : 'Where would you like to go?'}</h1>
    <h2 class="section-question">${questions[group]}</h2><p class="section-intro">${current ? '<strong>Think about the past 30 days.</strong> Rate each area from 1 = Never to 10 = For nearly every relevant task. Select N/A if the area is not part of your work.' : 'Consider both improving your use of existing tools and creating new tools. Rate each area from 1 = Not at all interested to 10 = Extremely interested.'}</p>
    <p class="rating-instruction">Each area needs an answer. Move a slider, enter a number, or select <strong>Confirm 5</strong> to choose its starting position. An untouched slider is unanswered.</p>
    <div class="rating-list">${domains.map(d => ratingCard(d, group)).join('')}</div>`;
}
function commentsStep() {
  return `<p class="eyebrow">Questions 8 & 9 · Optional</p><h1 id="step-heading" tabindex="-1">Ideas to bring with you</h1><p class="section-intro">Have a project to share, or something else on your mind? You can also leave both questions blank.</p>
    <div class="text-question"><label for="project"><span class="question-number">Question 8 · Optional</span>${questions.project}</label><p id="project-hint" class="field-hint">${projectInstruction}</p><textarea id="project" name="project" rows="6" aria-describedby="project-hint" autocomplete="off">${esc(answers.project)}</textarea></div>
    <div class="text-question"><label for="comments"><span class="question-number">Question 9 · Optional</span>${questions.comments}</label><p id="comments-hint" class="field-hint">${commentsInstruction}</p><textarea id="comments" name="comments" rows="5" aria-describedby="comments-hint" autocomplete="off">${esc(answers.comments)}</textarea></div>
    <p class="privacy-reminder">Please do not include patient-identifying or confidential information.</p>`;
}
const optionLabel = (options, key) => { const o = options.find(o => o[0] === key); return o ? `${o[1]}${o[2] ? ': ' + o[2] : ''}` : 'Unanswered'; };
function profiles() {
  return `<section class="profiles-section" aria-label="Your circular profiles"><div class="profiles ${isPost ? 'single-profile' : ''}">${isPost ? '' : `<article class="profile-card"><p class="eyebrow">Current AI use</p><h2>Where I am now</h2>${profileSvg(answers.current, 'current')}<p class="chart-footnote">Past 30 days · N/A leaves a spoke unfilled</p></article>`}<article class="profile-card"><p class="eyebrow">Future learning interests${isPost ? ' · Self-reported' : ''}</p><h2>Where I want to go</h2>${profileSvg(answers.future, 'future')}<p class="chart-footnote">Using existing tools and building new ones</p></article></div>
    <p class="profile-explanation">${isPost ? 'This profile shows your self-reported future learning interests immediately after the course. It is not a skills assessment or a measured change from before the course.' : profileExplanation} Each spoke is an independent rating on the same 0–10 radius; zero is a visual origin, not a survey answer.</p>
    <div class="rating-table-wrap"><table class="rating-table"><caption>All domain ratings · 1–10</caption><thead><tr><th scope="col">Domain</th>${isPost ? '' : '<th scope="col">Current use</th>'}<th scope="col">Future interest</th></tr></thead><tbody>${domains.map(d => `<tr><th scope="row"><span class="domain-dot" style="background:${d.color}"></span>${d.name}</th>${isPost ? '' : `<td>${esc(answers.current[d.key] ?? 'Unanswered')}</td>`}<td>${esc(answers.future[d.key] ?? 'Unanswered')}</td></tr>`).join('')}</tbody></table></div>
    <p class="small-note legend-note">${isPost ? '' : 'Current use: 1 = Never; 10 = For nearly every relevant task. N/A = Not applicable.<br>'}Future interest: 1 = Not at all interested; 10 = Extremely interested.</p>
  </section>`;
}
function editButton(target, label) { return sent ? '' : `<button type="button" class="text-button" data-action="edit" data-step="${target}"${sending ? ' disabled' : ''}>Edit ${label}</button>`; }
function answerSummary() {
  if (isPost) return `<section class="answer-summary" aria-labelledby="answers-heading"><div class="summary-heading"><h2 id="answers-heading">Repeated self-reported measures</h2>${editButton(1, 'confidence')}</div><dl><div><dt>${questions.confidence}</dt><dd>${answers.confidence ? `${answers.confidence} — ${esc(confidenceOptions[answers.confidence-1])}` : 'Unanswered'}</dd></div></dl><div class="summary-edit-row">${editButton(2, 'future interests')}</div><div class="summary-heading"><h2>Hands-on work · New questions</h2>${editButton(3, 'hands-on work')}</div>${outputSummary(answers)}<div class="summary-heading"><h2>Email & collaboration</h2>${editButton(4, 'email & collaboration')}</div>${emailSummary(answers)}${collaborationSummary(answers)}</section>`;
  return `<section class="answer-summary" aria-labelledby="answers-heading"><div class="summary-heading"><h2 id="answers-heading">Your answers</h2>${editButton(1, 'questions 1–5')}</div><dl>
    <div><dt>1. AI experience</dt><dd>${esc(optionLabel(experienceOptions, answers.experience))}</dd></div>
    <div><dt>2. Confidence</dt><dd>${answers.confidence} — ${esc(confidenceOptions[answers.confidence - 1])}</dd></div>
    <div><dt>3. Frequently used tools</dt><dd>${answers.tools.map(k => esc(toolOptions.find(o => o[0] === k)[1])).join('; ')}${answers.tools.includes('other') ? `<br>Other: ${esc(answers.other)}` : ''}</dd></div>
    <div><dt>4. Primary learning goal</dt><dd>${esc(optionLabel(goalOptions, answers.goal))}</dd></div>
    <div><dt>5. ${questions.practiceWish}</dt><dd class="preserve-lines">${answers.practiceAiWish.trim() ? esc(answers.practiceAiWish) : 'Not provided'}</dd></div>
    </dl><div class="summary-edit-row">${editButton(2, 'current use')}${editButton(3, 'future interests')}</div>
    <div class="summary-heading"><h2>Projects & comments</h2>${editButton(4, 'questions 8–9')}</div><dl>
    <div><dt>8. Project or workflow</dt><dd class="preserve-lines">${esc(answers.project) || 'Not provided'}</dd></div><div><dt>9. Additional comments</dt><dd class="preserve-lines">${esc(answers.comments) || 'Not provided'}</dd></div></dl><div class="summary-heading"><h2>About you & email</h2>${editButton(5, 'participant details')}</div>${emailSummary(answers)}${demographicSummary(answers)}<div class="summary-heading"><h2>Collaboration · Optional</h2>${editButton(6, 'collaboration')}</div>${collaborationSummary(answers)}</section>`;
}
function reviewStep() {
  return `<p class="eyebrow">${sent ? 'Survey complete' : 'Review & submit'}</p><h1 id="step-heading" tabindex="-1">${sent ? 'Thank you for sharing.' : 'Your AI toolkit, in perspective.'}</h1>
    ${sent ? `<div class="success-message" role="status"><strong>Your survey was submitted successfully.</strong><p>Formspree accepted your responses for the course directors. Your ${isPost ? 'profile is' : 'profiles are'} still available below.</p><p class="small-note">Submission ID: ${esc(metadata.id)}</p></div>` : `<p class="section-intro">Review your responses and ${isPost ? 'your future-interest profile' : 'the two profiles they create'}. You can edit any section before submitting.</p>`}
    <div class="print-title"><p>${COURSE_TITLE}</p><p>${surveyName} · Participant profiles</p></div>
    ${isPost ? `<p class="post-confidence-summary"><strong>Self-reported professional AI confidence:</strong> ${answers.confidence} — ${esc(confidenceOptions[answers.confidence-1])}. Scale: 1 = Not at all confident; 5 = Extremely confident.</p>` : ''}
    ${profiles()}<button type="button" class="button secondary print-button" data-action="print">Print / save as PDF</button>${answerSummary()}
    ${sent ? '' : `<div class="submission-notice"><p>When you select Submit, your responses, including any entered email or collaboration details, will be sent to the course directors through Formspree. Email identifies your responses. Permission for course follow-up and project collaboration are separate choices; neither authorizes public sharing. Please check that you have not included patient-identifying or confidential information.</p><p class="small-note">Your answers stay in memory in this tab. Closing or refreshing clears them. Responses are not promised to be anonymous.</p></div><div class="submission-error" id="submission-error" role="alert"${submissionError ? '' : ' hidden'}><strong>Submission not confirmed</strong><p>${esc(submissionError)}</p><p>Your answers are preserved in this tab. Please keep it open.</p></div>`}`;
}
function render(focus = true) {
  if (!step) { app.innerHTML = welcome(); if (focus) document.querySelector('#main').focus(); return; }
  const preRenderers = [null,experienceStep,()=>ratingsStep('current'),()=>ratingsStep('future'),commentsStep,()=>demographicsMarkup(answers,errors),()=>collaborationMarkup(answers,errors),reviewStep];
  const postRenderers = [null,postConfidenceStep,()=>ratingsStep('future'),()=>outputsMarkup(answers,errors),()=>`<p class="eyebrow">Email & collaboration${REQUIRE_PARTICIPANT_EMAIL ? '' : ' · Optional'}</p><h1 id="step-heading" tabindex="-1">Connect your responses and interests</h1><p class="section-intro">${REQUIRE_PARTICIPANT_EMAIL ? 'Your email address is required; all other fields on this page are optional.' : 'You can skip everything on this page.'} The same email address links pre- and post-course responses. Contact permissions are separate from the survey measures.</p>${collaborationMarkup(answers,errors,true)}`,reviewStep];
  const content = (isPost ? postRenderers : preRenderers)[step]();
  const emailStep = isPost ? step === 4 : step === 5;
  const optionalStep = (isPost ? step === 4 : [4,5,6].includes(step)) && !(emailStep && REQUIRE_PARTICIPANT_EMAIL);
  app.innerHTML = `<div class="survey-layout ${step === reviewIndex ? 'review-layout' : ''}">${navigation()}<main id="main" class="survey-main" tabindex="-1"><div class="progress-row"><span>${sent ? 'Complete' : `Step ${step} of ${reviewIndex}`}</span><span>${Math.round(step/reviewIndex*100)}%</span></div><progress max="${reviewIndex}" value="${step}" aria-label="Survey progress">${step} of ${reviewIndex}</progress>
    <form id="survey-form" novalidate aria-busy="${sending}">${Object.keys(errors).length ? `<div class="validation-summary" role="alert" tabindex="-1">Please complete the highlighted answers below.</div>` : ''}${content}
    ${sent ? '' : `<div class="form-navigation"><button type="button" class="button secondary" data-action="back"${sending ? ' disabled' : ''}>Back</button><span class="navigation-note">${optionalStep ? 'All fields on this page are optional' : step === reviewIndex ? 'Send when you’re ready' : 'Required answers'}</span><button type="submit" class="button primary"${sending ? ' disabled' : ''}>${sending ? '<span class="spinner" aria-hidden="true"></span>Submitting…' : step === reviewIndex ? submissionError ? 'Retry submission' : 'Submit survey' : editing ? 'Save and return to review' : 'Continue'}</button></div>`}</form></main></div>`;
  if (sending) document.querySelectorAll('#survey-form input, #survey-form select, #survey-form textarea, #survey-form button').forEach(el=>{el.disabled=true;});
  if (focus) {
    (document.querySelector('.validation-summary') || document.querySelector('#step-heading')).focus();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}
function go(next) { step = next; errors = {}; submissionError = ''; render(); }
function syncRating(group, key, value, source) {
  answers[group][key] = value;
  const id = `${group}_${key}`, numeric = document.querySelector(`#${id}-number`), range = document.querySelector(`#${id}-range`), status = document.querySelector(`#${id}-state`), confirm = document.querySelector(`#${id}-field .confirm-rating`);
  if (isRating(value)) {
    range.value = value;
    range.style.setProperty('--fill', `${(value - 1) / 9 * 100}%`);
    range.setAttribute('aria-valuetext', `${value} out of 10`);
    if (source !== numeric) numeric.value = value;
    status.textContent = `Selected: ${value} / 10`; status.classList.add('answered');
    confirm.textContent = `Confirm ${value}`; confirm.setAttribute('aria-label', `Confirm ${value} out of 10 for ${domains.find(d => d.key === key).name}`);
    document.querySelector(`#${id}-error`).hidden = true;
    numeric.removeAttribute('aria-invalid'); range.removeAttribute('aria-invalid');
  } else {
    status.textContent = 'Unanswered'; status.classList.remove('answered');
    range.setAttribute('aria-valuetext', `Unanswered; thumb at ${range.value}. Adjust or confirm to answer.`);
  }
}
app.addEventListener('input', event => {
  if (sending || sent) return;
  const el = event.target;
  if (el.name === 'rating') syncRating(el.dataset.group, el.dataset.key, Number(el.value), el);
  if (el.name === 'exact-rating') syncRating(el.dataset.group, el.dataset.key, el.value !== '' && isRating(Number(el.value)) ? Number(el.value) : null, el);
  if (['other', 'project', 'comments'].includes(el.name)) answers[el.name] = el.value;
  if (el.name === 'practice_ai_wish') answers.practiceAiWish = el.value;
  if (el.name === 'participantEmail') answers.participantEmail = el.value;
  if (el.dataset.section && el.tagName !== 'SELECT' && el.type !== 'radio') answers[el.dataset.section][el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
});
app.addEventListener('change', event => {
  if (sending || sent) return;
  const el = event.target;
  if (['experience', 'goal'].includes(el.name)) answers[el.name] = el.value;
  if (el.name === 'confidence') answers.confidence = Number(el.value);
  if (el.name === 'course_followup_contact_permission') {
    answers.courseFollowupPermission=el.checked;
    document.querySelector('#participantEmail').required=REQUIRE_PARTICIPANT_EMAIL || el.checked;
    const label=document.querySelector('#email-requirement');
    label.textContent=REQUIRE_PARTICIPANT_EMAIL ? 'Required' : el.checked ? 'Required for follow-up' : 'Optional';
    label.className=REQUIRE_PARTICIPANT_EMAIL || el.checked ? 'required-word' : 'optional-tag';
  }
  if (el.dataset.section) {
    answers[el.dataset.section][el.dataset.key] = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.section === 'demographics') {
      const field=demographicFields.find(f=>f.key===el.dataset.key);
      if (field?.otherKey) document.querySelector(`#demographic-extra-${field.key}`).hidden = el.value !== field.otherWhen;
    }
    if (el.name === 'collaboration_interest') {
      const active=['yes','maybe'].includes(el.value);
      if (!active) answers.collaboration.contact_permission=false;
      document.querySelector('#collaboration-details').innerHTML=collaborationDetailsMarkup(answers,errors);
      document.querySelector('#collaboration-details').hidden=!active;
    }
  }
  if (el.name === 'post_outputs') {
    answers.post.outputs=toggleOutput(answers.post.outputs,el.value,el.checked);
    document.querySelector('#output-controls').innerHTML=outputControlsMarkup(answers,errors);
    document.querySelector(`#output-${el.value}`).focus({preventScroll:true});
    if (el.value === 'no_output_yet' && el.checked) announce('No output yet selected. Other output choices cleared.');
  }
  if (el.name === 'tools') {
    const previous = answers.tools;
    answers.tools = toggleTool(previous, el.value, el.checked);
    const overLimit = el.checked && !answers.tools.includes(el.value);
    document.querySelector('#tools-controls').innerHTML = toolsMarkup();
    document.querySelector(`#tool-${el.value}`).focus({ preventScroll: true });
    if (overLimit) document.querySelector('#tool-limit').textContent = 'Five tools are already selected. Deselect one before adding another.';
    if (el.value === 'none' && el.checked) announce('No recent AI use selected. Other tool selections cleared.');
  }
  if (el.name === 'na') {
    answers.current[el.dataset.key] = el.checked ? 'N/A' : null;
    const domain = domains.find(d => d.key === el.dataset.key);
    document.querySelector(`#current_${el.dataset.key}-field`).outerHTML = ratingCard(domain, 'current');
    document.querySelector(`#current_${el.dataset.key}-field .na-option input`).focus({ preventScroll: true });
    announce(`${domain.name}: ${el.checked ? 'Not applicable' : 'Unanswered. Please choose or confirm a rating.'}`);
  }
});
app.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button || button.disabled || sending) return;
  switch (button.dataset.action) {
    case 'start': go(1); break;
    case 'back': editing=false; go(step - 1); break;
    case 'edit': editing=true; go(Number(button.dataset.step)); break;
    case 'print': window.print(); break;
    case 'clear-collaboration': {
      answers.collaboration.interest=''; answers.collaboration.contact_permission=false;
      document.querySelectorAll('[name="collaboration_interest"]').forEach(el=>{el.checked=false;});
      document.querySelector('#collaboration-details').hidden=true;
      announce('Collaboration interest cleared. Hidden collaboration details will not be sent.'); break;
    }
    case 'confirm-rating': {
      const { group, key } = button.dataset;
      const value = Number(document.querySelector(`#${group}_${key}-range`).value);
      syncRating(group, key, value); announce(`${domains.find(d => d.key === key).name}: ${value} out of 10 confirmed.`); break;
    }
  }
});
app.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || sent) return;
  errors = step === reviewIndex ? validateAll(answers,surveyType) : validateStep(answers,step,surveyType);
  if (Object.keys(errors).length) {
    if (step === reviewIndex) { step=Array.from({length:reviewIndex-1},(_,i)=>i+1).find(index=>Object.keys(validateStep(answers,index,surveyType)).length) || 1; editing=true; }
    render(); return;
  }
  if (step < reviewIndex) { const next=editing ? reviewIndex : step+1; editing=false; go(next); return; }
  metadata ||= { id: crypto.randomUUID ? crypto.randomUUID() : `survey-${Date.now()}-${Math.random().toString(36).slice(2)}`, timestamp: new Date().toISOString() };
  sending = true; submissionError = ''; render(false); announce('Submitting your survey.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    await submitSurvey(endpoint,buildPayload(answers,metadata,surveyType),globalThis.fetch,controller.signal);
    sent = true; announce('Survey submitted successfully. Your profiles remain available.');
  } catch (error) {
    submissionError = error?.message?.startsWith('Submission') ? error.message : 'We could not confirm submission. Check your connection and retry when you are ready.';
  } finally {
    clearTimeout(timeout); sending = false; render(sent);
    if (!sent) document.querySelector('#submission-error').scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
});
render(false);

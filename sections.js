import { demographicFields, collaborationOptions, outputOptions, outputStatusOptions, workModeOptions, postQuestions, questions, practiceWishInstruction } from './survey-data.js';
import { normalizeParticipantEmail } from './model.js';
import { REQUIRE_PARTICIPANT_EMAIL } from './config.js';

export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const e = escapeHtml;
const checked = value => value ? ' checked' : '';
const error = (key, errors) => `<p class="field-error" id="${key}-error"${errors[key] ? '' : ' hidden'}>${e(errors[key] || '')}</p>`;
const choiceLabel = (options, key) => options.find(option => option[0] === key)?.[1] || 'Not provided';
const row = (label, value) => `<div><dt>${e(label)}</dt><dd class="preserve-lines">${e(value || 'Not provided')}</dd></div>`;
const optionTags = (options, value, placeholder) => `<option value="">${placeholder}</option>${options.map(([key, label]) => `<option value="${key}"${value === key ? ' selected' : ''}>${label}</option>`).join('')}`;

export function practiceWishMarkup(answers) {
  return `<div class="text-question practice-wish"><label for="practice-ai-wish"><span class="question-number">Question 5 · Optional</span>${questions.practiceWish}</label><p class="field-hint" id="practice-ai-wish-hint"><em>${practiceWishInstruction}</em></p><textarea id="practice-ai-wish" name="practice_ai_wish" rows="5" aria-describedby="practice-ai-wish-hint" autocomplete="off">${e(answers.practiceAiWish)}</textarea></div>`;
}

export function participantEmailMarkup(answers, errors, post = false) {
  const required = REQUIRE_PARTICIPANT_EMAIL || answers.courseFollowupPermission;
  const requirement = REQUIRE_PARTICIPANT_EMAIL ? 'Required' : answers.courseFollowupPermission ? 'Required for follow-up' : 'Optional';
  return `<section class="participant-email" aria-labelledby="email-heading"><h2 id="email-heading">Link your responses by email</h2>
    <p id="participantEmail-hint" class="field-hint">${post ? 'Enter the same email address you used in the pre-course survey so the course directors can link your responses.' : 'Enter an email address you can use again in the post-course survey so the course directors can link your responses.'} ${REQUIRE_PARTICIPANT_EMAIL ? 'An email address is required to complete this survey.' : 'You can leave it blank and still complete the survey; responses without an email will remain unpaired.'}</p>
    <label for="participantEmail">Email address <span id="email-requirement" class="${required ? 'required-word' : 'optional-tag'}">${requirement}</span></label><input id="participantEmail" name="participantEmail" type="email" inputmode="email" value="${e(answers.participantEmail)}" placeholder="you@example.org" autocomplete="off" autocapitalize="none" spellcheck="false"${required ? ' required' : ''} aria-describedby="participantEmail-hint participantEmail-privacy participantEmail-error"${errors.participantEmail ? ' aria-invalid="true"' : ''}>
    <p class="small-note" id="participantEmail-privacy">Your email identifies your responses. It will be sent privately with your answers to the course directors through Formspree and is not published by this app. Entering it does not give permission to contact you.</p>${error('participantEmail', errors)}
    <label class="option permission-option"><input type="checkbox" id="course-followup-permission" name="course_followup_contact_permission"${checked(answers.courseFollowupPermission)} aria-describedby="course-followup-scope"><span>${post ? 'Please email me future follow-up about this course.' : 'Please email me the post-course survey and course follow-up.'} <span class="optional-tag">Optional</span></span></label>
    <p class="field-hint" id="course-followup-scope">This is a separate, optional request for course-related email. If you select it, enter an email address above. It does not give permission for project collaboration, research participation, public sharing, or publication.</p></section>`;
}
export function demographicsMarkup(answers, errors) {
  return `<p class="eyebrow">About you · Optional</p><h1 id="step-heading" tabindex="-1">A little professional context</h1><p class="section-intro">These details help describe who the course reaches. Every item is optional. You can leave all of them blank, or choose Prefer not to answer. Please leave out employer names and exact locations.</p>
    <div class="demographic-grid">${demographicFields.map(field => {
      const id = `demographic_${field.key}`, value = answers.demographics[field.key];
      return `<div class="form-field"><label for="${id}">${field.label} <span class="optional-tag">Optional</span></label><select id="${id}" name="${field.key === 'practice_setting' ? 'practice_setting' : id}" data-section="demographics" data-key="${field.key}" aria-describedby="${id}-error"${errors[id] ? ' aria-invalid="true"' : ''}>${optionTags(field.options, value, 'Skip this question')}</select>${error(id, errors)}
        ${field.otherKey ? `<div class="conditional-field" id="demographic-extra-${field.key}"${value === field.otherWhen ? '' : ' hidden'}><label for="demographic_${field.otherKey}">${field.key === 'gender' ? 'Self-description' : field.key === 'practice_setting' ? 'Other practice setting' : 'Please specify'} <span class="optional-tag">Optional</span></label><input type="text" id="demographic_${field.otherKey}" name="${field.key === 'practice_setting' ? 'practice_setting_other' : `demographic_${field.otherKey}`}" data-section="demographics" data-key="${field.otherKey}" value="${e(answers.demographics[field.otherKey])}" autocomplete="off"></div>` : ''}</div>`;
    }).join('')}</div>${participantEmailMarkup(answers, errors)}`;
}
export function collaborationDetailsMarkup(answers, errors) {
  const c = answers.collaboration;
  return `<p class="field-hint" id="collaboration-privacy">All fields below are optional. Details are sent to the course directors through Formspree and are not published by this app. You can express interest without providing contact details. If you grant collaboration contact permission, the directors may use your survey email; provide a different address below only if you prefer.</p>
    <div class="contact-grid"><div class="form-field"><label for="collaboration-name">Name <span class="optional-tag">Optional</span></label><input id="collaboration-name" name="collaboration_contact_name" type="text" data-section="collaboration" data-key="name" value="${e(c.name)}" autocomplete="off" aria-describedby="collaboration-privacy"></div>
    <div class="form-field"><label for="collaboration-email">Email for collaboration (if different) <span class="optional-tag">Optional</span></label><input id="collaboration-email" name="collaboration_contact_email" type="email" data-section="collaboration" data-key="email" value="${e(c.email)}" autocomplete="off" spellcheck="false" aria-describedby="collaboration-privacy collaboration_email-error"${errors.collaboration_email ? ' aria-invalid="true"' : ''}>${error('collaboration_email', errors)}</div></div>
    ${[['project_idea', 'What project idea or problem would you like to address?'], ['contribute', 'What expertise, skills, or resources could you contribute?'], ['seeking', 'What expertise, skills, or resources would you like from collaborators?']].map(([key,label]) => `<div class="form-field"><label for="collaboration-${key}">${label} <span class="optional-tag">Optional</span></label><textarea id="collaboration-${key}" name="collaboration_${key}" data-section="collaboration" data-key="${key}" rows="3" autocomplete="off">${e(c[key])}</textarea></div>`).join('')}
    <label class="option permission-option"><input type="checkbox" id="contact-permission" name="collaboration_contact_permission" data-section="collaboration" data-key="contact_permission"${checked(c.contact_permission)} aria-describedby="permission-scope"><span>I give the course directors permission to contact me about potential collaboration using my survey email or the collaboration contact details I provide. <span class="optional-tag">Optional</span></span></label>
    <p class="field-hint" id="permission-scope">This permission is only for direct contact. It does not authorize sharing your project descriptions, contact details, or other information with a forum, other participants, or the public. Any future sharing will need a separate, clear permission covering the information and its audience.</p>`;
}
export function collaborationMarkup(answers, errors, post = false) {
  const active = ['yes', 'maybe'].includes(answers.collaboration.interest);
  return `${post ? participantEmailMarkup(answers, errors, true) : ''}<section aria-labelledby="collaboration-heading" class="collaboration-section"><p class="eyebrow">Collaboration · Optional</p><${post ? 'h2' : 'h1'} id="${post ? 'collaboration-heading' : 'step-heading'}" tabindex="-1">Keep the conversation going</${post ? 'h2' : 'h1'}>
    ${post ? '' : '<span id="collaboration-heading" class="sr-only">Collaboration interests</span>'}<p class="section-intro">Share your interest in working with others on surgical AI projects. You can skip this entire section.</p>
    <fieldset><legend>Are you interested in collaborating on surgical AI projects?</legend><div class="collaboration-choices">${collaborationOptions.map(([key,label]) => `<label class="option"><input type="radio" name="collaboration_interest" data-section="collaboration" data-key="interest" value="${key}"${checked(answers.collaboration.interest === key)} aria-describedby="collaboration_interest-error"><span>${label}</span></label>`).join('')}</div>${error('collaboration_interest', errors)}<button type="button" class="text-button" data-action="clear-collaboration">Clear selection</button></fieldset>
    <div id="collaboration-details"${active ? '' : ' hidden'}>${collaborationDetailsMarkup(answers, errors)}</div></section>`;
}
export function outputControlsMarkup(answers, errors) {
  return `<div class="tool-grid">${outputOptions.map(([key,label]) => `<label class="option tool-option ${key === 'no_output_yet' ? 'span-two' : ''}"><input type="checkbox" name="post_outputs" id="output-${key}" value="${key}"${checked(answers.post.outputs.includes(key))} aria-describedby="post_outputs-hint post_outputs-error"><span>${label}</span></label>`).join('')}</div>
    <div class="conditional-field"${answers.post.outputs.includes('other') ? '' : ' hidden'}><label for="post-output-other">${postQuestions.output_other} <span class="required-word">(required when Other is selected)</span></label><input type="text" id="post-output-other" name="post_output_other" data-section="post" data-key="output_other" value="${e(answers.post.output_other)}" aria-describedby="post_output_other-error" autocomplete="off">${error('post_output_other', errors)}</div>`;
}
export function outputsMarkup(answers, errors) {
  return `<p class="eyebrow">Course activity & outputs · New questions</p><h1 id="step-heading" tabindex="-1">What did you work on?</h1><p class="section-intro">Tell us about your hands-on work and what you would like to do next. These are your descriptions of immediate course outputs; they are not an assessment of competence or clinical benefit.</p>
    <div class="form-field"><label for="post-activity">${postQuestions.activity} <span class="optional-tag">Optional</span></label><p class="field-hint" id="post-activity-hint">Briefly describe what you tried or worked on. If you did not undertake an activity, you may say so or leave this blank.</p><textarea id="post-activity" name="hands_on_activity" data-section="post" data-key="activity" rows="3" aria-describedby="post-activity-hint" autocomplete="off">${e(answers.post.activity)}</textarea></div>
    <fieldset><legend>${postQuestions.outputs} <span class="required-word">Required</span></legend><p class="field-hint" id="post_outputs-hint">Select all that apply. Select No output yet on its own if you have not created an output.</p><div id="output-controls">${outputControlsMarkup(answers, errors)}</div>${error('post_outputs', errors)}</fieldset>
    <div class="form-field"><label for="post-status">${postQuestions.status} <span class="required-word">Required</span></label><select id="post-status" name="output_status" data-section="post" data-key="status" required aria-describedby="post_status-error"${errors.post_status ? ' aria-invalid="true"' : ''}>${optionTags(outputStatusOptions, answers.post.status, 'Choose a status')}</select>${error('post_status', errors)}</div>
    <fieldset><legend>${postQuestions.work_mode} <span class="required-word">Required</span></legend><div class="option-stack">${workModeOptions.map(([key,label]) => `<label class="option"><input type="radio" name="work_mode" data-section="post" data-key="work_mode" value="${key}" required${checked(answers.post.work_mode === key)} aria-describedby="post_work_mode-error"><span>${label}</span></label>`).join('')}</div>${error('post_work_mode', errors)}</fieldset>
    ${[['next_steps', 'intended_next_steps'], ['support_needs', 'remaining_support_needs'], ['feedback', 'course_feedback']].map(([key,name]) => `<div class="form-field"><label for="post-${key}">${postQuestions[key]} <span class="optional-tag">Optional</span></label><textarea id="post-${key}" name="${name}" data-section="post" data-key="${key}" rows="3" autocomplete="off">${e(answers.post[key])}</textarea></div>`).join('')}
    <p class="privacy-reminder">Please do not include patient-identifying or confidential information.</p>`;
}
export function demographicSummary(answers) {
  return `<dl>${demographicFields.map(field => {
    const activeOther = field.otherKey && answers.demographics[field.key] === field.otherWhen;
    if (field.key === 'practice_setting') return row(field.label, choiceLabel(field.options, answers.demographics[field.key])) + (activeOther ? row('Practice setting — Other details', answers.demographics[field.otherKey].trim()) : '');
    return row(field.label, choiceLabel(field.options, answers.demographics[field.key]) + (activeOther && answers.demographics[field.otherKey].trim() ? ` — ${answers.demographics[field.otherKey]}` : ''));
  }).join('')}</dl>`;
}
export function collaborationSummary(answers) {
  const c = answers.collaboration, active = ['yes', 'maybe'].includes(c.interest);
  return `<dl>${row('Interest in collaboration', choiceLabel(collaborationOptions, c.interest))}${active ? row('Name · private contact field', c.name) + row('Alternative email for collaboration · private contact field', c.email) + row('Project idea or problem', c.project_idea) + row('What I could contribute', c.contribute) + row('What I would like from collaborators', c.seeking) : ''}${row('Permission for directors to contact me about collaboration', active && c.contact_permission ? 'Given' : 'Not given')}</dl><p class="small-note">When collaboration contact permission is given, the directors may use your survey email or an alternative address provided here. No permission to publish or share these details with a forum or other participants is collected here.</p>`;
}
export function outputSummary(answers) {
  const p = answers.post;
  return `<dl>${row(postQuestions.activity,p.activity)}${row(postQuestions.outputs,p.outputs.map(key=>choiceLabel(outputOptions,key)).join('; '))}${p.outputs.includes('other') ? row(postQuestions.output_other,p.output_other) : ''}${row(postQuestions.status,choiceLabel(outputStatusOptions,p.status))}${row(postQuestions.work_mode,choiceLabel(workModeOptions,p.work_mode))}${row(postQuestions.next_steps,p.next_steps)}${row(postQuestions.support_needs,p.support_needs)}${row(postQuestions.feedback,p.feedback)}</dl>`;
}
export function emailSummary(answers) {
  const email = normalizeParticipantEmail(answers.participantEmail);
  return `<dl class="email-summary">${row('Email for linking pre- and post-course responses', email || 'Not provided; this response remains unpaired.')}${row('Permission for post-course survey invitations and course follow-up email', answers.courseFollowupPermission && email ? 'Given' : 'Not given')}</dl><p class="small-note">Email identifies your responses and is kept private. It does not give permission for project collaboration or public sharing.</p>`;
}

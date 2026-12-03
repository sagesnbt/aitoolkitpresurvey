import {
  domains, experienceOptions, confidenceOptions, toolOptions, goalOptions, surveyVersion,
  demographicFields, collaborationOptions, outputOptions, outputStatusOptions, workModeOptions
} from './survey-data.js';
import { REQUIRE_PARTICIPANT_EMAIL } from './config.js';

export function createAnswers(type = 'pre') {
  return { experience: null, confidence: null, tools: [], other: '', goal: null,
    current: Object.fromEntries(domains.map(d => [d.key, null])),
    future: Object.fromEntries(domains.map(d => [d.key, null])), project: '', comments: '', practiceAiWish: '',
    participantEmail: '', courseFollowupPermission: false,
    demographics: { age_range: '', gender: '', gender_description: '', professional_role: '', role_other: '',
      practice_years: '', surgical_specialty: '', specialty_other: '', practice_setting: '', setting_other: '' },
    collaboration: { interest: '', name: '', email: '', project_idea: '', contribute: '', seeking: '', contact_permission: false },
    post: { activity: '', outputs: [], output_other: '', status: '', work_mode: '', next_steps: '', support_needs: '', feedback: '' }
  };
}
const text = value => typeof value === 'string' ? value.trim() : '';
const chosen = (options, key) => options.some(option => option[0] === key);
export function isRating(value) { return Number.isInteger(value) && value >= 1 && value <= 10; }
export function normalizeParticipantEmail(value) { return text(value).toLowerCase(); }
export function validEmail(value) {
  // Allow plus tags, long addresses, and single-label domains; reject whitespace and malformed domains.
  return /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*$/i.test(text(value));
}
export function toggleTool(selected, key, checked) {
  if (!checked) return selected.filter(k => k !== key);
  if (key === 'none') return ['none'];
  const next = selected.filter(k => k !== 'none');
  if (next.includes(key)) return next;
  return next.length >= 5 ? selected : [...next, key];
}
export function toggleOutput(selected, key, checked) {
  if (!checked) return selected.filter(value => value !== key);
  if (key === 'no_output_yet') return ['no_output_yet'];
  const next = selected.filter(value => value !== 'no_output_yet');
  return next.includes(key) ? next : [...next, key];
}
function validateConfidence(answers, errors) {
  if (!Number.isInteger(answers.confidence) || answers.confidence < 1 || answers.confidence > 5)
    errors.confidence = 'Select your confidence level.';
}
function validateRatings(answers, group, errors) {
  for (const d of domains) {
    const value = answers[group]?.[d.key];
    if (!isRating(value) && !(group === 'current' && value === 'N/A'))
      errors[`${group}_${d.key}`] = group === 'current' ? 'Choose or confirm a rating, or select Not applicable.' : 'Choose or confirm a rating from 1 to 10.';
  }
}
function validateParticipantEmail(answers, errors, requireEmail) {
  const entered = text(answers.participantEmail);
  if (!entered && requireEmail) errors.participantEmail = 'Enter your email address to continue.';
  else if (!entered && answers.courseFollowupPermission === true)
    errors.participantEmail = 'Enter a valid email address for course follow-up, or uncheck the permission to skip follow-up contact.';
  else if (entered && !validEmail(entered))
    errors.participantEmail = requireEmail ? 'Enter a valid email address.' : 'Enter a valid email address, or clear it and leave follow-up permission unchecked to skip this field.';
}
function validateDemographics(answers, errors) {
  const demographic = answers.demographics || {};
  for (const field of demographicFields) {
    if (text(demographic[field.key]) && !chosen(field.options, demographic[field.key]))
      errors[`demographic_${field.key}`] = 'Choose one of the listed options, or leave this question blank.';
  }
}
function validateCollaboration(answers, errors) {
  const collaboration = answers.collaboration || {};
  if (text(collaboration.interest) && !chosen(collaborationOptions, collaboration.interest))
    errors.collaboration_interest = 'Choose Yes, Maybe, or No, or leave this question blank.';
  if (['yes', 'maybe'].includes(collaboration.interest) && text(collaboration.email) && !validEmail(collaboration.email))
    errors.collaboration_email = 'Enter a valid email address, or clear it to leave this optional field blank.';
}
function validateOutputs(answers, errors) {
  const post = answers.post || {};
  const outputs = Array.isArray(post.outputs) ? post.outputs : [];
  if (!outputs.length) errors.post_outputs = 'Select at least one output, including No output yet if applicable.';
  else if (new Set(outputs).size !== outputs.length || outputs.some(key => !chosen(outputOptions, key)))
    errors.post_outputs = 'Choose from the listed outputs without selecting the same output twice.';
  else if (outputs.includes('no_output_yet') && outputs.length !== 1)
    errors.post_outputs = 'Select No output yet on its own.';
  if (outputs.includes('other') && !text(post.output_other)) errors.post_output_other = 'Please briefly describe your other output.';
  if (!chosen(outputStatusOptions, post.status)) errors.post_status = 'Select your output or project status, including Not applicable if needed.';
  if (!chosen(workModeOptions, post.work_mode)) errors.post_work_mode = 'Select how you worked, including Not applicable if needed.';
}
export function validateStep(answers, step, type = 'pre', requireEmail = REQUIRE_PARTICIPANT_EMAIL) {
  const errors = {};
  if (type === 'post') {
    if (step === 1) validateConfidence(answers, errors);
    if (step === 2) validateRatings(answers, 'future', errors);
    if (step === 3) validateOutputs(answers, errors);
    if (step === 4) { validateParticipantEmail(answers, errors, requireEmail); validateCollaboration(answers, errors); }
    return errors;
  }
  if (step === 1) {
    if (!experienceOptions.some(o => o[0] === answers.experience)) errors.experience = 'Select the experience that best describes you.';
    validateConfidence(answers, errors);
    if (!answers.tools.length) errors.tools = 'Select at least one option, including no recent use if applicable.';
    else if (answers.tools.length > 5 || new Set(answers.tools).size !== answers.tools.length || answers.tools.some(k => !toolOptions.some(o => o[0] === k))) errors.tools = 'Select up to five different tools.';
    else if (answers.tools.includes('none') && answers.tools.length !== 1) errors.tools = 'Select no recent use on its own.';
    if (answers.tools.includes('other') && !text(answers.other)) errors.other = 'Please specify the other AI tool.';
    if (!goalOptions.some(o => o[0] === answers.goal)) errors.goal = 'Select your higher-priority learning goal.';
  }
  if (step === 2 || step === 3) validateRatings(answers, step === 2 ? 'current' : 'future', errors);
  if (step === 5) { validateParticipantEmail(answers, errors, requireEmail); validateDemographics(answers, errors); }
  if (step === 6) validateCollaboration(answers, errors);
  return errors;
}
export function validateAll(answers, type = 'pre', requireEmail = REQUIRE_PARTICIPANT_EMAIL) {
  return Object.assign({}, ...(type === 'post' ? [1, 2, 3, 4] : [1, 2, 3, 5, 6]).map(step => validateStep(answers, step, type, requireEmail)));
}
export function endpointConfigured(endpoint) {
  return typeof endpoint === 'string' && /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint) && !/YOUR|PLACEHOLDER|FORM_ID/i.test(endpoint);
}
function optionText(options, key) {
  const option = options.find(o => o[0] === key);
  return option ? `${option[1]}${option[2] ? ': ' + option[2] : ''}` : '';
}
export function buildPayload(answers, metadata, type = 'pre', requireEmail = REQUIRE_PARTICIPANT_EMAIL) {
  if (Object.keys(validateAll(answers, type, requireEmail)).length) throw new Error('Complete the required answers and correct any entered optional values before submission.');
  const payload = {
    survey_version: surveyVersion(type),
    survey_type: type === 'post' ? 'post_course' : 'pre_course',
    timepoint: type === 'post' ? 'immediate_post_course' : 'pre_course',
    submission_id: metadata.id,
    submitted_at: metadata.timestamp,
    participant_email: normalizeParticipantEmail(answers.participantEmail),
    course_followup_contact_permission: answers.courseFollowupPermission === true && validEmail(answers.participantEmail),
    confidence: answers.confidence,
    confidence_label: confidenceOptions[answers.confidence - 1]
  };
  for (const d of domains) payload[`future_interest_${d.key}`] = answers.future[d.key];
  if (type === 'post') {
    const post = answers.post;
    Object.assign(payload, {
      hands_on_activity: text(post.activity),
      tangible_outputs: [...post.outputs],
      tangible_output_labels: post.outputs.map(key => optionText(outputOptions, key)),
      tangible_output_other: post.outputs.includes('other') ? text(post.output_other) : '',
      output_status: post.status, output_status_label: optionText(outputStatusOptions, post.status),
      work_mode: post.work_mode, work_mode_label: optionText(workModeOptions, post.work_mode),
      intended_next_steps: text(post.next_steps), remaining_support_needs: text(post.support_needs), course_feedback: text(post.feedback)
    });
  } else {
    Object.assign(payload, {
      ai_experience: optionText(experienceOptions, answers.experience),
      ai_experience_key: answers.experience,
      selected_tools: answers.tools.map(key => optionText(toolOptions, key)),
      other_tool: answers.tools.includes('other') ? text(answers.other) : '',
      primary_learning_goal: optionText(goalOptions, answers.goal), primary_learning_goal_key: answers.goal,
      practice_ai_wish: text(answers.practiceAiWish),
      project_description: text(answers.project), additional_comments: text(answers.comments)
    });
    for (const d of domains) payload[`current_use_${d.key}`] = answers.current[d.key];
    const demographic = answers.demographics || {};
    for (const field of demographicFields) {
      payload[`demographic_${field.key}`] = demographic[field.key] || '';
      if (field.otherKey) payload[`demographic_${field.otherKey}`] = demographic[field.key] === field.otherWhen ? text(demographic[field.otherKey]) : '';
    }
    // Canonical names plus legacy aliases for existing exports; these represent the same two variables.
    payload.practice_setting = payload.demographic_practice_setting;
    payload.practice_setting_other = payload.demographic_setting_other;
  }
  const collaboration = answers.collaboration || {};
  const active = ['yes', 'maybe'].includes(collaboration.interest);
  payload.collaboration_interest = collaboration.interest || '';
  payload.collaboration_contact_permission = active && collaboration.contact_permission === true;
  if (active) {
    payload.collaboration_contact_name = text(collaboration.name);
    payload.collaboration_contact_email = text(collaboration.email);
    payload.collaboration_project_idea = text(collaboration.project_idea);
    payload.collaboration_contribute = text(collaboration.contribute);
    payload.collaboration_seeking = text(collaboration.seeking);
  }
  return payload;
}
export async function submitSurvey(endpoint, payload, fetcher = globalThis.fetch, signal) {
  if (!endpointConfigured(endpoint)) throw new Error('Submission is not available yet. Your responses have not been sent.');
  const response = await fetcher(endpoint, { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal });
  if (!response.ok) {
    if (response.status === 429) throw new Error('Submission was not confirmed. Please wait a minute before trying again.');
    throw new Error('Submission was not confirmed. Please try again when you are ready.');
  }
  return true;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnswers } from '../model.js';
import { demographicFields, questions, practiceWishInstruction } from '../survey-data.js';
import { REQUIRE_PARTICIPANT_EMAIL } from '../config.js';
import {
  escapeHtml, participantEmailMarkup, demographicsMarkup, collaborationMarkup,
  collaborationDetailsMarkup, collaborationSummary, demographicSummary,
  outputControlsMarkup, outputsMarkup, outputSummary, emailSummary, practiceWishMarkup
} from '../sections.js';

function inputById(markup, id) {
  return [...markup.matchAll(/<input\b[^>]*>/g)].map(match => match[0]).find(tag => new RegExp(`\\bid="${id}"`).test(tag));
}
const attribute = (tag, name) => new RegExp(`\\s${name}(?:\\s|=|>)`).test(tag);
const unsafe = `"><img src=x onerror=alert(1)>&'`;

test('practice-wish template provides one optional labeled five-row question with italic helper text', () => {
  const markup = practiceWishMarkup(createAnswers());
  const textarea = markup.match(/<textarea\b[^>]*id="practice-ai-wish"[^>]*>/)?.[0];
  assert.ok(textarea);
  assert.match(textarea, /name="practice_ai_wish"/);
  assert.match(textarea, /rows="5"/);
  assert.equal(attribute(textarea, 'required'), false);
  assert.match(textarea, /aria-describedby="practice-ai-wish-hint"/);
  assert.equal([...markup.matchAll(/<label\b[^>]*for="practice-ai-wish"/g)].length, 1);
  assert.equal(markup.split(questions.practiceWish).length - 1, 1);
  assert.match(markup, /Question 5 · Optional/);
  assert.ok(markup.includes(`<em>${practiceWishInstruction}</em>`));
  assert.match(markup, /id="practice-ai-wish-hint"/);
  assert.match(markup, /<textarea[^>]*><\/textarea>/);
});

test('practice-wish text is escaped without losing multiline content or changing the answer', () => {
  const answers = createAnswers();
  answers.practiceAiWish = `First synthetic line\n\n${unsafe}`;
  const original = answers.practiceAiWish;
  const markup = practiceWishMarkup(answers);
  const content = markup.match(/<textarea\b[^>]*>([\s\S]*?)<\/textarea>/)?.[1];
  assert.equal(content, escapeHtml(original));
  assert.doesNotMatch(markup, /<img\b/);
  assert.equal(answers.practiceAiWish, original);
});

test('practice-setting controls use canonical names, stable label targets, optional blank default, and one choice control', () => {
  const answers = createAnswers();
  const markup = demographicsMarkup(answers, {});
  const setting = markup.match(/<select\b[^>]*id="demographic_practice_setting"[^>]*>[\s\S]*?<\/select>/)?.[0];
  assert.ok(setting);
  assert.match(setting, /name="practice_setting"/);
  assert.match(setting, /data-key="practice_setting"/);
  assert.equal(attribute(setting.match(/<select[^>]*>/)[0], 'required'), false);
  assert.match(setting, /<option value="">Skip this question<\/option>/);
  assert.doesNotMatch(setting, /\sselected(?:\s|>)/);
  assert.equal([...markup.matchAll(/<select\b[^>]*name="practice_setting"/g)].length, 1);
  assert.match(markup, /<label for="demographic_practice_setting">Which option best describes your current practice setting\?/);
  const other = inputById(markup, 'demographic_setting_other');
  assert.match(other, /name="practice_setting_other"/);
  assert.equal(attribute(other, 'required'), false);
  assert.match(markup, /<label for="demographic_setting_other">Other practice setting/);
  assert.match(markup, /id="demographic-extra-practice_setting" hidden/);
});

test('practice-setting review shows one selected choice and optional Other detail row, including blank and inactive cases', () => {
  const answers = createAnswers();
  const prompt = demographicFields.find(field => field.key === 'practice_setting').label;
  answers.demographics.practice_setting = 'other';
  let summary = demographicSummary(answers);
  assert.equal(summary.split(prompt).length - 1, 1);
  assert.match(summary, /<dd[^>]*>Other — please specify<\/dd>/);
  assert.match(summary, /<dt>Practice setting — Other details<\/dt><dd[^>]*>Not provided<\/dd>/);
  answers.demographics.setting_other = unsafe;
  summary = demographicSummary(answers);
  assert.ok(summary.includes(escapeHtml(unsafe)));
  assert.doesNotMatch(summary, /<img\b/);
  answers.demographics.practice_setting = 'private_practice';
  summary = demographicSummary(answers);
  assert.match(summary, /<dd[^>]*>Private practice<\/dd>/);
  assert.doesNotMatch(summary, /Practice setting — Other details|&lt;img/);
  answers.demographics.practice_setting = '';
  summary = demographicSummary(answers);
  assert.doesNotMatch(summary, /Practice setting — Other details|&lt;img/);
});

test('collaboration permission starts unchecked, stays optional, and reflects deliberate opt-in', () => {
  const answers = createAnswers();
  answers.collaboration.interest = 'yes';
  let markup = collaborationMarkup(answers, {});
  let checkbox = inputById(markup, 'contact-permission');
  assert.ok(checkbox);
  assert.equal(attribute(checkbox, 'checked'), false);
  assert.equal(attribute(checkbox, 'required'), false);
  assert.match(markup, /permission is only for direct contact/);
  assert.match(markup, /does not authorize sharing/);
  answers.collaboration.contact_permission = true;
  checkbox = inputById(collaborationMarkup(answers, {}), 'contact-permission');
  assert.equal(attribute(checkbox, 'checked'), true);
});

test('collaboration details are hidden for skip/No and available for Yes/Maybe without required fields', () => {
  const answers = createAnswers();
  for (const interest of ['', 'no', 'yes', 'maybe']) {
    answers.collaboration.interest = interest;
    const markup = collaborationMarkup(answers, {});
    const details = markup.match(/<div\b[^>]*id="collaboration-details"[^>]*>/)?.[0];
    assert.ok(details);
    assert.equal(attribute(details, 'hidden'), !['yes', 'maybe'].includes(interest));
    for (const input of markup.matchAll(/<(?:input|textarea)\b[^>]*>/g)) assert.equal(attribute(input[0], 'required'), false);
  }
});

test('demographic self-description and Other fields remain optional in both hidden and active states', () => {
  const answers = createAnswers();
  for (const field of demographicFields.filter(field => field.otherKey)) {
    let markup = demographicsMarkup(answers, {});
    let container = markup.match(new RegExp(`<div[^>]*id="demographic-extra-${field.key}"[^>]*>`))?.[0];
    assert.equal(attribute(container, 'hidden'), true);
    answers.demographics[field.key] = field.otherWhen;
    markup = demographicsMarkup(answers, {});
    container = markup.match(new RegExp(`<div[^>]*id="demographic-extra-${field.key}"[^>]*>`))?.[0];
    assert.equal(attribute(container, 'hidden'), false);
    const input = inputById(markup, `demographic_${field.otherKey}`);
    assert.ok(input);
    assert.equal(attribute(input, 'required'), false);
  }
  for (const select of demographicsMarkup(answers, {}).matchAll(/<select\b[^>]*>/g)) assert.equal(attribute(select[0], 'required'), false);
});

test('post participant email starts empty, reflects configurable requiredness, and never transfers a pre email', () => {
  const pre = createAnswers();
  const post = createAnswers('post');
  pre.participantEmail = 'PRE+LINK@example.org';
  const markup = participantEmailMarkup(post, {}, true);
  const input = inputById(markup, 'participantEmail');
  assert.match(input, /value=""/);
  assert.match(input, /type="email"/);
  assert.equal(attribute(input, 'required'), REQUIRE_PARTICIPANT_EMAIL);
  assert.doesNotMatch(markup, /generate-code|participantCode|PRE\+LINK@example\.org/);
  assert.match(markup, /pre-course/i);
  assert.match(markup, /email/i);
  assert.match(markup, /email identifies your responses/i);
  assert.match(markup, /Entering it does not give permission to contact you/i);
  const combined = collaborationMarkup(post, {}, true);
  assert.doesNotMatch(combined, /generate-code|participantCode|PRE\+LINK@example\.org/);
  assert.equal(post.participantEmail, '');
});

test('participant email display and validation feedback escape user text', () => {
  const answers = createAnswers();
  answers.participantEmail = unsafe;
  const markup = participantEmailMarkup(answers, { participantEmail: unsafe }, true);
  assert.doesNotMatch(markup, /<img\b/);
  assert.ok(markup.includes(escapeHtml(unsafe)));
  assert.match(inputById(markup, 'participantEmail'), /aria-invalid="true"/);
  const summary = emailSummary(answers);
  assert.doesNotMatch(summary, /<IMG\b/i);
  assert.ok(summary.toLowerCase().includes('&lt;img'));
});

test('course follow-up permission is unchecked by default and independent of collaboration permission', () => {
  const answers = createAnswers();
  let checkbox = inputById(participantEmailMarkup(answers, {}), 'course-followup-permission');
  assert.ok(checkbox);
  assert.equal(attribute(checkbox, 'checked'), false);
  assert.equal(attribute(checkbox, 'required'), false);
  answers.collaboration.interest = 'yes';
  answers.collaboration.contact_permission = true;
  checkbox = inputById(participantEmailMarkup(answers, {}), 'course-followup-permission');
  assert.equal(attribute(checkbox, 'checked'), false);
  answers.courseFollowupPermission = true;
  const markup = participantEmailMarkup(answers, {});
  checkbox = inputById(markup, 'course-followup-permission');
  assert.equal(attribute(checkbox, 'checked'), true);
  assert.equal(attribute(inputById(markup, 'participantEmail'), 'required'), true);
  assert.match(markup, /Required for follow-up|>Required</);
  answers.courseFollowupPermission = false;
  assert.equal(attribute(inputById(participantEmailMarkup(answers, {}), 'participantEmail'), 'required'), REQUIRE_PARTICIPANT_EMAIL);
});

test('contact, demographic, and post templates escape special text in attributes, textareas, errors, and review summaries', () => {
  const answers = createAnswers();
  Object.assign(answers.collaboration, { interest: 'yes', name: unsafe, email: unsafe, project_idea: unsafe, contribute: unsafe, seeking: unsafe });
  for (const field of demographicFields.filter(field => field.otherKey)) {
    answers.demographics[field.key] = field.otherWhen;
    answers.demographics[field.otherKey] = unsafe;
  }
  Object.assign(answers.post, { activity: unsafe, outputs: ['other'], output_other: unsafe, next_steps: unsafe, support_needs: unsafe, feedback: unsafe });
  const templates = [
    collaborationDetailsMarkup(answers, { collaboration_email: unsafe }), collaborationSummary(answers),
    demographicsMarkup(answers, {}), demographicSummary(answers), outputControlsMarkup(answers, { post_output_other: unsafe }),
    outputsMarkup(answers, {}), outputSummary(answers)
  ];
  for (const markup of templates) {
    assert.doesNotMatch(markup, /<img\b/);
    assert.ok(markup.includes(escapeHtml(unsafe)), 'escaped user text remains visible as literal text');
  }
});

test('No and skipped collaboration summaries omit stale private fields and contact permission', () => {
  const answers = createAnswers();
  Object.assign(answers.collaboration, {
    name: 'STALE_PRIVATE_NAME', email: 'stale-private@example.org', project_idea: 'STALE_PRIVATE_PROJECT',
    contribute: 'STALE_PRIVATE_CONTRIBUTION', seeking: 'STALE_PRIVATE_REQUEST', contact_permission: true
  });
  for (const interest of ['', 'no']) {
    answers.collaboration.interest = interest;
    const markup = collaborationSummary(answers);
    assert.doesNotMatch(markup, /STALE_PRIVATE_|stale-private@example\.org/);
    assert.match(markup, /Not given/);
    assert.doesNotMatch(markup, /<dd[^>]*>Given</);
  }
  answers.collaboration.interest = 'maybe';
  assert.match(collaborationSummary(answers), /STALE_PRIVATE_NAME/);
});

test('demographic and output summaries omit stale text after Other is deselected', () => {
  const answers = createAnswers();
  for (const field of demographicFields.filter(field => field.otherKey)) {
    answers.demographics[field.key] = 'prefer_not_to_answer';
    answers.demographics[field.otherKey] = 'STALE_OTHER_TEXT';
  }
  answers.post.outputs = ['prototype'];
  answers.post.output_other = 'STALE_OTHER_OUTPUT';
  assert.doesNotMatch(demographicSummary(answers), /STALE_OTHER_TEXT/);
  assert.doesNotMatch(outputSummary(answers), /STALE_OTHER_OUTPUT/);
});

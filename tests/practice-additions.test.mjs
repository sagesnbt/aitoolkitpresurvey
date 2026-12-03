import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnswers, validateAll, validateStep, buildPayload, submitSurvey } from '../model.js';
import {
  questions, practiceWishInstruction, demographicFields, domains,
  PRE_SURVEY_VERSION, POST_SURVEY_VERSION
} from '../survey-data.js';

const metadata = { id: 'synthetic-practice-additions-test', timestamp: '2026-12-03T18:00:00.000Z' };
function completed(type = 'pre') {
  const answers = createAnswers(type);
  answers.confidence = 3;
  for (const domain of domains) answers.future[domain.key] = 5;
  if (type === 'post') {
    answers.post.outputs = ['no_output_yet'];
    answers.post.status = 'not_applicable';
    answers.post.work_mode = 'not_applicable';
  } else {
    answers.experience = 'professional_use';
    answers.tools = ['chatgpt'];
    answers.goal = 'optimize_existing';
    for (const domain of domains) answers.current[domain.key] = 'N/A';
  }
  return answers;
}

test('practice-wish prompt and helper retain the requested wording exactly', () => {
  assert.equal(questions.practiceWish, 'What’s one thing in your practice you wish AI could take off your plate?');
  assert.equal(practiceWishInstruction, 'Think of something that makes you say, “There has to be a better way to do this.”');
  assert.equal(PRE_SURVEY_VERSION, 'ai-surgeons-pre-course-3.1');
  assert.equal(POST_SURVEY_VERSION, 'ai-surgeons-post-course-2.0');
});

test('practice wish and setting default blank and can both be skipped without changing required measures', () => {
  const answers = completed();
  assert.equal(answers.practiceAiWish, '');
  assert.equal(answers.demographics.practice_setting, '');
  assert.equal(answers.demographics.setting_other, '');
  assert.deepEqual(validateStep(answers, 1, 'pre', false), {});
  assert.deepEqual(validateStep(answers, 5, 'pre', false), {});
  assert.deepEqual(validateAll(answers, 'pre', false), {});
  const payload = buildPayload(answers, metadata, 'pre', false);
  assert.equal(payload.practice_ai_wish, '');
  assert.equal(payload.practice_setting, '');
  assert.equal(payload.practice_setting_other, '');
  assert.equal(payload.demographic_practice_setting, '');
  assert.equal(payload.demographic_setting_other, '');
});

test('practice wish is trimmed while preserving interior multiline content and the original answer', () => {
  const answers = completed();
  answers.practiceAiWish = '  A synthetic administrative task\n\nA second line with “quotes” & punctuation.\n  An indented line.  ';
  const original = answers.practiceAiWish;
  assert.deepEqual(validateAll(answers, 'pre', false), {});
  const payload = buildPayload(answers, metadata, 'pre', false);
  assert.equal(payload.practice_ai_wish, 'A synthetic administrative task\n\nA second line with “quotes” & punctuation.\n  An indented line.');
  assert.equal(answers.practiceAiWish, original);
  assert.equal(payload.project_description, '', 'the new prompt does not overwrite the original project question');
  assert.equal(payload.additional_comments, '', 'the new prompt does not overwrite original comments');
});

test('practice setting offers exactly the requested stable keys and labels with optional Other text', () => {
  const field = demographicFields.find(item => item.key === 'practice_setting');
  assert.equal(field.label, 'Which option best describes your current practice setting?');
  assert.equal(field.otherKey, 'setting_other');
  assert.equal(field.otherWhen, 'other');
  assert.deepEqual(field.options, [
    ['academic', 'Academic / university-based'], ['community', 'Community-based'], ['private_practice', 'Private practice'],
    ['mixed', 'Mixed practice settings'], ['other', 'Other — please specify'],
    ['not_in_clinical_practice', 'Not currently in clinical practice'], ['prefer_not_to_answer', 'Prefer not to answer']
  ]);
  const answers = completed();
  for (const [key] of field.options) {
    answers.demographics.practice_setting = key;
    assert.deepEqual(validateStep(answers, 5, 'pre', false), {}, `${key} accepts a blank optional Other description`);
  }
  answers.demographics.practice_setting = 'not_applicable';
  assert.ok(validateStep(answers, 5, 'pre', false).demographic_practice_setting, 'obsolete setting key is not silently recoded');
});

test('canonical setting fields mirror legacy aliases and suppress inactive Other text', () => {
  const answers = completed();
  const field = demographicFields.find(item => item.key === 'practice_setting');
  answers.demographics.setting_other = '  A synthetic setting\nwith a second line  ';
  for (const key of ['', ...field.options.map(option => option[0])]) {
    answers.demographics.practice_setting = key;
    const payload = buildPayload(answers, metadata, 'pre', false);
    const expectedOther = key === 'other' ? 'A synthetic setting\nwith a second line' : '';
    assert.equal(payload.practice_setting, key);
    assert.equal(payload.practice_setting, payload.demographic_practice_setting);
    assert.equal(payload.practice_setting_other, expectedOther);
    assert.equal(payload.practice_setting_other, payload.demographic_setting_other);
  }
});

test('post payload excludes all new pre-only fields even with stale pre answers, and new answers remain independent', () => {
  const pre = completed();
  const post = completed('post');
  pre.practiceAiWish = 'PRE_ONLY_WISH';
  pre.demographics.practice_setting = 'private_practice';
  pre.demographics.setting_other = 'PRE_ONLY_SETTING';
  assert.equal(post.practiceAiWish, '');
  assert.equal(post.demographics.practice_setting, '');
  post.practiceAiWish = 'STALE_PRE_TEXT';
  post.demographics.practice_setting = 'unconfigured_pre_value';
  post.demographics.setting_other = 'STALE_PRE_SETTING';
  const payload = buildPayload(post, metadata, 'post', false);
  for (const key of ['practice_ai_wish', 'practice_setting', 'practice_setting_other', 'demographic_practice_setting', 'demographic_setting_other']) assert.equal(key in payload, false);
  assert.equal(JSON.stringify(payload).includes('STALE_PRE_'), false);
  assert.equal(payload.survey_version, 'ai-surgeons-post-course-2.0');
  assert.equal(pre.practiceAiWish, 'PRE_ONLY_WISH');
});

test('mocked submission sends multiline practice text and exact aliases in one JSON request, preserving answers on failure', async () => {
  const answers = completed();
  answers.practiceAiWish = 'First synthetic line\nSecond synthetic line';
  answers.demographics.practice_setting = 'other';
  answers.demographics.setting_other = '  Synthetic setting  ';
  const original = structuredClone(answers);
  const payload = buildPayload(answers, metadata, 'pre', false);
  const endpoint = 'https://formspree.io/f/abcdefgh';
  let requests = 0;
  const fetcher = async (url, options) => {
    requests++;
    assert.equal(url, endpoint);
    const submitted = JSON.parse(options.body);
    assert.equal(submitted.practice_ai_wish, answers.practiceAiWish);
    assert.equal(submitted.practice_setting, 'other');
    assert.equal(submitted.practice_setting_other, 'Synthetic setting');
    assert.equal(submitted.demographic_practice_setting, submitted.practice_setting);
    assert.equal(submitted.demographic_setting_other, submitted.practice_setting_other);
    return { ok: requests === 2, status: requests === 1 ? 503 : 200 };
  };
  await assert.rejects(submitSurvey(endpoint, payload, fetcher), /not confirmed/i);
  assert.equal(requests, 1);
  assert.deepEqual(answers, original);
  assert.equal(await submitSurvey(endpoint, payload, fetcher), true);
  assert.equal(requests, 2);
  assert.deepEqual(answers, original);
});

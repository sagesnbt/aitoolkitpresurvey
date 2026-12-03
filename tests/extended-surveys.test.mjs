import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAnswers, validateStep as validateStepModel, validateAll as validateAllModel, buildPayload as buildPayloadModel, toggleOutput,
  normalizeParticipantEmail, validEmail, submitSurvey
} from '../model.js';
import { REQUIRE_PARTICIPANT_EMAIL } from '../config.js';
import {
  domains, demographicFields, confidenceOptions, outputOptions, outputStatusOptions, workModeOptions,
  PRE_SURVEY_VERSION, POST_SURVEY_VERSION, SURVEY_VERSION, surveyVersion
} from '../survey-data.js';

const metadata = { id: 'synthetic-evaluation-test', timestamp: '2026-12-03T15:00:00.000Z' };
const endpoint = 'https://formspree.io/f/abcdefgh';
// Set requiredness explicitly so optional-branch tests remain valid if the maintainer changes the default.
const validateStep = (answers, step, type = 'pre', required = false) => validateStepModel(answers, step, type, required);
const validateAll = (answers, type = 'pre', required = false) => validateAllModel(answers, type, required);
const buildPayload = (answers, meta, type = 'pre', required = false) => buildPayloadModel(answers, meta, type, required);
function complete(type = 'pre') {
  const answers = createAnswers(type);
  answers.confidence = 3;
  for (const domain of domains) answers.future[domain.key] = 5;
  if (type === 'post') {
    answers.post.outputs = ['no_output_yet'];
    answers.post.status = 'not_applicable';
    answers.post.work_mode = 'not_applicable';
  } else {
    answers.experience = 'everyday_use';
    answers.tools = ['chatgpt'];
    answers.goal = 'optimize_existing';
    for (const domain of domains) answers.current[domain.key] = 'N/A';
  }
  return answers;
}

test('all added pre-course sections are skippable and retain original requiredness', () => {
  const answers = complete();
  for (const step of [4, 5, 6]) assert.deepEqual(validateStep(answers, step), {});
  assert.deepEqual(validateAll(answers), {});
  const payload = buildPayload(answers, metadata);
  assert.equal(payload.participant_email, '');
  assert.equal(payload.course_followup_contact_permission, false);
  assert.equal('participant_code' in payload, false);
  assert.equal(payload.collaboration_interest, '');
  assert.equal(payload.collaboration_contact_permission, false);
  for (const field of demographicFields) assert.equal(payload[`demographic_${field.key}`], '');
  assert.equal(Object.keys(payload).some(key => key.startsWith('collaboration_contact_') && key !== 'collaboration_contact_permission'), false);
  answers.confidence = null;
  assert.ok(validateAll(answers).confidence);
});

test('configured demographic choices validate only when answered; all conditional descriptions remain optional', () => {
  const answers = complete();
  for (const field of demographicFields) {
    for (const [key] of field.options) {
      answers.demographics[field.key] = key;
      assert.deepEqual(validateStep(answers, 5), {}, `${field.key} accepts configured ${key} without extra text`);
    }
    answers.demographics[field.key] = 'not_a_configured_choice';
    assert.ok(validateStep(answers, 5)[`demographic_${field.key}`]);
    answers.demographics[field.key] = '';
  }
  assert.deepEqual(validateStep(answers, 5), {});
});

test('demographic payload includes selected keys and only active self-description or Other text', () => {
  const answers = complete();
  for (const field of demographicFields.filter(field => field.otherKey)) {
    answers.demographics[field.key] = field.otherWhen;
    answers.demographics[field.otherKey] = '  Synthetic optional description  ';
  }
  let payload = buildPayload(answers, metadata);
  for (const field of demographicFields.filter(field => field.otherKey)) {
    assert.equal(payload[`demographic_${field.key}`], field.otherWhen);
    assert.equal(payload[`demographic_${field.otherKey}`], 'Synthetic optional description');
    answers.demographics[field.key] = 'prefer_not_to_answer';
  }
  answers.demographics.employer = 'This extra identifying property must not be serialized';
  payload = buildPayload(answers, metadata);
  for (const field of demographicFields.filter(field => field.otherKey)) assert.equal(payload[`demographic_${field.otherKey}`], '');
  assert.equal('demographic_employer' in payload, false);
  assert.equal(JSON.stringify(payload).includes('extra identifying property'), false);
});

test('participant email normalization trims and lowercases without alias guessing, plus stripping, or dot removal', () => {
  assert.equal(normalizeParticipantEmail('  A.Name+Study@Example.ORG  '), 'a.name+study@example.org');
  assert.equal(normalizeParticipantEmail('a.name@example.org'), 'a.name@example.org');
  assert.notEqual(normalizeParticipantEmail('a.name+study@example.org'), normalizeParticipantEmail('aname@example.org'));
  assert.equal(normalizeParticipantEmail(''), '');
  const pre = complete();
  const post = complete('post');
  pre.participantEmail = ' A.Name+Study@Example.ORG ';
  post.participantEmail = 'a.name+study@example.org';
  assert.equal(buildPayload(pre, metadata).participant_email, buildPayload(post, metadata, 'post').participant_email);
  assert.equal('participantCode' in pre, false);
  assert.equal('participant_code' in buildPayload(pre, metadata), false);
});

test('optional and required email branches validate both timepoints, including the configured default', () => {
  for (const type of ['pre', 'post']) {
    const answers = complete(type);
    const step = type === 'post' ? 4 : 5;
    assert.deepEqual(validateStep(answers, step, type, false), {});
    assert.ok(validateStep(answers, step, type, true).participantEmail);
    assert.ok(validateAll(answers, type, true).participantEmail);
    assert.throws(() => buildPayload(answers, metadata, type, true), /required answers/i);
    assert.equal(Boolean(validateAllModel(answers, type).participantEmail), REQUIRE_PARTICIPANT_EMAIL);
    for (const invalid of ['not-an-email', 'a b@example.org', '<a>@example.org', 'a@b..org']) {
      answers.participantEmail = invalid;
      for (const required of [false, true]) {
        assert.ok(validateStep(answers, step, type, required).participantEmail);
        assert.throws(() => buildPayload(answers, metadata, type, required), /correct any entered optional values/i);
      }
    }
    answers.participantEmail = ' A.Name+Study@Example.ORG ';
    assert.deepEqual(validateAll(answers, type, true), {});
    assert.equal(buildPayload(answers, metadata, type, true).participant_email, 'a.name+study@example.org');
  }
});

test('course follow-up requires a valid matching email and separate explicit permission, independent of collaboration', () => {
  for (const type of ['pre', 'post']) {
    const answers = complete(type);
    assert.equal(answers.courseFollowupPermission, false);
    assert.equal(buildPayload(answers, metadata, type).course_followup_contact_permission, false);
    answers.courseFollowupPermission = true;
    assert.match(validateAll(answers, type).participantEmail, /uncheck the permission/i);
    assert.throws(() => buildPayload(answers, metadata, type), /required answers/i);
    answers.participantEmail = 'MATCHING+STUDY@example.org';
    let payload = buildPayload(answers, metadata, type);
    assert.equal(payload.course_followup_contact_permission, true);
    assert.equal(payload.collaboration_contact_permission, false);
    assert.equal('collaboration_contact_email' in payload, false, 'matching email does not autofill collaboration contact');
    answers.courseFollowupPermission = false;
    answers.collaboration.interest = 'yes';
    answers.collaboration.email = 'separate-project@example.org';
    answers.collaboration.contact_permission = true;
    payload = buildPayload(answers, metadata, type);
    assert.equal(payload.participant_email, 'matching+study@example.org');
    assert.equal(payload.collaboration_contact_email, 'separate-project@example.org');
    assert.equal(payload.course_followup_contact_permission, false);
    assert.equal(payload.collaboration_contact_permission, true);
    answers.courseFollowupPermission = 'true';
    assert.equal(buildPayload(answers, metadata, type).course_followup_contact_permission, false, 'string values never imply consent');
  }
});

test('email validation follows browser-like syntax, accepts plus tags and single-label domains', () => {
  for (const address of ['a@b', 'surgeon+project@example.education', "o'connor@example.org", '  a.b@example.org  ']) {
    assert.equal(validEmail(address), true, address);
  }
  for (const address of ['', 'example.org', 'a@@example.org', 'a b@example.org', 'a@b..org', '<a>@example.org', '(a)@example.org', 'a@-example.org']) {
    assert.equal(validEmail(address), false, address);
  }
});

test('Yes and Maybe collaboration require no details or contact permission; entered active email must be valid', () => {
  for (const type of ['pre', 'post']) {
    const step = type === 'post' ? 4 : 6;
    for (const interest of ['yes', 'maybe']) {
      const answers = complete(type);
      answers.collaboration.interest = interest;
      assert.deepEqual(validateStep(answers, step, type), {});
      const payload = buildPayload(answers, metadata, type);
      assert.equal(payload.collaboration_interest, interest);
      assert.equal(payload.collaboration_contact_name, '');
      assert.equal(payload.collaboration_contact_email, '');
      assert.equal(payload.collaboration_contact_permission, false);
      answers.collaboration.email = 'invalid address';
      assert.ok(validateStep(answers, step, type).collaboration_email);
      answers.collaboration.email = '';
      assert.deepEqual(validateStep(answers, step, type), {});
      answers.collaboration.contact_permission = true;
      assert.deepEqual(validateStep(answers, step, type), {}, 'permission does not force any contact field');
    }
  }
});

test('skipped or No collaboration suppresses stale contact/project fields and permission in both payloads', () => {
  for (const type of ['pre', 'post']) {
    for (const interest of ['', 'no']) {
      const answers = complete(type);
      Object.assign(answers.collaboration, {
        interest, name: 'Synthetic test contact', email: '<invalid>', project_idea: 'Private synthetic project',
        contribute: 'Synthetic contribution', seeking: 'Synthetic request', contact_permission: true
      });
      assert.deepEqual(validateAll(answers, type), {});
      const payload = buildPayload(answers, metadata, type);
      assert.equal(payload.collaboration_interest, interest);
      assert.equal(payload.collaboration_contact_permission, false);
      for (const key of ['contact_name', 'contact_email', 'project_idea', 'contribute', 'seeking']) assert.equal(`collaboration_${key}` in payload, false);
      assert.equal(JSON.stringify(payload).includes('Synthetic test contact'), false);
      assert.equal(JSON.stringify(payload).includes('Private synthetic project'), false);
    }
  }
});

test('active collaboration fields stay separately prefixed and do not become participant matching keys', () => {
  const answers = complete();
  Object.assign(answers.collaboration, {
    interest: 'maybe', name: ' Synthetic Person ', email: ' person@example.org ',
    project_idea: ' Synthetic project ', contribute: ' Education ', seeking: ' Analysis ', contact_permission: false
  });
  const payload = buildPayload(answers, metadata);
  assert.equal(payload.participant_email, '');
  assert.equal(payload.collaboration_contact_name, 'Synthetic Person');
  assert.equal(payload.collaboration_contact_email, 'person@example.org');
  assert.equal(payload.collaboration_project_idea, 'Synthetic project');
  assert.equal(payload.collaboration_contribute, 'Education');
  assert.equal(payload.collaboration_seeking, 'Analysis');
  assert.equal(payload.collaboration_contact_permission, false, 'providing details does not opt in to contact');
  assert.equal('name' in payload, false);
  assert.equal('email' in payload, false);
});

test('post-course survey requires confidence, independent future ratings, and outputs/status/work mode only', () => {
  const answers = createAnswers('post');
  assert.deepEqual(Object.keys(validateStep(answers, 1, 'post')), ['confidence']);
  assert.equal(Object.keys(validateStep(answers, 2, 'post')).length, 5);
  assert.deepEqual(Object.keys(validateStep(answers, 3, 'post')).sort(), ['post_outputs', 'post_status', 'post_work_mode']);
  assert.deepEqual(validateStep(answers, 4, 'post'), {});
  const completed = complete('post');
  assert.deepEqual(validateAll(completed, 'post'), {});
  assert.equal(completed.experience, null);
  assert.deepEqual(completed.tools, []);
  assert.equal(completed.goal, null);
  assert.ok(Object.values(completed.current).every(value => value === null));
  assert.equal(completed.post.activity, '');
  assert.equal(completed.post.feedback, '');
  completed.future.research = 'N/A';
  assert.ok(validateAll(completed, 'post').future_research);
});

test('No output yet is exclusive while tangible output types support multiple independent selections', () => {
  assert.deepEqual(toggleOutput(['prototype', 'analysis'], 'no_output_yet', true), ['no_output_yet']);
  assert.deepEqual(toggleOutput(['no_output_yet'], 'prototype', true), ['prototype']);
  assert.deepEqual(toggleOutput(['prototype'], 'analysis', true), ['prototype', 'analysis']);
  assert.deepEqual(toggleOutput(['prototype'], 'prototype', true), ['prototype']);
  assert.deepEqual(toggleOutput(['prototype', 'analysis'], 'prototype', false), ['analysis']);
  const answers = complete('post');
  for (const invalid of [['no_output_yet', 'prototype'], ['prototype', 'prototype'], ['unknown']]) {
    answers.post.outputs = invalid;
    assert.ok(validateStep(answers, 3, 'post').post_outputs);
  }
  answers.post.outputs = ['other'];
  assert.ok(validateStep(answers, 3, 'post').post_output_other);
  answers.post.output_other = '  A synthetic output  ';
  assert.deepEqual(validateStep(answers, 3, 'post'), {});
});

test('all configured output types, statuses, and work modes validate without inferred outcome scores', () => {
  const answers = complete('post');
  for (const [key] of outputOptions) {
    answers.post.outputs = [key];
    answers.post.output_other = key === 'other' ? 'Another output' : '';
    assert.deepEqual(validateStep(answers, 3, 'post'), {});
  }
  for (const [key] of outputStatusOptions) {
    answers.post.status = key;
    assert.deepEqual(validateStep(answers, 3, 'post'), {});
  }
  for (const [key] of workModeOptions) {
    answers.post.work_mode = key;
    assert.deepEqual(validateStep(answers, 3, 'post'), {});
  }
  answers.post.status = 'unconfigured';
  answers.post.work_mode = 'unconfigured';
  assert.ok(validateStep(answers, 3, 'post').post_status);
  assert.ok(validateStep(answers, 3, 'post').post_work_mode);
});

test('post payload repeats confidence and interest field names while excluding all baseline current-use/demographic fields', () => {
  const answers = complete('post');
  answers.current.research = 10;
  answers.experience = 'independent_building';
  answers.demographics.gender = 'invalid stale baseline choice';
  answers.demographics.gender_description = 'Baseline-only text';
  answers.participantEmail = ' LINKED+PROJECT@Example.org ';
  Object.assign(answers.post, {
    activity: '  Build an educational tool  ', outputs: ['prototype', 'other'], output_other: '  Workflow sketch  ',
    status: 'working_prototype', work_mode: 'collaborative', next_steps: '  Refine  ', support_needs: '  Feedback  ', feedback: '  Useful  '
  });
  const original = structuredClone(answers);
  const payload = buildPayload(answers, metadata, 'post');
  assert.equal(payload.survey_version, POST_SURVEY_VERSION);
  assert.equal(payload.survey_type, 'post_course');
  assert.equal(payload.timepoint, 'immediate_post_course');
  assert.equal(payload.participant_email, 'linked+project@example.org');
  assert.equal(payload.confidence, 3);
  assert.equal(payload.confidence_label, confidenceOptions[2]);
  assert.equal(payload.hands_on_activity, 'Build an educational tool');
  assert.deepEqual(payload.tangible_outputs, ['prototype', 'other']);
  assert.deepEqual(payload.tangible_output_labels, ['Prototype', 'Other']);
  assert.equal(payload.tangible_output_other, 'Workflow sketch');
  assert.equal(payload.output_status, 'working_prototype');
  assert.equal(payload.output_status_label, 'Working prototype');
  assert.equal(payload.work_mode, 'collaborative');
  assert.equal(payload.intended_next_steps, 'Refine');
  assert.equal(payload.remaining_support_needs, 'Feedback');
  assert.equal(payload.course_feedback, 'Useful');
  for (const domain of domains) assert.equal(payload[`future_interest_${domain.key}`], 5);
  assert.equal(Object.keys(payload).some(key => /^(current_use_|demographic_|ai_experience|selected_tools|primary_learning_goal)/.test(key)), false);
  assert.equal(Object.keys(payload).some(key => /score|improvement|competence|matched/i.test(key)), false);
  assert.deepEqual(answers, original);
  payload.tangible_outputs.push('analysis');
  assert.deepEqual(answers.post.outputs, ['prototype', 'other'], 'payload arrays cannot mutate answers');
});

test('pre and post answers have independent emails, follow-up permission, nested contacts, and ratings', () => {
  const pre = createAnswers();
  const post = createAnswers('post');
  pre.participantEmail = 'private+matching@example.org';
  pre.courseFollowupPermission = true;
  pre.demographics.age_range = '30_39';
  pre.collaboration.email = 'test@example.org';
  pre.post.outputs.push('prototype');
  pre.future.research = 10;
  assert.equal(post.participantEmail, '');
  assert.equal(post.courseFollowupPermission, false);
  assert.equal(post.demographics.age_range, '');
  assert.equal(post.collaboration.email, '');
  assert.deepEqual(post.post.outputs, []);
  assert.equal(post.future.research, null);
});

test('survey metadata distinguishes timepoints and leaves skipped email blank without guessing matches', () => {
  assert.equal(SURVEY_VERSION, PRE_SURVEY_VERSION);
  assert.equal(surveyVersion(), PRE_SURVEY_VERSION);
  assert.equal(surveyVersion('post'), POST_SURVEY_VERSION);
  for (const type of ['pre', 'post']) {
    const payload = buildPayload(complete(type), metadata, type);
    assert.equal(payload.submission_id, metadata.id);
    assert.equal(payload.submitted_at, metadata.timestamp);
    assert.equal(payload.participant_email, '');
    assert.equal('participant_code' in payload, false);
    assert.equal(payload.course_followup_contact_permission, false);
    assert.equal(payload.survey_type, `${type}_course`);
    assert.equal(payload.timepoint, type === 'post' ? 'immediate_post_course' : 'pre_course');
  }
});

test('post mocked success/failure uses one explicit dispatch, preserves private answers, and permits deliberate retry', async () => {
  const answers = complete('post');
  answers.collaboration.interest = 'yes';
  answers.collaboration.email = 'synthetic@example.org';
  answers.participantEmail = 'linkage+study@example.org';
  answers.courseFollowupPermission = true;
  const original = structuredClone(answers);
  const payload = buildPayload(answers, metadata, 'post');
  let calls = 0;
  const fetcher = async (url, request) => {
    calls++;
    assert.equal(url, endpoint, 'response data is not placed in the URL');
    assert.deepEqual(JSON.parse(request.body), payload);
    return { ok: calls > 1, status: calls === 1 ? 503 : 200 };
  };
  await assert.rejects(submitSurvey(endpoint, payload, fetcher), /not confirmed/i);
  assert.equal(calls, 1);
  assert.deepEqual(answers, original);
  assert.equal(await submitSurvey(endpoint, payload, fetcher), true);
  assert.equal(calls, 2);
  assert.deepEqual(answers, original);
});

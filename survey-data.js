export const PRE_SURVEY_VERSION = 'ai-surgeons-pre-course-3.1';
export const POST_SURVEY_VERSION = 'ai-surgeons-post-course-2.0';
export const SURVEY_VERSION = PRE_SURVEY_VERSION;
export const surveyVersion = (type = 'pre') => type === 'post' ? POST_SURVEY_VERSION : PRE_SURVEY_VERSION;
export const COURSE_TITLE = 'Building Your AI Toolkit: A Hands-On AI Course for Surgeons';
export const COURSE_URL = 'https://www.sages.org/course-info/?courseID=97';

export const experienceOptions = [
  ['everyday_use', '1 — Everyday use', 'I use AI tools such as ChatGPT, Gemini, or Claude for questions, brainstorming, or drafting text.'],
  ['professional_use', '2 — Professional use', 'I use AI for professional tasks, such as preparing educational materials, organizing information, or drafting documents.'],
  ['building_with_guidance', '3 — Building with guidance', 'I use AI to write or modify code, analyze data, or create simple automations, but I need guidance.'],
  ['independent_building', '4 — Independent building and troubleshooting', 'I can independently build, test, and troubleshoot AI-assisted code or automations for my needs.'],
  ['not_yet_used', 'I have not yet used AI tools.', '(Outside the experience scale.)']
];
export const confidenceOptions = ['Not at all confident', 'Slightly confident', 'Moderately confident', 'Very confident', 'Extremely confident'];
export const toolOptions = [
  ['chatgpt', 'ChatGPT'], ['claude', 'Claude'], ['gemini', 'Google Gemini'],
  ['microsoft_copilot', 'Microsoft Copilot'], ['github_copilot', 'GitHub Copilot'],
  ['cursor', 'Cursor'], ['openevidence', 'OpenEvidence'], ['doximity', 'Doximity’s AI tools'],
  ['institution_specific', 'Institution-specific AI tools, including those integrated into your electronic medical record (EMR)'],
  ['other', 'Other — please specify'],
  ['none', 'I have not used AI tools in the past 30 days. (Select this option only.)']
];
export const goalOptions = [
  ['optimize_existing', 'Optimize existing tools', 'Learn to use available AI tools more effectively in clinical practice and professional work.'],
  ['explore_build', 'Explore and build new tools', 'Learn basic coding and AI development to create tools, agents, or models and explore new research applications.']
];
export const domains = [
  { key: 'surgical_intraoperative', name: 'Surgical and intraoperative work', short: 'Surgical', color: '#648274', pale: '#e6eee7', examples: 'Surgical planning, surgical video analysis, intraoperative decision support' },
  { key: 'clinical_outside_or', name: 'Clinical work outside the OR', short: 'Clinical', color: '#69869b', pale: '#e7edf2', examples: 'Documentation, billing and coding; reviewing your own outcomes or performance; institutional quality improvement' },
  { key: 'research', name: 'Research', short: 'Research', color: '#9280a6', pale: '#eee9f3', examples: 'Literature review, data management and analysis, scientific writing' },
  { key: 'education_communication', name: 'Education and communication', short: 'Education', color: '#b58a68', pale: '#f4e9de', examples: 'Teaching materials, presentations, patient education, email, professional communications, social media' },
  { key: 'entrepreneurship', name: 'Entrepreneurship and new ventures', short: 'Ventures', color: '#ac7a85', pale: '#f2e6e9', examples: 'Developing apps, businesses, AI agents, or websites' }
];
export const questions = {
  experience: 'Which statement best describes your current experience using AI?',
  confidence: 'How confident are you in your ability to use AI tools effectively for professional tasks?',
  tools: 'Which AI tools have you used most frequently recently, for personal or professional purposes?',
  goal: 'Which learning goal is your higher priority for this course?',
  practiceWish: 'What’s one thing in your practice you wish AI could take off your plate?',
  current: 'How frequently have you used AI in each of the following areas?',
  future: 'How interested are you in learning to use or build AI tools in each of the following areas?',
  project: 'Have you used or developed an AI tool, project, or workflow that you are proud of or that others could learn from?',
  comments: 'What else would you like the course directors to know?'
};
export const projectInstruction = 'Optional. Briefly describe the problem you addressed, what you created or implemented, and any results. Please indicate whether you would be interested in sharing it during the course.';
export const commentsInstruction = 'Optional. Please share any additional learning goals, topics you would like covered, or needs that would help you participate fully.';
export const practiceWishInstruction = 'Think of something that makes you say, “There has to be a better way to do this.”';
export const profileExplanation = 'These profiles show your current use and future learning interests. They are not a skills assessment or a measured post-course outcome.';

// Proposed additions for course-director review. Original eight questions above are unchanged.
export const demographicFields = [
  { key: 'age_range', label: 'What is your age range?', options: [
    ['under_30', 'Under 30'], ['30_39', '30–39'], ['40_49', '40–49'], ['50_59', '50–59'],
    ['60_69', '60–69'], ['70_plus', '70 or older'], ['prefer_not_to_answer', 'Prefer not to answer']
  ] },
  { key: 'gender', label: 'How do you describe your gender?', otherKey: 'gender_description', otherWhen: 'self_describe', options: [
    ['woman', 'Woman'], ['man', 'Man'], ['nonbinary', 'Nonbinary'], ['self_describe', 'Prefer to self-describe'],
    ['prefer_not_to_answer', 'Prefer not to answer']
  ] },
  { key: 'professional_role', label: 'What is your current professional role or training stage?', otherKey: 'role_other', otherWhen: 'other', options: [
    ['resident', 'Resident'], ['fellow', 'Fellow'], ['attending_surgeon', 'Attending surgeon'],
    ['medical_student', 'Medical student'], ['retired_surgeon', 'Retired surgeon'], ['other', 'Other'],
    ['prefer_not_to_answer', 'Prefer not to answer']
  ] },
  { key: 'practice_years', label: 'How many years have you been in independent surgical practice?', options: [
    ['still_in_training', 'Still in training'], ['under_5', 'Fewer than 5 years'], ['5_9', '5–9 years'],
    ['10_19', '10–19 years'], ['20_29', '20–29 years'], ['30_plus', '30 or more years'],
    ['not_applicable', 'Not applicable'], ['prefer_not_to_answer', 'Prefer not to answer']
  ] },
  { key: 'surgical_specialty', label: 'What is your surgical specialty or subspecialty?', otherKey: 'specialty_other', otherWhen: 'other', options: [
    ['general_surgery', 'General surgery'], ['minimally_invasive_bariatric', 'Minimally invasive or bariatric surgery'],
    ['colorectal', 'Colorectal surgery'], ['surgical_oncology', 'Surgical oncology'],
    ['breast_endocrine', 'Breast or endocrine surgery'], ['cardiothoracic', 'Cardiothoracic surgery'],
    ['vascular', 'Vascular surgery'], ['pediatric', 'Pediatric surgery'], ['transplant', 'Transplant surgery'],
    ['trauma_acute_care', 'Trauma or acute care surgery'], ['urology', 'Urology'],
    ['orthopaedic', 'Orthopaedic surgery'], ['neurosurgery', 'Neurosurgery'], ['plastic', 'Plastic surgery'],
    ['otolaryngology', 'Otolaryngology'], ['other', 'Other'], ['not_yet_specialized', 'Not yet specialized'],
    ['prefer_not_to_answer', 'Prefer not to answer']
  ] },
  { key: 'practice_setting', label: 'Which option best describes your current practice setting?', otherKey: 'setting_other', otherWhen: 'other', options: [
    ['academic', 'Academic / university-based'], ['community', 'Community-based'], ['private_practice', 'Private practice'],
    ['mixed', 'Mixed practice settings'], ['other', 'Other — please specify'],
    ['not_in_clinical_practice', 'Not currently in clinical practice'], ['prefer_not_to_answer', 'Prefer not to answer']
  ] }
];
export const collaborationOptions = [['yes', 'Yes'], ['maybe', 'Maybe'], ['no', 'No']];
export const outputOptions = [
  ['prototype', 'Prototype'], ['automation', 'Automation'], ['analysis', 'Analysis'],
  ['educational_resource', 'Educational resource'], ['project_plan', 'Project plan'],
  ['other', 'Other'], ['no_output_yet', 'No output yet (select this option only)']
];
export const outputStatusOptions = [
  ['planned', 'Planned'], ['started', 'Started'], ['working_prototype', 'Working prototype'],
  ['usable_output', 'Usable output'], ['no_output_yet', 'No output yet'], ['not_applicable', 'Not applicable']
];
export const workModeOptions = [
  ['individual', 'Individual'], ['collaborative', 'Collaborative'], ['both', 'Both individual and collaborative'],
  ['not_applicable', 'Not applicable — I did not undertake hands-on work']
];
export const postQuestions = {
  activity: 'What hands-on activity or project did you undertake during the course?',
  outputs: 'What tangible outputs did you create during the course?',
  output_other: 'Other output — please describe',
  status: 'What is the current status of your course output or project?',
  work_mode: 'Was your hands-on work individual or collaborative?',
  next_steps: 'What are your intended next steps after the course?',
  support_needs: 'What support, skills, or resources would help you take those next steps?',
  feedback: 'What feedback would you like to share about the course?'
};

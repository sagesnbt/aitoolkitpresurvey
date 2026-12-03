// Public Formspree endpoint for THIS standalone survey; not a secret.
export const FORMSPREE_ENDPOINT = "https://formspree.io/f/xdayvvdl";
// Compatibility alias used by the shared application module.
export const POST_FORMSPREE_ENDPOINT = FORMSPREE_ENDPOINT;

// Optional email, as requested. Keep consistent across both projects.
export const REQUIRE_PARTICIPANT_EMAIL = false;

// Optional full HTTPS URL of the other survey after it is published.
// Blank hides the link; this project works independently.
export const OTHER_SURVEY_URL = "";

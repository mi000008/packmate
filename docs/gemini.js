// Connects to Gemini through Firebase AI Logic. The chatbot and the packing agent both use it.
import { firebaseConfig, recaptchaSiteKey } from "./config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1";

export async function readFile(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.text();
}

// Returns the Firebase AI toolkit (sdk) and the open connection (ai).
export async function connectGemini() {
  const [{ initializeApp }, appCheck, sdk] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-app-check.js`),
    import(`${SDK}/firebase-ai.js`),
  ]);
  const app = initializeApp(firebaseConfig);
  const protection = appCheck.initializeAppCheck(app, {
    provider: new appCheck.ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
  // Ask for the permission now, so a problem with App Check shows its real reason.
  await withTimeLimit(appCheck.getToken(protection));
  return { sdk, ai: sdk.getAI(app, { backend: new sdk.GoogleAIBackend() }) };
}

// Stops waiting after some seconds, so the user is never stuck.
export function withTimeLimit(promise, seconds = 20) {
  const limit = new Promise((_, reject) => {
    setTimeout(() => reject(Object.assign(new Error("The AI took too long"), { code: "too-slow" })), seconds * 1000);
  });
  return Promise.race([promise, limit]);
}

// True when trying again will not help: no quota left, or the AI is not available.
export function isUnavailable(error) {
  const { code = "" } = error;
  if (code.startsWith("appCheck/")) return !["appCheck/recaptcha-error", "appCheck/fetch-network-error"].includes(code);
  return [401, 403, 404, 429].includes(statusOf(error)) || code === "api-not-enabled" || code === "too-slow";
}

function statusOf(error) {
  return error.customErrorData?.status ?? error.customData?.httpStatus;
}

// A short code that explains why the AI did not answer, such as "fetch-error 401".
export function reasonFor(error) {
  return [error.code ?? error.name, statusOf(error)].filter(Boolean).join(" ");
}

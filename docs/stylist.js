// Connects the chat to Gemini through Firebase AI Logic.
import { firebaseConfig, modelName, recaptchaSiteKey } from "./config.js";
import { fields } from "./trip.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1";

async function readFile(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.text();
}

// Returns a function that sends one message and resolves to { reply, ask, trip }.
export async function connectStylist() {
  const [{ initializeApp }, appCheck, ai, instructions, styleGuide] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-app-check.js`),
    import(`${SDK}/firebase-ai.js`),
    readFile("chatbot/system-instructions.md"),
    readFile("chatbot/style-guide.md"),
  ]);

  const app = initializeApp(firebaseConfig);
  const protection = appCheck.initializeAppCheck(app, {
    provider: new appCheck.ReCaptchaEnterpriseProvider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
  // Ask for the permission now, so a problem with App Check shows its real reason.
  await withTimeLimit(appCheck.getToken(protection));

  const today = new Date().toDateString();
  const model = ai.getGenerativeModel(
    ai.getAI(app, { backend: new ai.GoogleAIBackend() }),
    {
      model: modelName,
      systemInstruction: `${instructions}\n\n${styleGuide}\n\nToday is ${today}.`,
      generationConfig: {
        maxOutputTokens: 2048,
        // The answer always has the same shape, so the app knows which buttons to show.
        responseMimeType: "application/json",
        responseSchema: ai.Schema.object({
          properties: {
            reply: ai.Schema.string(),
            ask: ai.Schema.enumString({ enum: ["none", "occasions", "luggage", "summary"] }),
            trip: ai.Schema.object({
              properties: Object.fromEntries(fields.map(({ key }) => [key, ai.Schema.string()])),
            }),
          },
          optionalProperties: ["trip"],
        }),
      },
    }
  );
  // We keep the history ourselves. The SDK chat object stops working after one failed message.
  let history = [];

  return async function send(text) {
    const contents = [...history, { role: "user", parts: [{ text }] }];
    const result = await withTimeLimit(model.generateContent({ contents }));
    const answer = JSON.parse(result.response.text());
    if (!answer.reply) throw new Error("Empty reply");
    history = [...contents, { role: "model", parts: [{ text: JSON.stringify(answer) }] }];
    return answer;
  };
}

// Stops waiting after 20 seconds, so the user is never stuck.
function withTimeLimit(promise) {
  const limit = new Promise((_, reject) => {
    setTimeout(() => reject(Object.assign(new Error("The AI took too long"), { code: "too-slow" })), 20000);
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

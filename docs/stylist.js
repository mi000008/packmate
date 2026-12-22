// Connects the chat to Gemini through Firebase AI Logic.
import { firebaseConfig, modelName } from "./config.js";
import { fields } from "./trip.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1";

async function readFile(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.text();
}

// Returns a function that sends one message and resolves to { reply, ask, trip }.
export async function connectStylist() {
  const [{ initializeApp }, ai, instructions, styleGuide] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-ai.js`),
    readFile("chatbot/system-instructions.md"),
    readFile("chatbot/style-guide.md"),
  ]);

  const today = new Date().toDateString();
  const model = ai.getGenerativeModel(
    ai.getAI(initializeApp(firebaseConfig), { backend: new ai.GoogleAIBackend() }),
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
    },
    { timeout: 20000 } // Stop waiting after 20 seconds, so the user is never stuck.
  );
  // We keep the history ourselves. The SDK chat object stops working after one failed message.
  let history = [];

  return async function send(text) {
    const contents = [...history, { role: "user", parts: [{ text }] }];
    const result = await model.generateContent({ contents });
    const answer = JSON.parse(result.response.text());
    if (!answer.reply) throw new Error("Empty reply");
    history = [...contents, { role: "model", parts: [{ text: JSON.stringify(answer) }] }];
    return answer;
  };
}

// True when trying again will not help: no quota left, or the AI is not available.
export function isUnavailable(error) {
  const status = error.customErrorData?.status;
  return status === 429 || status === 401 || status === 403 || status === 404 || error.code === "api-not-enabled";
}

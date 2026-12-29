// The chatbot: sends each message to Gemini, together with its instructions and style guide.
import { connectGemini, readFile, withTimeLimit } from "./gemini.js";
import { modelName } from "./config.js";
import { fields } from "./trip.js";

// Returns a function that sends one message and resolves to { reply, ask, trip }.
export async function connectStylist() {
  const [{ sdk, ai }, instructions, styleGuide] = await Promise.all([
    connectGemini(),
    readFile("chatbot/system-instructions.md"),
    readFile("chatbot/style-guide.md"),
  ]);

  const today = new Date().toDateString();
  const model = sdk.getGenerativeModel(
    ai,
    {
      model: modelName,
      systemInstruction: `${instructions}\n\n${styleGuide}\n\nToday is ${today}.`,
      generationConfig: {
        maxOutputTokens: 2048,
        // The answer always has the same shape, so the app knows which buttons to show.
        responseMimeType: "application/json",
        responseSchema: sdk.Schema.object({
          properties: {
            reply: sdk.Schema.string(),
            ask: sdk.Schema.enumString({ enum: ["none", "occasions", "luggage", "summary"] }),
            trip: sdk.Schema.object({
              properties: Object.fromEntries(fields.map(({ key }) => [key, sdk.Schema.string()])),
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

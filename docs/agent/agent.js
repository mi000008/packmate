// The packing agent. It gets a goal, and the AI decides which tool to use next.
// The tools are plain functions here, so the agent can do only what this file allows.
import { connectGemini, isUnavailable, readFile, withTimeLimit } from "../gemini.js";
import { checkLooks, countDays, MOST_DAYS, readWardrobe } from "../packing-rules.js";
import { describeWeather, getWeather } from "../weather.js";
import { modelName } from "../config.js";

// The skill and the wardrobe have one copy, in the repository. Claude Code uses the same files.
const REPOSITORY = "https://raw.githubusercontent.com/mi000008/packmate/main";
const MOST_TURNS = 8;
const MOST_CORRECTIONS = 2;

function describeTools({ Schema }) {
  const text = (description) => Schema.string({ description });
  const texts = (description) => Schema.array({ items: Schema.string(), description });
  return [
    {
      name: "check_weather",
      description: "Get the weather at the destination on the dates of the trip.",
      parameters: Schema.object({ properties: { city: text("City name in English"), country: text("Country name in English") } }),
    },
    {
      name: "ask_traveler",
      description: "Ask the traveler one short question and wait for the answer.",
      parameters: Schema.object({ properties: { question: text("One short question"), options: texts("Two to four short answers") } }),
    },
    {
      name: "finish_suitcase",
      description: "Give the finished suitcase. The app checks it and may return problems to correct.",
      parameters: Schema.object({
        properties: {
          weather: text("One sentence about the weather, and where it comes from"),
          looks: Schema.array({
            items: Schema.object({
              properties: {
                day: Schema.integer({ description: "1 is the first day of the trip" }),
                occasion: text("Such as Sightseeing or Elegant dinner"),
                item_ids: texts("Item ids from the wardrobe, such as W05"),
                reason: text("One short sentence"),
              },
            }),
          }),
          extras: Schema.array({ items: Schema.object({ properties: { item: text("A small thing"), reason: text("Why") } }) }),
          shopping_list: Schema.array({ items: Schema.object({ properties: { missing_item: text("What is missing"), why: text("Why") } }) }),
          chosen: texts("What you decided, and why"),
          rejected: texts("What you left out, and why"),
          reason: text("Two or three sentences that explain the suitcase"),
        },
      }),
    },
  ];
}

// Prepares one trip. onStep(text) reports progress. askTraveler(question, options) resolves to an answer.
export async function prepareSuitcase(trip, { onStep, askTraveler }) {
  onStep("Reading your wardrobe and the packing rules");
  const [{ sdk, ai }, instructions, skill, csv] = await Promise.all([
    connectGemini(),
    readFile("agent/instructions.md"),
    readFile(`${REPOSITORY}/.claude/skills/packing-stylist/SKILL.md`),
    readFile(`${REPOSITORY}/wardrobe.csv`),
  ]);
  const wardrobe = readWardrobe(csv);
  const model = sdk.getGenerativeModel(ai, {
    model: modelName,
    systemInstruction: `${instructions}\n\n${skill}`,
    tools: [{ functionDeclarations: describeTools(sdk) }],
    generationConfig: { maxOutputTokens: 12000 },
  });

  const days = countDays(trip);
  const length = days > MOST_DAYS
    ? `The trip has ${days} days. Make looks only for days 1 to ${MOST_DAYS}. After that the traveler washes the clothes and wears them again.`
    : `The trip has ${days} days.`;
  const { trip_id, ...details } = trip;
  const contents = [{
    role: "user",
    parts: [{ text: `Goal: get this trip ready to pack.\n${length}\n\nTrip:\n${JSON.stringify(details)}\n\nWardrobe:\n${csv}` }],
  }];

  let weather = null;
  let asked = false;
  let corrections = 0;

  // Each tool returns the information that goes back to the AI. finish_suitcase returns the suitcase itself.
  const tools = {
    async check_weather({ city, country }) {
      onStep(`Checking the weather in ${city}`);
      try {
        weather = await getWeather(city, country, trip.start_date, trip.end_date);
        onStep(describeWeather(weather).replace(/\.$/, ""));
        return weather;
      } catch (error) {
        console.error(error);
        onStep("The weather service did not answer. I will use the usual climate");
        return { error: "Not available. Use general knowledge of the climate and say so." };
      }
    },
    async ask_traveler({ question, options = [] }) {
      if (asked) return { error: "You already asked one question. Decide with what you know." };
      asked = true;
      return { answer: await askTraveler(question, options.slice(0, 4)) };
    },
    async finish_suitcase(plan) {
      onStep("Checking the looks against the packing rules");
      const { broken, unmet, pieces } = checkLooks(plan.looks ?? [], trip, wardrobe, weather);
      const problems = [...broken, ...unmet];
      if (problems.length && corrections < MOST_CORRECTIONS) {
        corrections += 1;
        onStep(`Correcting ${problems.length} ${problems.length === 1 ? "problem" : "problems"}`);
        return { problems };
      }
      if (broken.length) throw new Error(`The suitcase is not complete. ${broken.join(" ")}`);
      return { suitcase: buildSuitcase(trip, plan, pieces, wardrobe, weather, unmet) };
    },
  };

  for (let turn = 1; turn <= MOST_TURNS; turn += 1) {
    onStep(turn === 1 ? "Deciding what this trip needs" : "Thinking about your looks");
    // The AI must always choose a tool. In the last turns it can only finish.
    const functionCallingConfig = { mode: "ANY" };
    if (turn > MOST_TURNS - MOST_CORRECTIONS - 1) functionCallingConfig.allowedFunctionNames = ["finish_suitcase"];
    const response = await ask(model, { contents, toolConfig: { functionCallingConfig } });

    const calls = response.functionCalls() ?? [];
    if (!calls.length) continue;
    const answers = [];
    for (const { name, args, id } of calls) {
      const answer = tools[name] ? await tools[name](args) : { error: "This tool does not exist." };
      if (answer.suitcase) return answer.suitcase;
      answers.push({ functionResponse: { name, response: answer, ...(id && { id }) } });
    }
    // The whole answer of the AI goes back, because it holds a signature that the next turn needs.
    contents.push(response.candidates[0].content, { role: "function", parts: answers });
  }
  throw new Error("The agent did not finish.");
}

async function ask(model, request) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return (await withTimeLimit(model.generateContent(request), 60)).response;
    } catch (error) {
      if (isUnavailable(error) || attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }
}

// The app writes the names and the packing list itself, so they always match the wardrobe and the looks.
function buildSuitcase(trip, plan, pieces, wardrobe, weather, unmet) {
  const named = ({ item_id, name }) => ({ item_id, name });
  const looks = plan.looks
    .map(({ day, occasion, item_ids, reason }) => ({
      day, occasion, reason, items: wardrobe.filter((item) => item_ids.includes(item.item_id)).map(named),
    }))
    .sort((a, b) => a.day - b.day);
  return {
    ...trip,
    weather: weather ? describeWeather(weather) : plan.weather,
    looks,
    packing_list: pieces.map(named).sort((a, b) => a.item_id.localeCompare(b.item_id)),
    extras: (plan.extras ?? []).slice(0, 5),
    shopping_list: plan.shopping_list ?? [],
    decision: { chosen: plan.chosen ?? [], rejected: plan.rejected ?? [], reason: plan.reason, unmet },
  };
}

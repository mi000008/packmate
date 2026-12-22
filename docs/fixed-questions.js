// The backup for when the AI is not available: the same trip details, asked one by one.
import { findProblem } from "./trip.js";

const questions = [
  { key: "destination", text: "Where are you going? Write only the city and country." },
  { key: "start_date", text: "Which day do you leave?", input: "date" },
  { key: "end_date", text: "Which day do you come back?", input: "date" },
  { key: "occasions", text: "What are the occasions?", ask: "occasions" },
  { key: "luggage", text: "What luggage are you taking?", ask: "luggage" },
  { key: "already_packed", text: "What have you already packed? Write \"nothing\" if you have not started." },
  { key: "style_notes", text: "Any style notes, such as favorite colors or a lot of walking? Write \"none\" to skip." },
];

// Returns the first question and a function that takes an answer and returns the next one.
export function startFixedQuestions() {
  const trip = {};
  let index = 0;

  const current = () => ({
    reply: questions[index].text,
    ask: questions[index].ask ?? "none",
    input: questions[index].input ?? "text",
  });

  function answer(text) {
    const { key } = questions[index];
    trip[key] = text;
    const problem = findProblem(key, trip);
    if (problem) return { ...current(), reply: `${problem} ${questions[index].text}` };

    index += 1;
    if (index < questions.length) return current();
    return { reply: "Thank you. Please check your trip before saving it.", ask: "summary", trip };
  }

  return { first: current(), answer };
}

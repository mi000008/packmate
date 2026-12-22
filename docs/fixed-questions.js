// The backup for when the AI is not available: the same trip details, asked one by one.
const questions = [
  { key: "destination", text: "Where are you going?" },
  { key: "start_date", text: "Which day do you leave?", input: "date" },
  { key: "end_date", text: "Which day do you come back?", input: "date" },
  { key: "occasions", text: "What are the occasions?", ask: "occasions" },
  { key: "luggage", text: "What luggage are you taking?", ask: "luggage" },
  { key: "already_packed", text: "What have you already packed? Write \"nothing\" if you have not started." },
  { key: "style_notes", text: "Any style notes, such as favorite colors or a lot of walking? Write \"none\" to skip." },
];

function findProblem(key, answer, trip) {
  if (key === "start_date" && answer < localToday()) return "That day has already passed. Which day do you leave?";
  if (key === "end_date" && answer < trip.start_date) return "That is before you leave. Which day do you come back?";
  return null;
}

function localToday() {
  const now = new Date();
  const pad = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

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
    const problem = findProblem(key, text, trip);
    if (problem) return { ...current(), reply: problem };

    trip[key] = text;
    index += 1;
    if (index < questions.length) return current();
    return {
      reply: `Thank you. ${trip.destination}, ${trip.start_date} to ${trip.end_date}. I have every detail, but I cannot save trips yet.`,
      ask: "none",
      input: "text",
      done: true,
    };
  }

  return { first: current(), answer };
}

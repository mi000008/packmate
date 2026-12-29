// What the user sees after saving a trip: a button, the steps of the agent, and its question.
import { prepareSuitcase } from "./agent.js";
import { reasonFor } from "../gemini.js";
import { keepSuitcase } from "../suitcases.js";

function make(tag, text = "", props = {}) {
  return Object.assign(document.createElement(tag), { textContent: text, ...props });
}

export function showAgentPanel(box, trip, { onBusy, onSeeTrips }) {
  const steps = make("ol", "", { className: "steps" });
  steps.setAttribute("role", "status");
  const question = make("form", "", { className: "question" });
  const prepare = make("button", "Prepare my suitcase", { type: "button", className: "primary", onclick: start });
  const seeTrips = make("button", "See my trips", { type: "button", onclick: onSeeTrips });
  const actions = make("div", "", { className: "actions" });
  actions.append(prepare, seeTrips);
  box.replaceChildren(steps, question, actions);

  function onStep(text) {
    if (steps.lastElementChild?.textContent === text) return;
    steps.append(make("li", text)); // textContent, so nothing from the AI can run as code.
    steps.lastElementChild.scrollIntoView({ block: "center" });
  }

  function askTraveler(text, options) {
    return new Promise((resolve) => {
      const answer = (value) => {
        if (!value.trim()) return;
        question.replaceChildren();
        onStep(`You answered: ${value.trim()}`);
        resolve(value.trim());
      };
      const choices = make("div", "", { className: "choices" });
      choices.append(...options.map((option) => make("button", option, { type: "button", onclick: () => answer(option) })));
      const label = make("label", text, { htmlFor: "agent-answer" });
      const input = make("input", "", { id: "agent-answer", maxLength: 200, placeholder: "Or write your own", autocomplete: "off" });
      const line = make("div", "", { className: "composer" });
      line.append(input, make("button", "Send"));
      question.onsubmit = (event) => {
        event.preventDefault();
        answer(input.value);
      };
      question.replaceChildren(label, choices, line);
      question.scrollIntoView({ block: "center" });
    });
  }

  async function start() {
    steps.replaceChildren();
    actions.hidden = true;
    box.classList.add("working");
    onBusy(true);
    try {
      keepSuitcase(await prepareSuitcase(trip, { onStep, askTraveler }));
      onStep("Your suitcase is ready");
      prepare.textContent = "Open my suitcase";
      prepare.onclick = open;
      open();
    } catch (error) {
      console.error(error);
      question.replaceChildren();
      onStep(`I could not finish the suitcase (${reasonFor(error)}). Your trip is saved, so you can try again.`);
      prepare.textContent = "Try again";
    }
    box.classList.remove("working");
    actions.hidden = false;
    onBusy(false);
  }

  function open() {
    location.hash = `trip=${trip.trip_id}`;
  }
}

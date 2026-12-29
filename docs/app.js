import { connectStylist } from "./stylist.js";
import { isUnavailable, reasonFor } from "./gemini.js";
import { showAgentPanel } from "./agent/panel.js";
import { startFixedQuestions } from "./fixed-questions.js";
import { showSummary } from "./summary.js";
import { fields, findProblem, isComplete, luggageOptions } from "./trip.js";

const quickReplies = {
  occasions: { several: true, options: ["Sightseeing", "Elegant dinner", "Beach", "Business", "Party", "Nature"] },
  luggage: { several: false, options: luggageOptions },
};

const log = document.querySelector("#log");
const choices = document.querySelector("#choices");
const form = document.querySelector("#composer");
const input = document.querySelector("#message");
const button = form.querySelector("button");
const status = document.querySelector("#chat-status");
const replyArea = document.querySelector(".reply-area");

let stylist = connectStylist();
stylist.catch(() => {}); // A failed connection is handled when the first message is sent.
let fixed = null; // Set when the chat switches to the fixed questions.
let known = {}; // The trip details so far, so the fixed questions can continue from there.
let lastAsk = "none"; // What the last reply asked about.
let appNote = ""; // Something the AI should know that the user did not type.

function addMessage(author, text) {
  const message = document.createElement("p");
  message.className = `message ${author}`;
  message.textContent = text; // textContent, so nothing in a message can run as code.
  log.append(message);
  scrollToEnd();
}

function scrollToEnd() {
  window.scrollTo(0, document.documentElement.scrollHeight);
}

function setBusy(busy) {
  input.disabled = busy;
  button.disabled = busy;
  status.textContent = busy ? "Your stylist is thinking…" : "";
}

// Goes back to the first page, with the list of trips. The conversation returns with the next message.
function seeTrips() {
  document.body.classList.remove("chatting");
  replyArea.hidden = false;
  if (location.hash) location.hash = "";
  window.scrollTo(0, 0);
}

function showChoices(ask) {
  choices.replaceChildren();
  const group = quickReplies[ask];
  choices.hidden = !group;
  if (!group) return;

  for (const option of group.options) {
    const choice = document.createElement("button");
    choice.type = "button";
    choice.textContent = option;
    if (group.several) {
      choice.setAttribute("aria-pressed", "false");
      choice.onclick = () => {
        const pressed = choice.getAttribute("aria-pressed") === "true";
        choice.setAttribute("aria-pressed", String(!pressed));
        const picked = [...choices.querySelectorAll('[aria-pressed="true"]')];
        input.value = picked.map((item) => item.textContent).join(", ");
      };
    } else {
      choice.onclick = () => send(option);
    }
    choices.append(choice);
  }
}

function show({ reply, ask, input: type = "text", trip }) {
  addMessage("stylist", reply);
  showChoices(ask);
  input.type = type;
  input.placeholder = ask === "occasions" ? "Choose above, or write your own" : "Your answer";
  if (ask === "summary") {
    if (isComplete(trip)) {
      replyArea.hidden = true;
      const box = document.createElement("section");
      box.className = "summary";
      box.setAttribute("aria-label", "Trip summary");
      log.append(box);
      showSummary(box, trip, afterSaving);
    } else {
      const field = fields.find(({ key }) => findProblem(key, trip ?? {}));
      addMessage("stylist", `One detail needs fixing first. ${field.label}: ${findProblem(field.key, trip ?? {})}`);
    }
  }
  scrollToEnd();
}

function switchToFixedQuestions(text, error) {
  const firstMessage = log.querySelectorAll(".message.user").length === 1;
  // If the user was answering about occasions or luggage, that answer counts.
  if (quickReplies[lastAsk]) known[lastAsk] = text;
  fixed = startFixedQuestions(known);
  addMessage("stylist", `The AI is not available right now (${reasonFor(error)}). Let us finish with a few short questions.`);
  show(fixed.first);
  // Offer a short first message, such as "New York", as the destination. A sentence is not a place.
  if (firstMessage && text.split(/\s+/).length <= 2) input.value = text;
}

// Tries again by itself, so the user never has to repeat a message.
async function askStylist(text) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const send = await stylist;
      return await send(appNote + text);
    } catch (error) {
      console.error(error);
      if (isUnavailable(error) || attempt === 3) throw error;
      stylist = stylist.catch(() => connectStylist());
      stylist.catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

async function send(text) {
  document.body.classList.add("chatting");
  addMessage("user", text);
  input.value = "";
  showChoices("none");

  if (fixed) {
    show(fixed.answer(text));
  } else {
    setBusy(true);
    try {
      const answer = await askStylist(text);
      appNote = "";
      known = { ...answer.trip };
      lastAsk = answer.ask;
      show(answer);
    } catch (error) {
      switchToFixedQuestions(text, error);
    }
    setBusy(false);
  }
  if (!replyArea.hidden) input.focus({ preventScroll: true });
}

// After saving, the agent can prepare the suitcase, and the conversation goes on.
function afterSaving(trip) {
  replyArea.hidden = false;
  known = {};
  lastAsk = "none";
  addMessage("stylist", "Your trip is saved. Shall I prepare your suitcase now? You can also ask me about packing, or tell me about another trip.");
  const panel = document.createElement("section");
  panel.className = "agent";
  panel.setAttribute("aria-label", "Packing agent");
  log.append(panel);
  showAgentPanel(panel, trip, { onBusy: (busy) => { replyArea.hidden = busy; }, onSeeTrips: seeTrips });

  if (fixed) {
    fixed = startFixedQuestions();
    input.placeholder = "Another trip? Write the city and country";
  } else {
    appNote = `[App note: the user saved this trip: ${JSON.stringify(trip)}] `;
    input.placeholder = "What shoes should I take?";
  }
  scrollToEnd();
}

document.querySelector("#home").addEventListener("click", (event) => {
  event.preventDefault();
  seeTrips();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text && !button.disabled) send(text);
});

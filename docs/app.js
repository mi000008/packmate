import { connectStylist, isUnavailable } from "./stylist.js";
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
const summary = document.querySelector("#summary");

let stylist = connectStylist();
stylist.catch(() => {}); // A failed connection is handled when the first message is sent.
let fixed = null; // Set when the chat switches to the fixed questions.
let failures = 0;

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
      showSummary(summary, trip);
    } else {
      const field = fields.find(({ key }) => findProblem(key, trip ?? {}));
      addMessage("stylist", `One detail needs fixing first. ${field.label}: ${findProblem(field.key, trip ?? {})}`);
    }
  }
  scrollToEnd();
}

function switchToFixedQuestions() {
  fixed = startFixedQuestions();
  addMessage("stylist", "I cannot chat freely right now, so I will ask a few short questions instead.");
  show(fixed.first);
}

async function send(text) {
  document.body.classList.add("chatting");
  addMessage("user", text);
  input.value = "";
  showChoices("none");

  if (fixed) {
    show(fixed.answer(text));
    if (!replyArea.hidden) input.focus({ preventScroll: true });
    return;
  }

  setBusy(true);
  try {
    const answer = await (await stylist)(text);
    failures = 0;
    show(answer);
  } catch (error) {
    console.error(error);
    failures += 1;
    if (isUnavailable(error) || failures > 1) {
      switchToFixedQuestions();
    } else {
      stylist = stylist.catch(() => connectStylist());
      stylist.catch(() => {});
      addMessage("stylist", "I did not catch that. Please send it again.");
      input.value = text;
    }
  }
  setBusy(false);
  if (!replyArea.hidden) input.focus({ preventScroll: true });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text && !button.disabled) send(text);
});

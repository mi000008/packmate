// The trip summary: the user reviews it, edits it if needed, and saves it.
import { fields, findProblem, readable, saveTrip } from "./trip.js";

function make(tag, text = "", props = {}) {
  return Object.assign(document.createElement(tag), { textContent: text, ...props });
}

export function showSummary(box, firstTrip) {
  let trip = { ...firstTrip, trip_id: crypto.randomUUID() };
  box.hidden = false;
  review();

  function review() {
    const list = make("dl");
    for (const field of fields) list.append(make("dt", field.label), make("dd", readable(field, trip[field.key])));

    const status = make("p", "", { className: "status" });
    status.setAttribute("role", "status");
    const edit = make("button", "Edit", { type: "button", className: "secondary", onclick: editTrip });
    const save = make("button", "Save trip", { type: "button", className: "primary" });
    const actions = make("div", "", { className: "actions" });
    actions.append(edit, save);

    save.onclick = async () => {
      edit.disabled = save.disabled = true;
      status.textContent = "Saving…";
      try {
        await saveTrip(trip);
        actions.remove();
        status.textContent = "Saved. Your trip is in the travel list.";
      } catch (error) {
        edit.disabled = save.disabled = false;
        status.textContent = error.message;
      }
    };
    const title = make("h2", "Your trip", { tabIndex: -1 });
    box.replaceChildren(title, list, actions, status);
    title.focus({ preventScroll: true });
  }

  function editTrip() {
    const form = make("form", "", { noValidate: true });
    for (const field of fields) {
      const label = make("label", field.label, { htmlFor: field.key });
      const input = make(field.options ? "select" : "input", "", { id: field.key });
      if (field.options) input.append(...field.options.map((option) => make("option", option)));
      else input.type = field.type ?? "text";
      if (field.max) input.maxLength = field.max;
      input.value = trip[field.key];
      const problem = make("p", "", { className: "problem", id: `${field.key}-problem` });
      input.setAttribute("aria-describedby", problem.id);
      form.append(label, input, problem);
    }
    const actions = make("div", "", { className: "actions" });
    actions.append(make("button", "Done", { type: "submit", className: "primary" }));
    form.append(actions);

    form.onsubmit = (event) => {
      event.preventDefault();
      const edited = { trip_id: crypto.randomUUID() };
      for (const { key } of fields) edited[key] = form.querySelector(`#${key}`).value.trim();
      let firstWrong = null;
      for (const { key } of fields) {
        const problem = findProblem(key, edited);
        form.querySelector(`#${key}-problem`).textContent = problem ?? "";
        if (problem) firstWrong ??= form.querySelector(`#${key}`);
      }
      if (firstWrong) return firstWrong.focus();
      trip = edited;
      review();
    };
    box.replaceChildren(make("h2", "Edit your trip"), form);
    form.querySelector("input").focus();
  }
}

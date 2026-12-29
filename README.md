# TripStylist

A personal travel stylist: the user describes a trip in a chat, and an agent helps get the suitcase ready.

**Status:** the four components work. Final tests and documents are in progress.

**Live app:** https://mi000008.github.io/packmate/

## Components
- **Chatbot:** collects the trip details in natural language, on the live site (`docs/`)
- **Agent:** gets the goal "get this trip ready to pack" and chooses what to do
  - in the live site (`docs/agent/`): after saving a trip, tap "Prepare my suitcase". Gemini chooses its tools, and plain code checks the result
  - in Claude Code: also writes to the test Sheet and calendar, and records why in `agent-log.md`
- **Skill:** `packing-stylist`, our styling and packing rules (`.claude/skills/packing-stylist/SKILL.md`)
- **Automation:** every morning, Google Apps Script looks for trips that start tomorrow and puts the packing checklist in the test calendar (`apps-script/Reminder.gs`)

## Documents
- `PRD.md`: product requirements
- `CLAUDE.md`: instructions for Claude Code
- `PROCESS.md`: how we built it

All data in this project is synthetic.

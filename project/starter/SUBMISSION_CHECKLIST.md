# What will my reviewer receive?

Use this as a packing list alongside the Classroom rubric. You don’t need to turn in a completed checklist or get an agent’s approval to submit.

## Check the reports

Open `reports/` and find the three formats your orchestrator generated for each assigned pull request:

- [ ] [PR 1](https://github.com/udacity/cd14715-simple-todo-app/pull/1): JSON, Markdown, HTML
- [ ] [PR 2](https://github.com/udacity/cd14715-simple-todo-app/pull/2): JSON, Markdown, HTML
- [ ] [PR 3](https://github.com/udacity/cd14715-simple-todo-app/pull/3): JSON, Markdown, HTML

Open the reports: does each identify the right PR and contain your orchestrator’s analysis rather than empty placeholders?

## Check the handoff

- [ ] Run `npm test` and `npm run build` in your project. Do the tests pass and does TypeScript compile without errors?
- [ ] Open the ZIP you plan to upload. Can your reviewer find the **source that generated the reports**, your tests, and all nine reports under `reports/`?
- [ ] Can your reviewer follow the included README to set up and run your project?
- [ ] Did you leave out `.env`, `node_modules/`, and `logs/`, and keep credentials out of the submitted code?

## Optional: ask your workspace agent

> Walk through this checklist with me using the ZIP I plan to submit. Point to the files you can verify. If you can only see my workspace, say so and help me compare it with the ZIP. If you can’t locate something, ask me where it is. Don’t write the reports for me or mark tests as passing without seeing their results.

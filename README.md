# TaskFlow API
A small raw Node.js HTTP server, plus the Week 2 TaskFlow command-line task manager.

## Versions
- Node: v26.15.0
- npm: 11.21.3

## Setup
```
git clone https://github.com/milliseph/taskflow-api.git
cd taskflow-api
npm install
```

## Scripts
- `npm start`: run the server
- `npm run dev`: run and restart on changes
- `npm run fetch`: fetch sample todos
- `npm run cli -- <command>`: run the TaskFlow CLI

## Routes (http://localhost:3000)
- `GET /`: welcome message
- `GET /health`: health check
- anything else: JSON 404

## CLI usage (Week 2)
The CLI is a local tool in the same repo. It does not add HTTP routes.

Tasks are stored in `data/tasks.json`. The `data/` folder is ignored by Git, so
each developer keeps their own local data file. The CLI creates the folder and
file on the first `add`.

Task shape:
`{ id, title, status, priority, createdAt }`
- `id`: 8-character ID from `nanoid`
- `status`: `todo`, `in-progress`, or `done`
- `priority`: `low`, `medium`, or `high`
- `createdAt`: ISO date string

### Command examples
```
# Add a task (default priority: medium)
npm run cli -- add "Write report"
npm run cli -- add "Fix login bug" --priority high

# List tasks (newest first, 10 per page)
npm run cli -- list
npm run cli -- list --status todo
npm run cli -- list --page 2 --limit 5

# Mark a task as done
npm run cli -- done a1b2c3d4

# Delete a task
npm run cli -- delete a1b2c3d4
```

### Errors and exit codes
- An empty title, an unknown priority, an unknown option, a bad page or limit
  value, or an unknown task ID prints a short error message and exits with
  code `1`. No stack trace is shown.
- A missing `data/tasks.json` starts with an empty task list.
- A corrupt `data/tasks.json` prints a clear error and exits with code `1`.
  Fix or delete the file, then run the command again.

### Files
- `cli/index.js`: parses commands and prints results.
- `cli/taskStore.js`: loads and saves tasks in `data/tasks.json` and makes new IDs.
- `src/utils/task-helpers.js`: pure helpers (`filterByStatus`, `sortByDate`,
  `countByStatus`, `paginate`).
- `src/utils/json-store.js`: JSON file helpers (`readJson`, `writeJson`).

### How async file operations work
The CLI uses `node:fs/promises`, so every file read and write returns a Promise.
Each store function waits (`await`) for the read, changes the task list, then
waits for the write. No file operation blocks the process.

`readJson(filePath, fallback)` reads the file as UTF-8 and parses it. If the file
does not exist (`ENOENT`), it returns `fallback`. If the text is not valid JSON,
it throws a clear error.

`writeJson(filePath, data)` writes the JSON to a temporary file next to the data
file, then calls `rename` to replace the real file. The rename is one operation,
so the data file is never left half-written.

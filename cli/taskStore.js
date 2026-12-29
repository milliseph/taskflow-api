import { fileURLToPath } from "node:url";
import { nanoid } from "nanoid";
import { readJson, writeJson } from "../src/utils/json-store.js";
import {
  PRIORITIES,
  STATUSES,
  countByStatus,
  filterByStatus,
  paginate,
  sortByDate,
} from "../src/utils/task-helpers.js";

const DATA_FILE = fileURLToPath(new URL("../data/tasks.json", import.meta.url));

async function loadTasks() {
  const tasks = await readJson(DATA_FILE, []);
  if (!Array.isArray(tasks)) {
    throw new Error(`Cannot read ${DATA_FILE}: the file must contain a JSON array of tasks.`);
  }
  return tasks;
}

export async function addTask(title, { priority = "medium" } = {}) {
  const cleanTitle = (title ?? "").trim();
  if (!cleanTitle) {
    throw new Error('Task title cannot be empty. Example: npm run cli -- add "Write report"');
  }
  if (!PRIORITIES.includes(priority)) {
    throw new Error(`Unknown priority "${priority}". Use one of: ${PRIORITIES.join(", ")}.`);
  }

  const tasks = await loadTasks();
  const task = {
    id: nanoid(8),
    title: cleanTitle,
    status: "todo",
    priority,
    createdAt: new Date().toISOString(),
  };

  tasks.push(task);
  await writeJson(DATA_FILE, tasks);
  return task;
}

export async function listTasks({ status, page = 1, limit = 10 } = {}) {
  if (status !== undefined && !STATUSES.includes(status)) {
    throw new Error(`Unknown status "${status}". Use one of: ${STATUSES.join(", ")}.`);
  }
  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Page must be a whole number of 1 or more.");
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new Error("Limit must be a whole number of 1 or more.");
  }

  const allTasks = await loadTasks();
  const sorted = sortByDate(allTasks, "desc");
  const filtered = status === undefined ? sorted : filterByStatus(sorted, status);

  return {
    ...paginate(filtered, page, limit),
    counts: countByStatus(allTasks),
  };
}

export async function completeTask(id) {
  const tasks = await loadTasks();
  const task = tasks.find((item) => item.id === id);
  if (!task) {
    throw new Error(`Task "${id}" was not found. Run "npm run cli -- list" to see task IDs.`);
  }

  task.status = "done";
  await writeJson(DATA_FILE, tasks);
  return task;
}

export async function deleteTask(id) {
  const tasks = await loadTasks();
  const index = tasks.findIndex((item) => item.id === id);
  if (index === -1) {
    throw new Error(`Task "${id}" was not found. Run "npm run cli -- list" to see task IDs.`);
  }

  const [removed] = tasks.splice(index, 1);
  await writeJson(DATA_FILE, tasks);
  return removed;
}

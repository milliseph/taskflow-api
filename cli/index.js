import { addTask, completeTask, deleteTask, listTasks } from "./taskStore.js";

const USAGE = `TaskFlow CLI

Usage:
  npm run cli -- add <title> [--priority low|medium|high]
  npm run cli -- list [--status todo|in-progress|done] [--page 1] [--limit 10]
  npm run cli -- done <id>
  npm run cli -- delete <id>`;

function parseArgs(args) {
  const positionals = [];
  const options = {};

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg.startsWith("--")) {
      const name = arg.slice(2);
      const value = args[i + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new Error(`Option --${name} needs a value.`);
      }
      options[name] = value;
      i += 1;
    } else {
      positionals.push(arg);
    }
  }

  return { positionals, options };
}

function assertOptions(options, allowed) {
  for (const name of Object.keys(options)) {
    if (!allowed.includes(name)) {
      throw new Error(`Unknown option --${name}.`);
    }
  }
}

function toNumber(value) {
  return value === undefined ? undefined : Number(value);
}

function formatTask(task) {
  return `  ${task.id}  [${task.status}]  ${task.title}  (${task.priority}, ${task.createdAt})`;
}

function printList(result) {
  if (result.totalItems === 0) {
    console.log("No tasks found.");
    return;
  }

  console.log(`Tasks (${result.totalItems})`);
  for (const task of result.items) {
    console.log(formatTask(task));
  }

  const { todo, "in-progress": inProgress, done } = result.counts;
  console.log(`Counts: todo ${todo}, in-progress ${inProgress}, done ${done}`);
  console.log(`Page ${result.page} of ${result.totalPages} (${result.limit} per page)`);
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);
  const { positionals, options } = parseArgs(rest);

  switch (command) {
    case "add": {
      assertOptions(options, ["priority"]);
      const task = await addTask(positionals.join(" "), { priority: options.priority });
      console.log(`Added task ${task.id}: ${task.title} (${task.status}, ${task.priority})`);
      break;
    }
    case "list": {
      assertOptions(options, ["status", "page", "limit"]);
      const result = await listTasks({
        status: options.status,
        page: toNumber(options.page),
        limit: toNumber(options.limit),
      });
      printList(result);
      break;
    }
    case "done": {
      assertOptions(options, []);
      if (positionals.length !== 1) {
        throw new Error('Command "done" needs one task ID. Example: npm run cli -- done a1b2c3d4');
      }
      const task = await completeTask(positionals[0]);
      console.log(`Marked task ${task.id} as done: ${task.title}`);
      break;
    }
    case "delete": {
      assertOptions(options, []);
      if (positionals.length !== 1) {
        throw new Error('Command "delete" needs one task ID. Example: npm run cli -- delete a1b2c3d4');
      }
      const task = await deleteTask(positionals[0]);
      console.log(`Deleted task ${task.id}: ${task.title}`);
      break;
    }
    default: {
      if (command) {
        throw new Error(`Unknown command "${command}".\n${USAGE}`);
      }
      console.log(USAGE);
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});

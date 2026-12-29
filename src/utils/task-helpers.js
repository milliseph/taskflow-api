export const STATUSES = ["todo", "in-progress", "done"];
export const PRIORITIES = ["low", "medium", "high"];

/** Return only the tasks with the given status. */
export function filterByStatus(tasks, status) {
  return tasks.filter((task) => task.status === status);
}

/**
 * Return a new array sorted by createdAt.
 * Default order is newest first ("desc"). Use "asc" for oldest first.
 */
export function sortByDate(tasks, order = "desc") {
  const direction = order === "asc" ? 1 : -1;
  return [...tasks].sort(
    (a, b) => direction * (Date.parse(a.createdAt) - Date.parse(b.createdAt))
  );
}

/** Count tasks per status. Always returns all three status keys. */
export function countByStatus(tasks) {
  const counts = { todo: 0, "in-progress": 0, done: 0 };
  for (const task of tasks) {
    if (Object.hasOwn(counts, task.status)) counts[task.status] += 1;
  }
  return counts;
}

/** Return one page of items, with totals for display. */
export function paginate(items, page = 1, limit = 10) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    page,
    limit,
    totalItems,
    totalPages,
  };
}

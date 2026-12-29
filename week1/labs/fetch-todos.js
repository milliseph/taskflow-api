const url = "https://jsonplaceholder.typicode.com/todos?_limit=5";

try {
  const response = await fetch(url);
   if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const todos = await response.json(); // turn the reply into JS data
  console.log(todos);
} catch (error) {
  console.error("Fetch failed:", error.message);
}
import http from "node:http";
const PORT = 3000;

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0];

if (req.method === "GET" && path === "/") {
    sendJson(res, 200, { message: "Welcome to TaskFlow API", status: "running" });
  } else if (req.method === "GET" && path === "/health") {
    sendJson(res, 200, { status: "ok" });
  } else {
    sendJson(res, 404, { error: `Route ${req.method} ${path} not found` });
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
# TaskFlow API
A small raw Node.js HTTP server.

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
- `node week1/labs/fetch-todos.js`: fetch sample todos

## Routes (http://localhost:3000)
- `GET /`: welcome message
- `GET /health`: health check
- anything else: JSON 404
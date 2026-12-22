# Week 1 network investigation

| URL | Method | Status | Content-Type | Response body |
|---|---|---|---|---|
| / | GET | 200 | application/json | {"message":"Welcome to TaskFlow API","status":"running"} |
| /health | GET | 200 | application/json | {"status":"ok"}| 
| /banana | GET | 404 | application/json |{    "error": "Route GET /banana not found"} |
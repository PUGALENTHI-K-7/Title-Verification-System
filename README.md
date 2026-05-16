TITLE VERIFIER 

An AI-powered research title verification system that detects title similarity using NLP techniques including TF-IDF, Cosine Similarity, and Jaccard Similarity.

## Features
- Research title similarity detection
- TF-IDF vectorization
- Cosine similarity analysis
- Bigram-based Jaccard similarity
- Admin dashboard
- User management
- Activity logs
- Real-time statistics
- Dockerized microservices
- PostgreSQL integration

## Tech Stack
Frontend:
- React
- TypeScript
- Tailwind CSS
- Vite

Backend:
- Node.js
- Express
- TypeScript

Database:
- PostgreSQL

DevOps:
- Docker
- Docker Compose

## Microservices
- api-gateway
- user-service
- title-service
- similarity-service

## Run Project
STEP 1 — Open Terminal
----------------------
Go to:
C:\ANTIGRAVITY WORK

STEP 2 — Start Docker Desktop
-----------------------------
Wait until:
Engine Running

STEP 3 — Run Backend
--------------------
Command:
docker-compose up --build

STEP 4 — Run Frontend
---------------------
Go to frontend folder:
cd frontend

Run:
npm install
npm run dev

STEP 5 — Open Browser
---------------------
Frontend:
http://localhost:5173

Backend:
http://localhost:3000

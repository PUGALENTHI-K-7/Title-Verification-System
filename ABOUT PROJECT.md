TITLE VERIFIER PROJECT — COMPLETE A–Z EXPLANATION
=================================================

1. PROJECT OVERVIEW
===================

Project Name:
-------------
Title Verifier

Project Type:
-------------
Full Stack Web Application + Similarity Detection Service

Main Purpose:
-------------
The system automatically verifies whether a newly submitted research/project title is similar to existing titles.

When a user submits a title:
- The system compares it with existing titles
- Calculates similarity percentage
- Classifies the title as:
  • ACCEPTED
  • FLAGGED


2. REAL-WORLD PROBLEM SOLVED
============================

In colleges and universities:
- Faculty manually checks titles
- Verification is time-consuming
- Duplicate titles may be missed
- No centralized title tracking system exists

The proposed system automates this entire process.


3. CORE FEATURES
================

Student/User Features:
----------------------
- Register/Login
- Submit research title
- View similarity percentage
- View title history

Admin Features:
---------------
- Dashboard analytics
- Total titles
- Accepted titles
- Flagged titles
- User management
- Activity logs


4. TECHNOLOGY STACK
===================

Frontend:
---------
- React.js
- TypeScript
- Vite
- Tailwind CSS

Purpose:
- User Interface
- Dashboard
- Forms
- Tables

Backend:
--------
- Node.js
- Express.js
- TypeScript

Purpose:
- APIs
- Authentication
- Similarity processing

Database:
---------
- PostgreSQL (Docker containers)

Purpose:
- Store users
- Store titles
- Store logs

Containerization:
-----------------
- Docker
- Docker Compose

Purpose:
- Run all services together


5. PROJECT ARCHITECTURE
=======================

The project follows Microservice Architecture.

Services:
---------

1. api-gateway
   - Main API entry point

2. user-service
   - Handles authentication

3. title-service
   - Manages title submissions

4. similarity-service
   - Performs similarity calculations

5. title_db
   - Stores title-related data

6. user_db
   - Stores user-related data


6. HOW THE PROJECT WORKS
========================

STEP 1 — User submits title
---------------------------
Example:
AI Based Crop Disease Detection

STEP 2 — Backend receives title
-------------------------------
The title is sent to:
similarity-service

STEP 3 — Existing titles are fetched
------------------------------------
Example existing titles:
- AI Based Crop Disease Detection System
- Machine Learning Crop Monitoring

STEP 4 — Text preprocessing begins
----------------------------------
The system processes the text before similarity computation.


7. TEXT PREPROCESSING
=====================

A. Lowercase Conversion
-----------------------
Example:
AI BASED → ai based

Purpose:
- Avoid case mismatch

B. Stop Word Removal
--------------------
Removed words:
- the
- using
- system
- model

Purpose:
- Remove low-information words

C. Synonym Mapping
------------------
Examples:
- AI → ArtificialIntelligence
- IoT → InternetOfThings
- ML → MachineLearning

Purpose:
- Normalize equivalent terms

D. Stemming
-----------
Examples:
- monitoring → monitor
- models → model

Purpose:
- Reduce lexical variations


8. TOKENIZATION
================

The sentence is split into words.

Example:
"AI Crop Disease Detection"

Becomes:
["artificialintelligence", "crop", "disease", "detect"]


9. BIGRAM GENERATION
====================

The system creates phrase pairs.

Example:
["water", "quality", "monitor"]

Becomes:
["water_quality", "quality_monitor"]

Purpose:
- Preserve phrase continuity


10. ALGORITHMS USED
===================

The project uses a Hybrid Similarity Model.

A. TF-IDF
---------

Full Form:
Term Frequency – Inverse Document Frequency

Purpose:
- Measure word importance

TF Formula:
------------
TF(t,d) =
(Number of occurrences of term t in document d)
------------------------------------------------
(Total number of terms in document d)

IDF Formula:
-------------
IDF(t) = log((N + 1) / (DF(t) + 1)) + 1

Where:
- N = Total number of titles
- DF(t) = Number of titles containing term t

TF-IDF Formula:
---------------
TFIDF(t,d) = TF(t,d) × IDF(t)

B. Cosine Similarity
--------------------

Purpose:
- Detect semantic similarity

Formula:
---------
Cosine(A,B) =
Σ(Ai × Bi)
------------------------------
√(ΣAi²) × √(ΣBi²)

C. Jaccard Similarity
---------------------

Purpose:
- Detect phrase-level similarity

Formula:
---------
J(A,B) =
|A ∩ B|
---------
|A ∪ B|


11. FINAL HYBRID FORMULA
========================

The project combines both algorithms:

FinalScore =
0.7 × CosineSimilarity
+
0.3 × JaccardSimilarity

Reason:
-------
- 70% weight → Semantic similarity
- 30% weight → Phrase continuity


12. CLASSIFICATION LOGIC
========================

Threshold:
----------
60%

Rules:
------
- Similarity ≥ 60% → FLAGGED
- Similarity < 60% → ACCEPTED


13. EXAMPLE
===========

New Title:
-----------
Brain Tumor Detection using Deep Learning

Existing Title:
---------------
Deep Learning Model for Brain Tumor Classification

Output:
-------
Similarity: 67%
Status: FLAGGED

Reason:
-------
- Similar topic
- Similar keywords
- Similar phrase structure


14. DASHBOARD WORKING
=====================

The dashboard dynamically calculates:
- Total Titles
- Accepted Titles
- Flagged Titles

All counts are fetched directly from the database.


15. DATABASE STRUCTURE
======================

Users Table:
------------
Stores:
- Name
- Email
- Role
- Password

Titles Table:
-------------
Stores:
- Title
- Similarity
- Status
- Date-Time


16. DOCKER EXPLANATION
======================

Docker runs each service independently.

Benefits:
---------
- Scalability
- Isolation
- Easy deployment


17. HOW TO RUN THE PROJECT
==========================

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


18. PROJECT OUTPUT
==================

Example Input:
--------------
Machine Learning Based Air Pollution Detection

Example Output:
---------------
Similarity: 76.5%
Status: FLAGGED


19. PROJECT STRENGTHS
=====================

- Real-time similarity detection
- Hybrid similarity model
- Short-text optimization
- Dashboard analytics
- Microservice architecture
- Lightweight processing
- Academic use case


20. LIMITATIONS
================

Current limitations:
--------------------
- Uses keyword-based similarity
- Not deep semantic AI

Future improvements:
--------------------
- BERT embeddings
- NLP transformers
- Semantic search
- Multi-university integration


21. WHAT TO SAY IN FINAL REVIEW
===============================

Short Explanation:
------------------
"Our project is a web-based automated title verification system that checks similarity between newly submitted research titles and existing titles using a hybrid TF-IDF, Cosine Similarity, and Jaccard Similarity model."

Why Hybrid Model?
-----------------
"Cosine similarity captures semantic similarity while Jaccard similarity captures phrase-level similarity. Combining both improves accuracy."

Why Docker?
------------
"Docker helps run all backend services independently and ensures scalability and easier deployment."


22. PROJECT COMPLEXITY
======================

Let:
- N = Number of titles
- V = Vocabulary size

Complexities:
-------------
TF-IDF Construction → O(NV)
Cosine Similarity → O(V)
Overall Complexity → O(NV)

Since research titles are short texts:
- Vocabulary remains small
- Performance remains fast


23. FINAL SUMMARY
=================

Title Verifier is a full-stack AI-assisted research title similarity detection platform that uses NLP preprocessing, 
TF-IDF vectorization, Cosine Similarity, Jaccard Similarity, 
and Dockerized microservices to automate academic research title verification efficiently and accurately.
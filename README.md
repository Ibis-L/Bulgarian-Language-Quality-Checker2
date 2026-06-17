In this project we made a Bulgarian Language Quality Checker.
It consist of 3 parts:
1>Ingestion  2>Language Detection  3>Score Calculation

### 1>Ingestion:
Here I make sure to get the text from the document, to get text from audio, whisper model is used

### 2>Langauge Detection:
langdetect is used to detect the language, it is a machine learning or more like a statiscal model that use ngram in order to check the most often comming words or pair of charaters in the languages and give percantage of it being to that particular language

### 3>Scoring:
In scoring, in order to calculatescore for grammer, vocabulary, fluency, register consistency I used the llama model deployed on hugging face and as for thr spelling score I used spelling checking against the Bulgarian Dictionary, checking the words that are not present

Then in analyzer we calculate the complete score using the formula = grammar_score*0.30 + vocabulary_score*0.25 + fluency_score*0.20 + spelling_score*0.15 + register_score*0.10

### Scope of improvement:
In pdfs using OCR and use of more stronger models with more parameters like XLM-Roberta for language detection instead of just matching, we can also calcul;ate fluency use perplexity formula => e^Loss

We can run this project locally or deploy it to the web.

### 4> Web Interface (New!)
A sleek, modern React frontend (`ui/`) has been added. It connects to a Flask backend (`server.py`) which acts as an API wrapper for the analyzer.

---

## Local Setup & Running

**1. Start the Backend API (Terminal 1)**
```bash
python server.py
```
*Runs on http://127.0.0.1:5000*

**2. Start the React Frontend (Terminal 2)**
```bash
cd ui
npm install
npm run dev
```
*Runs on http://localhost:5173*

---

## Deployment Guide

To host this on the web:
1. **Push your code** to GitHub.
2. **Backend (Render):**
   - Create a Web Service on Render linked to your repository.
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `gunicorn server:app`
3. **Frontend (Vercel):**
   - Create a new project on Vercel linked to your repository.
   - Set Root Directory to `ui`.
   - Add Environment Variable: `VITE_API_URL` set to your Render backend URL.
   - Deploy!
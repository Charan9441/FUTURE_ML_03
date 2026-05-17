# AI Resume Screening & Candidate Ranking System

A professional, entirely local offline Applicant Tracking System (ATS) powered by NLP and Machine Learning. Built with FastAPI and a modern React/TailwindCSS glassmorphism dashboard.

## 🚀 Features
- **100% Offline**: No OpenAI or external APIs used. Data privacy is guaranteed.
- **Local Dataset Ingestion**: Automatically scans local `datasets/resumes` and `datasets/job_descriptions` folders in batch mode.
- **Online Processing Mode**: Direct `.pdf` and `.txt` file uploads via the UI for instant NLP processing and ranking.
- **NLP Text Processing**: Uses `NLTK` for tokenization/lemmatization and `spaCy` for Named Entity Recognition (NER) skill extraction.
- **Machine Learning Similarity**: Calculates Resume-to-Job match scores using `scikit-learn`'s TF-IDF and Cosine Similarity.
- **Skill Gap Analysis**: Automatically identifies missing required skills.
- **Glassmorphism Dashboard**: A premium Dark Mode UI built with React, Vite, TailwindCSS v4, and Recharts.

## 📁 Project Structure
```text
ai-resume-screener/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI Routes
│   │   ├── core/         # Config & Env Vars
│   │   ├── models/       # SQLite Database Models
│   │   ├── nlp/          # NLP Pipeline (spaCy, scikit-learn, NLTK)
│   │   ├── schemas/      # Pydantic validation DTOs
│   │   └── services/     # Local dataset loader & core logic
│   └── main.py           # FastAPI Entry point
├── frontend/
│   ├── src/
│   │   ├── components/   # React UI Components (Sidebar, Table, Profile)
│   │   ├── pages/        # Dashboard layout
│   │   └── App.jsx       # Routing
│   └── package.json
└── datasets/
    ├── resumes/          # Drop PDF/TXT resumes here
    ├── job_descriptions/ # Drop CSV/TXT job descriptions here
    └── processed/        # System automatically moves files here
```

## 🛠️ Tech Stack
**Backend:** Python 3.10+, FastAPI, SQLite, SQLAlchemy, pandas, pdfplumber, NLTK, spaCy, scikit-learn.
**Frontend:** React 19, Vite, TailwindCSS v4, Recharts, Lucide React, Axios.

## ⚙️ How to Run Locally

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Or `venv\Scripts\activate` on Windows
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn app.main:app --reload
```
The API docs will be available at `http://localhost:8000/docs`

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The dashboard will be available at `http://localhost:5173/`

### 3. Processing Resumes
There are two ways to process resumes in the system:

**Offline Batch Mode:**
1. Drop your `.csv` or `.txt` job descriptions into `datasets/job_descriptions/`
2. Drop your `.pdf` or `.txt` resumes into `datasets/resumes/`
3. Click **"Scan Local Datasets"** in the Frontend Dashboard to trigger the bulk NLP pipeline!

**Online Upload Mode:**
1. Select a Job from the Jobs table in the dashboard.
2. Click **"Upload Resume"** to directly select a `.pdf` or `.txt` file from your computer.
3. The resume will be instantly processed, scored, and added to your dashboard.

## 🎓 Academic / Interview Notes
This project demonstrates end-to-end Machine Learning deployment:
1. **Data Engineering**: Handling memory-efficient chunked CSV reading with pandas.
2. **NLP**: Building a local pipeline without relying on paid APIs.
3. **Algorithms**: Using TF-IDF vectorization and cosine similarity mathematics.
4. **Full-Stack Integration**: Connecting a complex ML backend to a reactive frontend via REST APIs.


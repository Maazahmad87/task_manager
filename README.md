# Project Management Web Application

A full-stack project management web application with role-based access control, task tracking, and a Machine Learning service to predict task overdue probabilities.

## Tech Stack
- **Frontend**: React, Vite, React Router DOM
- **Backend**: Node.js, Express, MongoDB, Mongoose, JWT
- **ML Service**: Python, FastAPI, Scikit-Learn
- **Database**: MongoDB

## Architecture
The repository is structured as a monorepo containing three separate services:
1. `backend`: The Node.js API service
2. `frontend`: The React UI
3. `ml-service`: The Python API for ML inference

## Local Development Setup

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- MongoDB (Running locally on `mongodb://localhost:27017` or cloud URI)

### 1. ML Service (Python)
Navigate to `ml-service/`:
```bash
cd ml-service
python -m venv venv

# Windows
venv\Scripts\activate
# Mac/Linux
source venv/bin/activate

pip install -r requirements.txt

# Train the model with synthetic data (creates overdue_model.pkl)
python train_model.py

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```
The ML service will run on `http://localhost:8000`.

### 2. Backend (Node.js)
Open a new terminal and navigate to `backend/`:
```bash
cd backend
npm install

# Start the server (defaults to port 5000)
npm run dev
# or
node server.js
```
The Backend API will run on `http://localhost:5000`. It will attempt to connect to `mongodb://localhost:27017/project_management`. 
If you want to use a cloud DB, you can set `MONGO_URL` in an `.env` file inside `backend/`.

### 3. Frontend (React)
Open a new terminal and navigate to `frontend/`:
```bash
cd frontend
npm install
npm run dev
```
The Frontend UI will run on `http://localhost:5173`.

## Deployment to Railway
Since Railway supports monorepos natively via Nixpacks, you can easily deploy all three services from this single GitHub repository.

1. Create a Railway account and link your GitHub.
2. Provision a **MongoDB** database in Railway.
3. Click "New Service" -> "GitHub Repo" and select this repository.
4. Railway will detect the folders. You will need to create **three separate services** from the same repo by configuring the `Root Directory` in the settings for each service:
   - **Backend Service**: Set Root Directory to `/backend`. Add environment variables: `MONGO_URL` (use Railway's internal DB URL), `JWT_SECRET`, `ML_SERVICE_URL` (URL of the deployed ML service).
   - **Frontend Service**: Set Root Directory to `/frontend`. Add environment variable: `VITE_API_URL` (URL of the deployed backend service).
   - **ML Service**: Set Root Directory to `/ml-service`. 
5. Railway's Nixpacks will automatically build and deploy each service.

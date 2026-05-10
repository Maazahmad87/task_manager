# Full-Stack Deployment Guide (Railway & MongoDB Atlas)

This guide provides step-by-step instructions on deploying your Task Management MERN application.

---

## 1. MongoDB Atlas Configuration

You have already provided the connection URL:
`mongodb+srv://khanmaazahmad87_db_user:6g7EhBAL9FzTfwWb@taskmanager.up91rpy.mongodb.net/?appName=taskmanager`

**Important Steps on MongoDB Atlas:**
1. Log into your MongoDB Atlas dashboard.
2. Go to **Network Access** under the Security tab.
3. Click **Add IP Address**.
4. Select **Allow Access from Anywhere** (`0.0.0.0/0`) since Railway IP addresses are dynamic.
5. Click **Confirm**.

---

## 2. GitHub Preparation

Before deploying to Railway, push all your code to a GitHub repository:
1. `git add .`
2. `git commit -m "Production ready changes"`
3. `git push origin main`

*(Make sure `.env` files are NOT pushed to GitHub. The updated `.gitignore` takes care of this).*

---

## 3. Deploying the Backend on Railway

Railway supports "Monorepo" deployments, meaning we can deploy both the backend and frontend from the same GitHub repository as separate services.

### Steps:
1. Log in to [Railway.app](https://railway.app/).
2. Click **New Project** -> **Deploy from GitHub repo**.
3. Select your repository.
4. Railway might automatically detect the folders. If not, don't worry. Click **Add a Service** -> **GitHub Repo** again if you need to add the second service later.

### Configuring the Backend Service:
1. Go to the newly created service settings in Railway.
2. Under **General** -> **Root Directory**, enter: `/backend`
3. Under **Build** -> **Build Command**, enter: `npm install`
4. Under **Build** -> **Start Command**, enter: `npm start`
5. Go to the **Variables** tab and add the following Environment Variables:

| Variable Name | Value |
| --- | --- |
| `MONGO_URL` | `mongodb+srv://khanmaazahmad87_db_user:6g7EhBAL9FzTfwWb@taskmanager.up91rpy.mongodb.net/?appName=taskmanager` |
| `JWT_SECRET` | *(Create a strong random string, e.g., `super_secret_jwt_key_123!`)* |
| `NODE_ENV` | `production` |
| `PORT` | `5000` |

6. Go to the **Networking** tab and click **Generate Domain**. Note this URL (e.g., `https://backend-production.up.railway.app`). You will need it for the frontend.

*Now go back to the Backend **Variables** tab and add:*
| Variable Name | Value |
| --- | --- |
| `FRONTEND_URL` | *(The URL of your frontend, which we will get in the next step. E.g., `https://frontend.up.railway.app`. This is used for strict CORS).* |

---

## 4. Deploying the Frontend on Railway

1. In your Railway project, click **New** -> **GitHub Repo**.
2. Select the same repository again.

### Configuring the Frontend Service:
1. Go to the Settings of this second service.
2. Under **General** -> **Root Directory**, enter: `/frontend`
3. Under **Build** -> **Build Command**, enter: `npm install && npm run build`
4. Under **Build** -> **Start Command**, enter: `npm run start` (Note: we use `serve` package configured in package.json to serve the dist folder).
5. Go to the **Variables** tab and add:

| Variable Name | Value |
| --- | --- |
| `VITE_API_URL` | *(The Backend Domain you generated earlier + `/api`. E.g., `https://backend-production.up.railway.app/api`)* |

6. Go to the **Networking** tab and click **Generate Domain**. This is the URL your users will visit.
*(Remember to copy this URL and paste it into the backend's `FRONTEND_URL` variable).*

---

## 5. Summary of Security & Production Features Implemented

- **Helmet**: Sets secure HTTP headers automatically.
- **Express Rate Limit**: Prevents DDoS and brute-force attacks by limiting API requests per IP.
- **Express Mongo Sanitize**: Prevents NoSQL injection attacks.
- **Compression**: Gzip compression for faster response times.
- **Morgan**: Logs HTTP requests for easier debugging in the Railway console.
- **React Hot Toast**: Beautiful, non-blocking UI notifications.
- **Proper Global Error Handling**: Centralized error responses so the frontend always receives clean, structured JSON errors rather than HTML stack traces.
- **CORS Protection**: Configured to only allow requests from your specific Frontend URL in production.

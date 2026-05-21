# Frontend Deployment Guide (Firebase)

This guide provides step-by-step instructions for deploying the Next.js frontend to Firebase Hosting, including the initial setup and future updates.

## 🛠️ Initial One-Time Setup

1.  **Install Firebase CLI**:
    ```powershell
    npm install -g firebase-tools
    ```

2.  **Login to Firebase**:
    ```powershell
    firebase login
    ```

3.  **Initialize Project**:
    Run this in the `frontend` directory:
    ```powershell
    firebase init
    ```
    - Select **Hosting**.
    - Select your project (`hexacoreclasses-b5dfe`).
    - Public directory: **out**
    - Configure as a single-page app: **Yes**
    - Set up automatic builds/deploys with GitHub: **No**

---

## 🚀 Regular Deployment (Updated Changes)

Follow these steps every time you make changes to the code and want to push them to the live website.

### 1. Build with Production URL (CRITICAL)
Next.js needs the production API URL "baked" into the code during the build process. If you run a normal `npm run build`, it might use `localhost`. Use this command to force the production URL:

**Windows (PowerShell):**
```powershell
$env:NEXT_PUBLIC_API_BASE_URL="https://api.hexacoreclasses.in/api"; npm run build
```

**Mac/Linux (Bash):**
```bash
NEXT_PUBLIC_API_BASE_URL="https://api.hexacoreclasses.in/api" npm run build
```

### 2. Deploy to Firebase
Once the build is finished and the `out` folder is updated, run:
```powershell
firebase deploy
```

---

## 🔍 Troubleshooting

-   **"ERR_CONNECTION_REFUSED" or "localhost" errors**: This means you forgot to use the special environment variable during the build. Repeat Step 1 and 2.
-   **Static Route Error**: If the build fails on dynamic routes, ensure you have implemented `generateStaticParams` or configured them in `next.config.js`.
-   **CSS/Images missing**: Ensure `images: { unoptimized: true }` is in `next.config.js` for Static Export.

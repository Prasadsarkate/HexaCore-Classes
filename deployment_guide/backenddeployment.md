# Backend Deployment Guide (Oracle VPS)

This guide covers how to build and deploy your Spring Boot Java backend to the Oracle VPS.

## ⚙️ VPS Server Details
- **IP Address**: `129.154.245.133`
- **Domain**: `api.hexacoreclasses.in`
- **SSH User**: `ubuntu`
- **SSH Key**: `ssh-key-2026-03-10.key`

---

## 🚀 Deployment Steps (Updates)

### 1. Build the JAR Locally
Stop your local backend first (if running) so the file isn't locked. Go to the `java-backend` folder and run:
```powershell
mvn clean package -DskipTests
```
This generates: `target/backend-0.0.1-SNAPSHOT.jar`

### 2. Upload to VPS
Use `scp` to copy the file to your server home directory:
```powershell
scp -i "ssh-key-2026-03-10.key" "target\backend-0.0.1-SNAPSHOT.jar" ubuntu@129.154.245.133:~/
```

### 3. Start the Backend on VPS
Login to the server and restart the process.

**A. Login via SSH:**
```powershell
ssh -i "ssh-key-2026-03-10.key" ubuntu@129.154.245.133
```

**B. Stop Old Backend:**
```bash
sudo pkill -f 'java -jar'
```

**C. Start New Backend (Background):**
```bash
nohup java -jar backend-0.0.1-SNAPSHOT.jar > app.log 2>&1 &
```
*The `nohup` command ensures the backend keeps running even after you logout.*

---

## 🛠️ One-Time Setup (Nginx & SSL)

If the server is new, you must setup Nginx to handle HTTPS:

1.  **Install Nginx**: `sudo apt install nginx certbot python3-certbot-nginx -y`
2.  **Config**: Edit `/etc/nginx/sites-available/default` to proxy requests from port 80/443 to `localhost:8080`.
3.  **SSL**: Run `sudo certbot --nginx -d api.hexacoreclasses.in` to get the certificate.

---

## 🔍 Troubleshooting

-   **Database Error**: Ensure the production database user/password in `application.properties` (or passed as args) matches yours.
-   **File Lock Error**: If `mvn clean` fails, stop your local backend before building.
-   **SSL Mismatch**: Always ensure the frontend uses `https://` for the API URL if the frontend itself is on HTTPS.

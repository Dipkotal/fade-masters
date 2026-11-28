# Fade Masters

Fade Masters is a full-stack India grooming & salon marketplace built with **zero external npm dependencies** on Node.js (`>=22.5`), built-in `node:sqlite`, and a responsive PWA frontend.

---

## Launch 100% Free on the Internet ($0 / No Credit Card)

### Step 1 — Upload to GitHub (No `git` Command Required)
1. Go to [github.com](https://github.com) and create a new repository (e.g. `fade-masters`).
2. Click **uploading an existing file** on GitHub (or use **GitHub Desktop**).
3. Upload everything inside `fade-masters-project` **except** `data/` and `.env` (keep `server.js`, `package.json`, `index.html`, `manifest.webmanifest`, `sw.js`, `render.yaml`, `css/`, `js/`, `scripts/`, `assets/`).

### Step 2 — Deploy Free on Render
1. Go to [render.com](https://render.com) and sign in with GitHub.
2. Click **New + -> Blueprint** and choose your `fade-masters` repo.
3. Render reads `render.yaml` (`plan: free` — **$0/month**, no paid disk or credit card required).

> **Keep Data Saved on Render Free Tier:** Render's free tier wipes local files when the server sleeps after 15 minutes idle. To keep your SQLite database permanently saved for free, create a free private storage bucket (e.g. **Supabase Storage**) and set `CLOUD_BACKUP_URL` + `CLOUD_BACKUP_TOKEN` in Render's **Environment** tab:
> - Example Supabase Storage URL: `https://<project-ref>.supabase.co/storage/v1/object/<private-bucket>/fade-masters.sqlite`
> - `CLOUD_BACKUP_TOKEN`: your Supabase service key.
> - On startup `scripts/cloud-sync.js pull` restores the snapshot; on edits and shutdown `server.js` safely uploads `VACUUM INTO` snapshots, and uploaded photos (`/uploads/*`) are automatically backed up & restored from the same Supabase Storage bucket.
> - Optional production environment variables: `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (for live Razorpay UPI/Card online payments) and `ADMIN_KEY` (for moderating flagged listings via `/api/admin/reports`).
> - Whenever you later want an always-on server with an attached disk instead, swap `render.yaml` with `render-paid.yaml`.

### Step 3 — Verify Locally & Run Tests
```powershell
npm start
npm run check
```
Open `http://127.0.0.1:3000`.

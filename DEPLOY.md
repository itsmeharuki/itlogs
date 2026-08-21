# ============================================================
# HOSTINGER DEPLOYMENT GUIDE - ItLogs
# ============================================================
# This file documents how to deploy ItLogs to Hostinger.
# Read this before deploying.
# ============================================================

## Architecture: Shared Database

```
┌─────────────────────┐     ┌─────────────────────────┐
│   LOCAL (dev)       │     │   HOSTINGER (prod)       │
│                     │     │                          │
│  php artisan        │────▶│  public/ (document root) │
│  migrate            │     │                          │
│       │             │     │  deploy.php (webhook)    │
│       ▼             │     │                          │
│  ┌──────────┐       │     │  ┌──────────┐            │
│  │ Hostinger│◀──────┼─────┼──│ Hostinger│            │
│  │ MySQL DB │       │     │  │ MySQL DB │            │
│  └──────────┘       │     │  └──────────┘            │
│  (shared same DB)   │     │  (shared same DB)        │
└─────────────────────┘     └─────────────────────────┘
```

- Both local and production connect to the SAME Hostinger MySQL database
- Schema changes (migrations) are run LOCALLY and reflect in production instantly
- No need to migrate on production — it's the same DB!

---

## Step 1: Hostinger Setup (One-time)

### 1a. Create MySQL Database
1. Login to hPanel → **Databases** → **MySQL Databases**
2. Click **Create Database**
3. Note these values:
   - Database name (e.g., `u123456789_itlogs`)
   - Username (e.g., `u123456789_itlogs`)
   - Password
4. **Important:** Grant ALL PRIVILEGES to the user on the database

### 1b. Import Your Local Schema
Since both local and prod share the same DB, you need to seed the schema:

**Option A: Export from local, import to Hostinger**
```bash
# On your local machine:
mysqldump -u root itlogs > itlogs_schema.sql

# Then upload itlogs_schema.sql to Hostinger:
# hPanel → Databases → phpMyAdmin → Select your DB → Import
```

**Option B: Let local migrate directly to Hostinger**
Just update your local `.env` to point to Hostinger's DB (see Step 2) and run `php artisan migrate`.

### 1c. Setup Git Deploy
1. hPanel → **Website** → **Git** → **Create**
2. Enter your GitHub repo URL
3. Branch: `main`
4. Directory: `/public_html` (or wherever your domain points)
5. **Deploy Script**: `deploy.sh`

Or use the **Webhook Method**:
1. hPanel → **Website** → **Git** → **Deploy Hooks**
2. Set the URL to: `https://your-domain.com/deploy.php?secret=itlogs-deploy-secret-change-me`
3. This triggers on every push to `main`

---

## Step 2: Configure Your Local .env

Update your local `.env` to point to Hostinger's database:

```env
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=u123456789_itlogs
DB_USERNAME=u123456789_itlogs
DB_PASSWORD=your_hostinger_password
```

**Why `localhost`?** Hostinger requires you to connect from the same server.
For local development with Hostinger DB, use Hostinger's database host:
```env
DB_HOST=mysql.hostinger.com
```
(Or check hPanel → Databases for the actual host address)

### Local Development Alternative
If connecting to Hostinger's DB from local is slow, keep using your local SQLite/MySQL for dev and sync periodically:
```bash
# Export local data
mysqldump -u root itlogs > local_backup.sql

# Import to Hostinger
# Upload local_backup.sql via phpMyAdmin
```

---

## Step 3: First Deployment

### Via Git (Recommended)
```bash
git add .
git commit -m "Initial deployment setup"
git push origin main
```

Hostinger will automatically:
1. Pull your code
2. Run `deploy.sh`
3. Install dependencies
4. Build frontend assets
5. Cache config/routes/views

### Via Webhook
```bash
git push origin main

# Then trigger deploy manually:
curl -X POST "https://your-domain.com/deploy.php?secret=itlogs-deploy-secret-change-me&force"
```

---

## Step 4: After Deployment

### Run migrations LOCALLY
Since it's a shared database, just run locally:
```bash
php artisan migrate
```
This updates the schema for BOTH local and production.

### Generate APP_KEY (if first deploy)
Edit `.env` on Hostinger (via File Manager) and paste the APP_KEY from your local `.env`.

### Update APP_URL
Edit `.env` on Hostinger:
```env
APP_URL=https://your-domain.com
```

---

## Day-to-Day Workflow

```
1. Make changes locally
2. Test locally (php artisan serve)
3. Run migrations locally if needed (php artisan migrate)
4. git push origin main
5. Hostinger auto-deploys via deploy.sh / webhook
6. Done! Production is updated.
```

---

## Troubleshooting

### 500 Error
- Check `.env` on Hostinger has correct DB credentials
- Check `storage/logs/laravel.log` via File Manager
- Make sure `storage/` and `bootstrap/cache/` have 775 permissions

### Assets not loading
- Make sure `npm run build` ran (check deploy.sh output)
- Check that `public/build/` directory exists on Hostinger

### Database connection refused
- Use `localhost` as DB_HOST on Hostinger (not 127.0.0.1)
- Verify database credentials in hPanel → Databases

### CORS errors
- Update `APP_URL` in Hostinger's `.env` to your actual domain

---

## File Structure on Hostinger

```
public_html/              (document root = your domain)
├── public/               ← All web requests go here
│   ├── index.php
│   ├── deploy.php        ← DELETE after deployment for security
│   ├── build/            ← Compiled frontend assets
│   └── ...
├── app/
├── bootstrap/
├── config/
├── database/
├── resources/
├── routes/
├── storage/
├── vendor/               ← Composer dependencies
├── .env                  ← Production environment
├── deploy.sh
└── artisan
```

**Important:** On Hostinger, the document root should point to the project root (not `public/`), and the `.htaccess` in `public/` handles routing.

If Hostinger forces document root to `public/`, you'll need a `.htaccess` in the root that forwards to `public/`:
```apache
RewriteEngine On
RewriteRule ^(.*)$ public/$1 [L]
```

---

## Security Notes

1. **DELETE `public/deploy.php`** after successful deployment
2. Keep `APP_DEBUG=false` in production
3. Never commit `.env` (it's in `.gitignore`)
4. The deploy secret should be a strong random string

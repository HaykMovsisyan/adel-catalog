# Deployment — ADEL X-Road Service Catalogue

Static SPA — no Node.js, no process, no backend required on the server. Build
locally (or in CI), copy `dist/` to the VM, serve it with nginx. This mirrors
exactly how the existing RIA Angular frontend is deployed on the same VM
(see the `docs` workspace: `x-road-catalogue/ria-collector-frontend-setup-ISAADemo.md`).

## Topology

Deploys under `/adel/`, alongside the existing apps on `3.67.207.224`:

```
nginx :80 ──┬── /catalogue/       → RIA Angular frontend
            ├── /catalogue-data/  → collector's JSON output (shared data source)
            └── /adel/            → this app
```

Both `/catalogue/` and `/adel/` read the **same** `/catalogue-data/ISAADemo/index.json`
— this app doesn't need its own copy of the collector or its own data pipeline.

## 1. Build

From this project directory, on any machine with Node.js (build machine only —
not needed on the VM):

```bash
npm install
npm run build
```

Output lands in `dist/`. `base: '/adel/'` is already set in `vite.config.ts`,
so all asset paths in the build are correctly prefixed — if you ever deploy
to a different path, update `base` there (and the nginx location below) to
match before building.

## 2. Copy to the VM

From a local terminal (not the VM's SSH session), fill in your key path:

```powershell
scp -i "C:\path\to\your-key.pem" -r "dist" ubuntu@3.67.207.224:/tmp/adel-dist
```

## 3. On the VM

```bash
sudo mkdir -p /var/www/adel
sudo rm -rf /var/www/adel/*
sudo mv /tmp/adel-dist/* /var/www/adel/
```

## 4. nginx — add the `/adel/` location

Edit the existing `/etc/nginx/sites-available/catalogue` (the same file that
already serves `/catalogue/` and `/catalogue-data/`) and add:

```nginx
location /adel/ {
    alias /var/www/adel/;
    index index.html;
    try_files $uri $uri/ /adel/index.html;
}
```

Full file, for reference (existing blocks + the new one):

```nginx
server {
    listen 80;
    server_name 3.67.207.224;

    location = / {
        return 302 /catalogue/;
    }

    location /catalogue/ {
        alias /var/www/catalogue-frontend/;
        index index.html;
        try_files $uri $uri/ /catalogue/index.html;
    }

    location /catalogue-data/ISAADemo/ {
        alias /var/lib/catalogue-data/ISAADemo/;
        autoindex off;
    }

    location /adel/ {
        alias /var/www/adel/;
        index index.html;
        try_files $uri $uri/ /adel/index.html;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 5. Verify

```bash
curl -s http://3.67.207.224/adel/config.json          # should return the JSON config, not 404
curl -sI http://3.67.207.224/adel/                     # should return 200
```

Then browse to `http://3.67.207.224/adel/`. Data should load from
`/catalogue-data/ISAADemo/index.json` automatically (`public/config.json`
already points there) — same-origin, no CORS setup needed.

## Updating after a code change

Repeat steps 1–3. No nginx change needed unless the location block itself
changes. No service restart needed — nginx serves the new static files on
the very next request.

## Updating config without a rebuild

`public/config.json` is copied into `dist/config.json` as-is and fetched by
the app at runtime (not baked into the JS bundle) — same pattern as the
Angular app's `assets/config.json`. To change the poll interval, add another
instance, or repoint the data source, just edit
`/var/www/adel/config.json` directly on the VM:

```bash
sudo nano /var/www/adel/config.json
```

No rebuild, no redeploy, no restart — takes effect on the next page load.

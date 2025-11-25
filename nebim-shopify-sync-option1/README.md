# Nebim V3 → Shopify Sync (Login'siz, Codespaces için)

Bu paket, Nebim V3 MSSQL veritabanındaki ürünleri Shopify'a aktarmak ve
MySQL üzerinde log / mapping tutmak için hazırlanmış sade bir backend + frontend yapısıdır.

## Yapı

- `backend/` – Node.js + Express API
- `frontend/` – Next.js 14 panel (giriş ekranı yok, direkt dashboard açılır)
- `backend/db/schema.sql` – MySQL tablo şeması (sync_state, product_mappings, sync_logs, stock_cache)

## Çalıştırma (GitHub Codespaces içinde)

1. Codespace açtıktan sonra:

```bash
cd backend
npm install
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS syncdb;"
mysql -u root -p syncdb < db/schema.sql
```

`.env` dosyasını `backend/.env` içine doldur:

```env
SHOPIFY_SHOP=delfieestore.myshopify.com
SHOPIFY_TOKEN=shpat_xxx
SHOPIFY_API_VERSION=2024-10

NEBIM_SQL_HOST=10.34.68.20
NEBIM_SQL_USER=nebimv3adminuser
NEBIM_SQL_PASS=***
NEBIM_SQL_DB=V3_Duman

MYSQL_HOST=127.0.0.1
MYSQL_USER=root
MYSQL_PASS=***
MYSQL_DB=syncdb

IMAGE_ROOT=/workspaces/nebim-shopify-sync/images

OPENAI_API_KEY=YOUR_KEY_OR_DUMMY
PORT=5050
```

Sonra backend'i başlat:

```bash
cd backend
npm start
```

2. Frontend:

```bash
cd frontend
npm install
npm run dev
```

ve `http://localhost:3000` adresinden panele gir.

Panelde:
- `Sync Products` → Nebim'den ürünleri çekip Shopify'a atar
- `Sync Stocks` → Nebim stoklarını MySQL `stock_cache` tablosuna yazar
- Dashboard'da son sync zamanları ve eşleşen ürünleri görürsün.
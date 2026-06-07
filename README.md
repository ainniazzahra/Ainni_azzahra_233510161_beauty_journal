# ✨ Beauty Journal

Sistem Pencatatan Perawatan Skincare Berbasis Web — dibangun dengan Next.js 15, TypeScript, Prisma ORM, PostgreSQL (Neon), dan Auth.js.

---

## 🛠️ Teknologi

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Prisma ORM**
- **PostgreSQL** via [Neon Database](https://neon.tech)
- **Auth.js v5 (NextAuth)**
- **bcryptjs** — enkripsi password
- **Zod** — validasi schema
- **date-fns** — format tanggal
- **react-hot-toast** — notifikasi

---

## 📁 Struktur Folder

```
beauty-journal/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── (dashboard)/       # Route group dengan layout sidebar
│   │   │   ├── layout.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── products/page.tsx
│   │   │   ├── skincare-logs/page.tsx
│   │   │   ├── skin-conditions/page.tsx
│   │   │   └── treatment-history/page.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts
│   │   │   │   └── register/route.ts
│   │   │   ├── products/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── skincare-logs/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── skin-conditions/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   └── treatment-history/route.ts
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── globals.css
│   │   └── layout.tsx
│   ├── auth.ts                # Auth.js konfigurasi
│   ├── middleware.ts           # Route protection
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── Sidebar.tsx
│   │   │   └── TopNavbar.tsx
│   │   └── ui/
│   │       ├── Modal.tsx
│   │       ├── ConfirmDeleteModal.tsx
│   │       └── EmptyState.tsx
│   ├── lib/
│   │   ├── prisma.ts
│   │   └── validations.ts
│   └── types/index.ts
├── .env.example
├── next.config.ts
├── tailwind.config.ts
└── package.json
```

---

## 🚀 Cara Menjalankan Project

### 1. Clone / Download Project

```bash
# Jika dari git
git clone https://github.com/username/beauty-journal.git
cd beauty-journal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Isi file `.env` dengan nilai yang sesuai:

```env
# Dapatkan dari https://neon.tech
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/beauty_journal?sslmode=require"
DIRECT_URL="postgresql://user:pass@ep-xxx.neon.tech/beauty_journal?sslmode=require"

# Generate dengan: openssl rand -base64 32
AUTH_SECRET="your-secret-key-minimum-32-chars"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Setup Neon Database

1. Buka [neon.tech](https://neon.tech) dan buat akun gratis
2. Buat project baru → pilih region terdekat
3. Copy **Connection String** ke `DATABASE_URL` dan `DIRECT_URL` di `.env`

### 5. Migrate Database

```bash
# Generate Prisma client
npm run db:generate

# Jalankan migrasi (buat tabel di database)
npm run db:migrate
```

Saat diminta nama migrasi, ketik: `init`

Alternatif tanpa migration history:
```bash
npm run db:push
```

### 6. Jalankan Development Server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

---

## 🗄️ Database Management

```bash
# Buka Prisma Studio (GUI database)
npm run db:studio

# Generate ulang Prisma client setelah ubah schema
npm run db:generate

# Reset database (HATI-HATI: menghapus semua data)
npx prisma migrate reset
```

---

## ☁️ Deploy ke Vercel

### 1. Push ke GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/username/beauty-journal.git
git push -u origin main
```

### 2. Import ke Vercel

1. Buka [vercel.com](https://vercel.com)
2. Klik **Add New Project**
3. Import repository dari GitHub
4. Framework: **Next.js** (otomatis terdeteksi)

### 3. Environment Variables di Vercel

Di halaman project Vercel → **Settings** → **Environment Variables**, tambahkan:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | Connection string dari Neon |
| `DIRECT_URL` | Connection string dari Neon (sama) |
| `AUTH_SECRET` | Secret key panjang random |
| `NEXTAUTH_URL` | URL production: `https://beauty-journal.vercel.app` |

### 4. Deploy

Klik **Deploy**. Vercel akan otomatis build dan deploy.

Setelah deploy, jalankan migrasi production:

```bash
# Di terminal lokal dengan DATABASE_URL production
npx prisma migrate deploy
```

---

## 📋 Fitur Lengkap

| Fitur | Status |
|-------|--------|
| Register & Login | ✅ |
| Logout | ✅ |
| Middleware Protection | ✅ |
| Dashboard dengan statistik | ✅ |
| CRUD Produk Skincare | ✅ |
| Pencarian Produk | ✅ |
| CRUD Catatan Pemakaian | ✅ |
| CRUD Kondisi Kulit | ✅ |
| Riwayat Perawatan | ✅ |
| Filter Tanggal | ✅ |
| Responsive Design | ✅ |
| Toast Notification | ✅ |
| Empty State | ✅ |

---

## 🔐 Keamanan

- Password di-hash menggunakan **bcryptjs** dengan salt 12 rounds
- Session menggunakan **JWT strategy**
- Route protection via **Next.js Middleware**
- Input validation via **Zod**
- Data isolation per user (setiap user hanya bisa akses data miliknya)

---

## 📞 Troubleshooting

**Error: Cannot find module '@prisma/client'**
```bash
npm run db:generate
```

**Error: Database connection failed**
- Pastikan `DATABASE_URL` di `.env` sudah benar
- Cek koneksi internet
- Pastikan database Neon masih aktif (free tier bisa sleep)

**Error: AUTH_SECRET not set**
- Generate secret: `openssl rand -base64 32`
- Tambahkan ke `.env`

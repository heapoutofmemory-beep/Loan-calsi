# Quick Commands Reference

Run from **root directory** (`/Users/vinodkumar/Documents/Bank-Apps/Loan-calsi`)

## 🚀 Start Here (First Time)

```bash
npm run install:all
npm run dev
```

## 📦 Installation

```bash
npm run install:all        # Install everything (backend + frontend)
npm run install:backend    # Backend only
npm run install:frontend   # Frontend only
```

## 🔧 Development

```bash
npm run dev                # Backend + Frontend (both running)
npm run dev:backend        # Backend only (port 5000)
npm run dev:frontend       # Frontend only (port 3000)
```

## 🏗️ Production

```bash
npm start                  # Build & run single server (port 5000)
npm run build             # Build frontend only
```

## 🧹 Clean & Reset

```bash
npm run clean:all         # Remove everything
npm run install:all       # Reinstall everything
```

## 🧪 Testing

```bash
npm run test              # Run all tests
npm run test:frontend     # Frontend tests only
```

---

## What Each Does

| Command | Frontend | Backend | Purpose |
|---------|----------|---------|---------|
| `npm run dev` | ✅ :3000 | ✅ :5000 | **Development** - Both with hot reload |
| `npm start` | ✅ :5000 | ✅ :5000 | **Production** - Single server |
| `npm run build` | ✅ | - | Build React for production |
| `npm run install:all` | ✅ | ✅ | Install all dependencies |

---

## Ports

- **Frontend (dev):** http://localhost:3000
- **Backend:** http://localhost:5000
- **Production (both):** http://localhost:5000

---

## Quick Fixes

```bash
# Something broken?
npm run clean:all
npm run install:all
npm run dev

# Port in use?
lsof -ti:5000 | xargs kill -9  # Port 5000
lsof -ti:3000 | xargs kill -9  # Port 3000
```

---

See [SCRIPTS_GUIDE.md](./SCRIPTS_GUIDE.md) for detailed documentation.

# 🎮 Tetris — Classic Block Puzzle

A premium, retro-futuristic Tetris game built with **React + TypeScript + Vite**, containerized and ready for **Google Cloud Run** deployment.

![Tetris Screenshot](https://img.shields.io/badge/Game-Tetris-00f0ff?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0id2hpdGUiPjxwYXRoIGQ9Ik0wIDBoOHY4SDB6TTggMGg4djhIOHpNMTYgMGg4djhoLTh6TTAgOGg4djhIMHpNOCA4aDh2OEg4ek0wIDE2aDh2OEgwek04IDE2aDh2OEg4eiIvPjwvc3ZnPg==)

## ✨ Features

- **SRS Rotation System** — Standard wall kicks for all 7 tetrominoes
- **7-Bag Randomizer** — Fair piece distribution
- **Ghost Piece** — See where your piece will land
- **Hold Piece** — Swap your current piece for later
- **NES-style Scoring** — Single, Double, Triple, Tetris multipliers
- **Level Progression** — Speed increases every 10 lines
- **High Score** — Persisted in localStorage
- **Mobile Controls** — Touch-friendly buttons on smaller screens
- **Responsive Design** — Adapts from desktop down to mobile
- **Line-clear Animation** — Satisfying flash effect on completed rows

## 🎮 Controls

| Key | Action |
|-----|--------|
| `← →` or `A D` | Move left/right |
| `↑` or `W` | Rotate clockwise |
| `Z` | Rotate counter-clockwise |
| `↓` or `S` | Soft drop |
| `Space` | Hard drop |
| `C` or `Shift` | Hold piece |
| `P` or `Esc` | Pause |

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## ☁️ Deploy to Cloud Run

### Prerequisites
- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) installed and authenticated
- A GCP project with billing enabled
- Cloud Run API enabled

### One-command deploy

```powershell
# Using the deploy script (PowerShell)
.\deploy.ps1

# Or with custom project/region
.\deploy.ps1 -ProjectId "my-project" -Region "us-central1"
```

### Manual deploy

```bash
# Enable Cloud Run API
gcloud services enable run.googleapis.com

# Deploy from source (builds via Cloud Build)
gcloud run deploy tetris \
  --source . \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080
```

## 🏗️ Project Structure

```
Cloud-Run/
├── src/
│   ├── main.tsx          # React entry point
│   ├── App.tsx           # Game UI components
│   ├── tetris.ts         # Game engine (SRS, scoring, board logic)
│   ├── useTetris.ts      # React hook for game state management
│   ├── index.css         # Design system (neon dark theme)
│   └── vite-env.d.ts     # Vite type declarations
├── Dockerfile            # Multi-stage build for Cloud Run
├── .dockerignore         # Docker build exclusions
├── deploy.ps1            # One-click deploy script
├── vite.config.ts        # Vite configuration (port 8080)
├── tsconfig.json         # TypeScript configuration
└── index.html            # HTML entry with Google Fonts
```

## 🎨 Tech Stack

- **React 19** — UI rendering
- **TypeScript** — Type safety
- **Vite 5** — Lightning-fast build tooling
- **Vanilla CSS** — Custom neon dark theme with glassmorphism
- **Docker** — Containerized with multi-stage build
- **Google Cloud Run** — Serverless container deployment

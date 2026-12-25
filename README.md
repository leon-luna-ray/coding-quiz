# Coding Quiz 👨🏻‍💻

**🚀 [Live Demo](https://coding-quiz-worker.leon-luna-ray.workers.dev)**

## Overview

An interactive coding quiz application that tests your programming knowledge across **15 different programming languages**! Questions come from a saved question bank that **Google Gemini** adds to every day.

A full-stack AI powered project showcasing modern web development practices, serverless architecture, and AI integration.

## Key Features

- **Question of the Day**: One new question each day, the same for everyone, with the language rotating daily
- **Practice Quizzes**: 10 questions in the language you pick, from easy to hard, favoring ones you haven't seen
- **AI-Written Question Bank**: Gemini writes the questions ahead of time, so quizzes load right away
- **Multi-Language Support**: 15 programming languages including JavaScript, Python, Java, C++, Rust, Elixir, and more
- **Real-time Scoring**: Instant feedback and score tracking throughout the quiz
- **Responsive Design**: Optimized for desktop and mobile devices using TailwindCSS
- **Serverless Architecture**: A single Cloudflare Worker serves both the site and the API
- **Modern Tech Stack**: React 19, Vite, React Router, and Context API

## How It Works

```
React client  ──►  Cloudflare Worker  ──►  D1 database (question bank)
                          ▲
                   nightly schedule  ──►  Google Gemini (writes 1 new question)
```

- **Playing** only reads from the database. It never calls Gemini.
- **Each evening** (Pacific time) a scheduled job asks Gemini for the next day's question, checks it, and saves it. The schedule runs four times so a failed call gets retried. If every try fails, an existing question is featured instead.
- **The question of the day** changes at midnight Pacific, then stays in the bank for practice.
- **The starting bank** has 20 questions per language: 7 easy, 7 medium and 6 hard.
- **Seen questions and the daily result** are stored in the player's browser.

### Supported Languages
- **Systems**: C, C++, Rust, Go
- **Web**: JavaScript, TypeScript, HTML, CSS, PHP  
- **General Purpose**: Python, Java, C#, Swift
- **Specialized**: SQL, Elixir

## Technical Implementation

- **Frontend**: React 19 with functional components and hooks
- **State Management**: A reducer shared through React Context
- **Routing**: React Router for single-page application navigation
- **Styling**: TailwindCSS 4 with custom component classes
- **Build Tool**: Vite for fast development and optimized builds
- **Backend**: Cloudflare Workers with a D1 (SQLite) database
- **AI Integration**: Google Gemini 3.5 Flash-Lite via REST API
- **Hosting**: Cloudflare Workers (static assets + API in one Worker)

## Table of Contents

- [Screenshot](#screenshot)
- [Getting Started](#getting-started)
- [Technologies](#technologies)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [License](#license)
- [Contact](#contact)

## 📸 Screenshot

![Coding Quiz Application](./src/assets/img/scn2.png)
![Coding Quiz Application](./src/assets/img/scn1.png)

## 🚀 Getting Started

### Prerequisites
- Node.js 26 (see `.nvmrc`)
- pnpm
- Google AI Studio API key (only for generating questions)
- Cloudflare account (for deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/leon-luna-ray/coding-quiz.git
   cd coding-quiz
   ```

2. **Install dependencies**
   ```bash
   nvm use
   pnpm install
   ```

3. **Create the local database**
   ```bash
   pnpm db:migrate
   ```

4. **Start the app**
   ```bash
   pnpm dev
   ```
   The site and the API both run at `http://localhost:5173`.

You only need a Google AI Studio API key to generate questions. Add it to `.dev.vars`:

```bash
echo "GOOGLE_GEMINI_API_KEY=your_api_key_here" > .dev.vars
```

To run the nightly job locally, start the app and open `http://localhost:5173/cdn-cgi/local/scheduled`.

| Command | What it does |
|---|---|
| `pnpm test` | Runs the tests |
| `pnpm preview` | Runs the production build locally |
| `pnpm seed` | Writes a starting question bank to `migrations/0002_seed.sql` |

## 🔧 Technologies

### Frontend
- **React 19** - Modern UI library with latest features
- **Vite** - Fast build tool and dev server  
- **React Router** - Client-side routing
- **TailwindCSS 4** - Utility-first CSS framework
- **Axios** - HTTP client for API requests

### Backend  
- **Cloudflare Workers** - Serverless edge computing platform
- **Cloudflare D1** - SQLite database for the question bank
- **Google Gemini 3.5 Flash-Lite** - AI model for question generation
- **Wrangler** - Cloudflare Workers development tool

### Development & Deployment
- **Cloudflare Workers** - Hosting for the site and API
- **GitHub Actions** - Deploys on push to `main`
- **Git** - Version control
- **Environment Variables** - Secure configuration management

## 📁 Project Structure

```
coding-quiz/
├── src/                   # React frontend
│   ├── components/        # Reusable UI components
│   ├── contexts/          # React Context providers
│   ├── views/             # Page-level components
│   ├── lib/               # Utility functions and API calls
│   ├── assets/            # Static assets and styles
│   └── App.jsx            # Main application component
├── worker/
│   ├── worker.js          # API routes and the nightly job
│   ├── quiz.js            # Database queries and the question of the day
│   └── generate.js        # Writes and checks questions with Gemini
├── shared/                # Language list and dates, used by both sides
├── migrations/            # Database tables and starting questions
├── scripts/seed.mjs       # Generates the starting questions
├── tests/
├── index.html
├── vite.config.mjs        # Vite configuration
├── wrangler.jsonc         # Cloudflare Worker configuration
└── package.json
```

## Deployment

Pushing to `main` runs the tests, updates the database, and deploys the site and API to the `coding-quiz-worker` Cloudflare Worker with [GitHub Actions](./.github/workflows/deploy.yml). You can also run the workflow by hand from the **Actions** tab.

The database is created once with `npx wrangler d1 create coding-quiz`. Its ID goes in `wrangler.jsonc` as `database_id`.

The GitHub repo needs a `production` environment (**Settings → Environments**) with:

| Type | Name | Value |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | API token with **Workers Scripts: Edit** and **D1: Edit** |
| Variable | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |

The Worker itself needs `GOOGLE_GEMINI_API_KEY` set as a secret in the Cloudflare dashboard, under **Settings → Variables and Secrets**. Secrets are kept between deploys.

To deploy from your machine instead, run `pnpm run deploy`.

## License

This project is licensed under the [MIT](https://opensource.org/licenses/MIT) license.
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Contact

**Ray Luna** - Full-Stack Developer

If you have any questions about the project, want to collaborate, or just want to connect:

- **Email**: leon.luna.ray@gmail.com
- **GitHub**: [leon-luna-ray](https://github.com/leon-luna-ray)
- **Portfolio**: [https://www.rayluna.dev](https://www.rayluna.dev)

---

If you found this project helpful, please consider giving it a star on GitHub!

## Links

- [Live Demo](https://coding-quiz-worker.leon-luna-ray.workers.dev)
- [Project Repository](https://github.com/leon-luna-ray/coding-quiz)

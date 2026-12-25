# QuizCode 👨🏻‍💻

[![Deploy](https://github.com/leon-luna-ray/quizcode/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/leon-luna-ray/quizcode/actions/workflows/deploy.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fquizcode.rayluna.app&label=website)](https://quizcode.rayluna.app/)
[![Last commit](https://img.shields.io/github/last-commit/leon-luna-ray/quizcode/main)](https://github.com/leon-luna-ray/quizcode/commits/main)
[![Node version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fleon-luna-ray%2Fquizcode%2Fmain%2Fpackage.json&query=%24.engines.node&label=node&color=339933)](./package.json)
[![License: MIT](https://img.shields.io/badge/license-MIT-yellow)](https://opensource.org/licenses/MIT)

[🚀 https://quizcode.rayluna.app/](https://quizcode.rayluna.app/)

## Overview

QuizCode! is an interactive coding quiz that tests your programming knowledge across **31 programming languages**, from A(ssembly) to Z(ig)! Questions come from a saved question bank that **Google Gemini** adds to every day.

A full-stack AI powered project showcasing modern web development practices, serverless architecture, and AI integration.

## Key Features

- **Question of the Day**: One new question each day, the same for everyone, rotating through the 15 most popular languages
- **Practice Quizzes**: 10 questions in the language you pick, from easy to hard, favoring ones you haven't seen
- **AI-Written Question Bank**: Gemini writes the questions ahead of time, so quizzes load right away
- **Multi-Language Support**: 31 programming languages, including popular, new, vintage and esoteric ones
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
- **Seen questions, the daily result and the last language picked** are stored in the player's browser.

### Supported Languages
- **Systems**: C, C++, Rust, Go
- **Web**: JavaScript, TypeScript, HTML, CSS, PHP  
- **General Purpose**: Python, Java, C#, Swift
- **Specialized**: SQL, Elixir
- **New**: Gleam, Nim, Odin, Zig
- **Vintage**: Assembly, BASIC, COBOL, Common Lisp, Fortran, Pascal
- **Esoteric**: Brainfuck, Emojicode, HolyC, JSFuck, LOLCODE, Shakespeare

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

![Home page with the question of the day and a language to practice](./docs/images/home.png)
![A JavaScript question with four answers](./docs/images/question.png)

## 🚀 Getting Started

### Prerequisites
- Node.js 26 (see `.nvmrc`)
- pnpm
- Google AI Studio API key (only for generating questions)
- Cloudflare account (for deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/leon-luna-ray/quizcode.git
   cd quizcode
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
| `pnpm seed <migration name> <slug...>` | Writes 20 questions per language to a new migration. Review them before committing. |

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
quizcode/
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
├── public/                # Icons, share card and manifest
├── docs/images/           # README screenshots and old versions
├── index.html
├── vite.config.mjs        # Vite configuration
├── wrangler.jsonc         # Cloudflare Worker configuration
└── package.json
```

## License

This project is licensed under the [MIT](https://opensource.org/licenses/MIT) license.

## Contact

**Ray Luna** - Full-Stack Developer

If you have any questions about the project, want to collaborate, or just want to connect:

- **Email**: leon.luna.ray@gmail.com
- **GitHub**: [leon-luna-ray](https://github.com/leon-luna-ray/)
- **Portfolio**: [https://www.rayluna.dev/](https://www.rayluna.dev/)

---

If you found this project helpful, please consider giving it a star on GitHub!

## Links

- Live site: [https://quizcode.rayluna.app/](https://quizcode.rayluna.app/)
- Repo: [https://github.com/leon-luna-ray/quizcode/](https://github.com/leon-luna-ray/quizcode/)

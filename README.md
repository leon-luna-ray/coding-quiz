# Coding Quiz 👨🏻‍💻

## Overview

An interactive coding quiz application that tests your programming knowledge across **15 different programming languages**! This project leverages **Google AI Studio (Gemini 2.5 Flash)** to dynamically generate unlimited, contextual quiz questions for each programming language.

A full-stack AI powered project showcasing modern web development practices, serverless architecture, and AI integration.

## Key Features

- **AI-Powered Question Generation**: Dynamic quiz questions generated using Google's Gemini 2.5 Flash model
- **Multi-Language Support**: 15 programming languages including JavaScript, Python, Java, C++, Rust, Elixir, and more
- **Real-time Scoring**: Instant feedback and score tracking throughout the quiz
- **Responsive Design**: Optimized for desktop and mobile devices using TailwindCSS
- **Serverless Architecture**: A single Cloudflare Worker serves both the site and the API
- **Modern Tech Stack**: React 19, Vite, React Router, and Context API

## How It Works

### Architecture Overview
```
┌─────────────────┐    HTTP Requests    ┌──────────────────┐    AI Generation    ┌─────────────────┐
│   React Client  │ ──────────────────► │ Cloudflare Worker│ ──────────────────► │  Google Gemini  │
│   (Frontend)    │                     │   (Serverless    │                     │   AI Studio     │
│                 │ ◄────────────────── │    Backend)      │ ◄────────────────── │                 │
└─────────────────┘    JSON Response    └──────────────────┘   Quiz Questions    └─────────────────┘
```

### Question Generation Process
1. **User Selection**: Choose from 15 available programming languages
2. **API Request**: Frontend sends request to Cloudflare Worker with language parameter  
3. **AI Generation**: Worker calls Google Gemini API with structured prompts
4. **Data Processing**: AI response is parsed and formatted into quiz format
5. **Interactive Quiz**: Questions delivered with multiple-choice answers and real-time scoring

### Supported Languages
- **Systems**: C, C++, Rust, Go
- **Web**: JavaScript, TypeScript, HTML, CSS, PHP  
- **General Purpose**: Python, Java, C#, Swift
- **Specialized**: SQL, Elixir

## Technical Implementation

- **Frontend**: React 19 with functional components and hooks
- **State Management**: React Context API for global game state
- **Routing**: React Router for single-page application navigation
- **Styling**: TailwindCSS 4 with custom component classes
- **Build Tool**: Vite for fast development and optimized builds
- **Backend**: Cloudflare Workers for serverless API deployment
- **AI Integration**: Google Gemini 2.5 Flash via REST API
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
- Google AI Studio API Key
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

3. **Add your Google AI Studio API key**
   ```bash
   echo "GOOGLE_GEMINI_API_KEY=your_api_key_here" > .dev.vars
   ```

4. **Start the app**
   ```bash
   pnpm dev
   ```
   The site and the API (`/api/quiz`) both run at `http://localhost:5173`.

To test the production build locally, run `pnpm preview`.

## 🔧 Technologies

### Frontend
- **React 19** - Modern UI library with latest features
- **Vite** - Fast build tool and dev server  
- **React Router DOM** - Client-side routing
- **TailwindCSS 4** - Utility-first CSS framework
- **Axios** - HTTP client for API requests

### Backend  
- **Cloudflare Workers** - Serverless edge computing platform
- **Google Gemini 2.5 Flash** - AI model for question generation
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
│   └── worker.js          # API (/api/quiz) and AI integration
├── index.html
├── vite.config.mjs        # Vite configuration
├── wrangler.jsonc         # Cloudflare Worker configuration
└── package.json
```

## Deployment

Pushing to `main` deploys the site and API to the `coding-quiz-worker` Cloudflare Worker with [GitHub Actions](./.github/workflows/deploy.yml). You can also run the workflow by hand from the **Actions** tab.

The GitHub repo needs a `production` environment (**Settings → Environments**) with:

| Type | Name | Value |
|---|---|---|
| Secret | `CLOUDFLARE_API_TOKEN` | API token that can edit Workers |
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

- [Project Repository](https://github.com/leon-luna-ray/coding-quiz)

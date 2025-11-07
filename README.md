# cf_ai_qa_chatbot

This repository contains an AI-powered chatbot built on Cloudflare Workers AI (Llama 3.1) with persistent memory via D1 database.

## Project Overview

- **LLM**: Cloudflare Workers AI (`@cf/meta/llama-3.1-8b-instruct`)
- **Workflow**: Cloudflare Workers and Hono framework
- **User Input**: Web-based chat UI
- **Memory/State**: Cloudflare D1 database

## Architecture

- Backend: TypeScript, Hono framework
- Frontend: HTML, CSS, JavaScript (in /public)
- Database: Cloudflare D1 (SQLite)
- AI Model: Llama 3.1-8B-Instruct

## Repository Structure

src/
index.ts
migrations/
0001_initial.sql
public/
index.html
wrangler.toml
package.json
README.md
PROMPTS.md


## Setup Instructions

### Prerequisites

- Node.js v16 or newer
- Cloudflare account
- Wrangler CLI installed:  
npm i -g wrangler


### Local Development

1. Clone the repository:
git clone https://github.com/kevalshah0612/cf_ai_qa_chatbot.git
cd cf_ai_qa_chatbot


2. Install dependencies:
npm install


3. Create D1 database:
npx wrangler d1 create chatbot_db

Update wrangler.toml with your database_id

4. Apply D1 migrations:
npx wrangler d1 migrations apply chatbot_db --local


5. Run locally:
npm run dev

or
npx wrangler dev


6. Visit:  
http://localhost:8787

### Production Deployment

1. Deploy to Cloudflare:
npx wrangler deploy --env=""


2. Apply migrations:
npx wrangler d1 migrations apply chatbot_db


3. Visit deployment URL:
https://cf_ai_qa_chatbot.kshah24.workers.dev


## Usage

- Open the deployed web app in your browser.
- Enter a User ID and chat message.
- Review or clear history with the provided controls.

### API Endpoints

- `POST /api/chat`
- `GET /api/history/:userId`
- `DELETE /api/history/:userId`
- `GET /health`

## Assignment Submission

- Repository name is prefixed with `cf_ai_`
- Includes `README.md` and `PROMPTS.md`
- Hosted at: https://cf_ai_qa_chatbot.kshah24.workers.dev

## License

MIT
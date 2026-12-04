# Morrow — AI chat

A responsive, general-purpose AI chatbot built with Next.js App Router, React, TypeScript, Tailwind CSS, and Groq's `openai/gpt-oss-120b` model. Chat history is held in the browser for the current conversation. The Groq key is used only by the server route.

## Features

- Token streaming, stop generation, and retry after errors
- Conversation history with a one-click new chat
- Markdown, GFM tables, syntax-highlighted code, and copy buttons
- Responsive layout, system dark mode, keyboard controls, and accessible focus states
- Server-side request validation and friendly rate-limit, key, timeout, and network errors

## Create and install

The project files in this repository are ready to run. To create a fresh app with the same base stack, use:

```bash
npx create-next-app@latest morrow --typescript --tailwind --eslint --app --src-dir=false --import-alias "@/*"
cd morrow
npm install groq-sdk react-markdown remark-gfm react-syntax-highlighter lucide-react
npm install -D @types/react-syntax-highlighter
```

If you are running this checked-out project, install its pinned dependencies with:

```bash
npm install
```

## Get a Groq API key

Create an account at [GroqCloud](https://console.groq.com/), open the API Keys section in the console, and create a key. Keep the key private; do not commit it or expose it in browser code.

## Environment setup

Copy `.env.example` to `.env.local` in the project root and set the server-only key:

```env
GROQ_API_KEY=your_groq_api_key
```

`.env.local` is ignored by Git. Restart the development server after changing environment variables.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Production build and start commands are `npm run build` and `npm start`.

## Deploy to Vercel

1. Push the project to a Git provider and import the repository in [Vercel](https://vercel.com/new).
2. In the project settings, open **Environment Variables** and add `GROQ_API_KEY` with your Groq API key. Select the environments where it should be available.
3. Deploy (or redeploy after adding the variable). Vercel will build the Next.js app and host `/api/chat` as a server route.

The API key belongs in the Vercel dashboard environment settings, never in a `NEXT_PUBLIC_` variable.

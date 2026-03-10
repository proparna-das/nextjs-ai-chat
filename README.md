# nextjs-ai-chat

A developer-focused AI chat interface built with **Next.js 14** that allows conversations with **local LLMs (Ollama)** and **cloud models (OpenRouter)** from a single clean UI.

This project demonstrates modern AI integration patterns including streaming responses, multi-provider routing, and a ChatGPT-style interface.

---

## Overview

`nextjs-ai-chat` is a production-style AI chat application where users can interact with different language models without changing application code.

Users can:

- run **local models for free** using Ollama
- connect **cloud models** using their own OpenRouter API key
- switch models directly from the interface
- maintain multiple chat conversations

The application focuses on **clean architecture and developer usability**.

---

## Features

### Chat Interface

- ChatGPT-style UI
- message bubbles
- auto-scroll behavior
- input with Enter / Send support

### Multiple Conversations

- create new chats
- switch between conversations
- conversation titles based on first message

### Chat Persistence

- conversations stored in browser storage
- chat history survives refresh

### Model Switching

Users can choose between different model providers.

Example models:

Local models (Ollama)

- `ollama/llama3`
- `ollama/mistral`
- `ollama/qwen2`

Cloud models (OpenRouter)

- `openrouter/gpt-4`
- `openrouter/claude-3`
- `openrouter/mistral-large`

### Streaming Responses

The system is designed to support **token streaming**, allowing AI responses to appear progressively rather than waiting for the entire response.

### Provider Routing

The backend routes requests to the correct provider based on the selected model.

Example logic:

```
if model starts with "ollama/"
  call Ollama API

if model starts with "openrouter/"
  call OpenRouter API
```

---

## Tech Stack

- **Next.js 14 (App Router)**
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Ollama API**
- **OpenRouter API**

---

## Architecture

```
Frontend (Next.js)
       ↓
API Route (/api/chat)
       ↓
Provider Router
   ↓            ↓
Ollama      OpenRouter
```

The router determines which provider should handle the request.

---

## Local Models with Ollama

Ollama allows running language models locally.

Example usage:

```
ollama run llama3
```

The application communicates with the local Ollama server at:

```
http://localhost:11434
```

Benefits:

- free usage
- private inference
- no API key required

---

## Cloud Models with OpenRouter

OpenRouter provides access to multiple cloud LLM providers through a single API.

Users must provide their own API key.

Example environment variable:

```
OPENROUTER_API_KEY=your_key_here
```

---

## Running the Project

Install dependencies:

```
npm install
```

Start development server:

```
npm run dev
```

Open:

```
http://localhost:3000
```

---

## Project Goals

This repository demonstrates:

- AI application architecture
- multi-provider LLM integration
- streaming AI responses
- modern Next.js App Router usage
- developer-tool style UI design

It is intended as both a **learning project** and a **portfolio example**.

---

## Future Improvements

Planned enhancements include:

- real-time streaming responses
- prompt templates
- chat export
- model parameter controls
- dark mode
- plugin system for new providers

---

## License

MIT License

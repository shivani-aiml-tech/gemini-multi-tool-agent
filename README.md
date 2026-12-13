# Multi-Tool AI Agent (Gemini Function Calling)

An autonomous command-line AI agent built with **Node.js** and the **Google Gemini API (`@google/genai`)**. It uses structured JSON schemas and function calling to dynamically select and execute local functions and external REST APIs while maintaining multi-turn conversation memory.

## Features
- **Autonomous Tool Routing:** Automatically selects the right tool based on user intent without manual intent classification.
- **Active Tools:**
  - `sum`: Deterministic addition of two numbers.
  - `prime`: Prime number verification.
  - `getCryptoPrice`: Live cryptocurrency prices in USD via the CoinGecko API.
- **Multi-Turn Memory:** Preserves conversation history and Gemini 3 `thought_signature` payloads across turns.
- **Multilingual Support:** Responds in the same language as the user's prompt.

## Tech Stack
- **Runtime:** Node.js (ES Modules)
- **AI SDK:** `@google/genai` (`gemini-3.5-flash-lite`)
- **External API:** CoinGecko REST API
- **CLI & Config:** `readline-sync`, `dotenv`

## Project Structure
```text
├── index.js        # Agent loop, Gemini API integration, and CLI entry point
├── tools.js        # Tool implementations and JSON schema declarations
├── .env.example    # Template for environment variables
├── .gitignore      # Excludes .env and node_modules
└── package.json    # Project metadata and scripts
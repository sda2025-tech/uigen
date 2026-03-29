# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Code Style

Use comments sparingly — only comment complex or non-obvious code.

## Commands

```bash
npm run setup          # First-time setup: install deps, generate Prisma client, run migrations
npm run dev            # Start dev server (localhost:3000) with Turbopack
npm run build          # Production build
npm run lint           # ESLint
npm test               # Run all tests (Vitest)
npx vitest run path/to/file.test.ts  # Run a single test file
npm run db:reset       # Force reset the SQLite database
```

All dev/build/start commands require the `NODE_OPTIONS='--require ./node-compat.cjs'` prefix (already included in npm scripts).

## Environment Variables

- `ANTHROPIC_API_KEY` — Optional. If omitted, falls back to `MockLanguageModel` which returns static components.
- `JWT_SECRET` — Optional. Defaults to `"development-secret-key"` if unset.

## Architecture

**UIGen** is an AI-powered React component generator. Users describe components in a chat; Claude generates code via tool calls that write to a virtual file system; results render in a sandboxed iframe preview.

### Core Data Flow

1. User sends prompt → `useChat` hook (Vercel AI SDK) → `POST /api/chat`
2. `api/chat/route.ts` streams Claude (`claude-haiku-4-5`) response with tool use
3. Tool calls (`str_replace_editor`, `file_manager`) operate on the **virtual file system** (in-memory, no disk I/O)
4. `FileSystemContext` updates → `PreviewFrame` re-renders the iframe
5. On completion, if user is authenticated + has a `projectId`, state is saved to SQLite

### Key Subsystems

**Virtual File System** (`src/lib/file-system.ts`)
- In-memory tree structure; serializable to JSON for DB storage
- Shared via `FileSystemContext` (`src/lib/contexts/file-system-context.tsx`)

**AI Integration** (`src/app/api/chat/route.ts`, `src/lib/tools/`, `src/lib/prompts/`)
- Uses `@ai-sdk/anthropic` + Vercel `ai` SDK for streaming + tool use
- Falls back to `MockLanguageModel` (`src/lib/provider.ts`) when no API key
- System prompt in `src/lib/prompts/generation.tsx`; ephemeral cache control for cost savings
- Max 40 tool steps (4 for mock)

**Preview** (`src/components/preview/PreviewFrame.tsx`, `src/lib/transform/jsx-transformer.ts`)
- Babel standalone transpiles JSX → HTML in the browser
- Runs inside a sandboxed iframe with an import map for module resolution
- Auto-detects entry point: `App.jsx` → `App.tsx` → `index.jsx` → etc.

**Auth** (`src/lib/auth.ts`, `src/actions/index.ts`)
- JWT tokens in httpOnly cookies (7-day expiry)
- Passwords hashed with bcrypt
- `src/middleware.ts` protects `/api/projects` and `/api/filesystem` routes
- Anonymous users can use the app; projects persist only for authenticated users

**Database** (`prisma/schema.prisma`, SQLite)
- `prisma/schema.prisma` is the source of truth for all database models — refer to it when working with DB structure
- `User`: email + hashed password
- `Project`: `messages` (JSON array of chat messages) + `data` (serialized virtual FS)

### Directory Layout

```
src/
  app/                  # Next.js App Router pages and API routes
    [projectId]/        # Per-project page
    api/chat/           # Streaming chat endpoint
  components/
    auth/               # AuthDialog, SignInForm, SignUpForm
    chat/               # ChatInterface, MessageList, MessageInput
    editor/             # CodeEditor (Monaco), FileTree
    preview/            # PreviewFrame (iframe)
    ui/                 # shadcn/ui primitives
  lib/
    contexts/           # chat-context, file-system-context
    tools/              # AI tool definitions (str-replace, file-manager)
    transform/          # JSX → HTML transformer
    prompts/            # Claude system prompt
    auth.ts             # JWT helpers
    file-system.ts      # Virtual FS implementation
    provider.ts         # Real vs. mock model selection
  actions/              # Next.js server actions (auth, project CRUD)
```

### Path Alias

`@/*` resolves to `./src/*`.

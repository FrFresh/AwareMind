# The Aware Brand AI Chatbot

## Overview
An AI-powered chatbot that embodies The Aware Brand's voice and values, providing actionable advice on mental health, relationships, date planning, and personal growth. Built with React, Express, and OpenAI via Replit AI Integrations.

## Purpose
The chatbot serves as a digital brand extension for The Aware Brand, offering users personalized guidance while staying true to the brand's core mission of promoting self-awareness, self-love, and empowerment for "Aware Humans."

## Current State
- **Status**: MVP Complete
- **Phase**: All tasks completed - ready for testing
- **Features**: Fully functional AI chatbot with streaming responses

## Recent Changes
- **October 2025**: MVP Completed
  - Created data schemas for chat messages and conversations
  - Configured design system with The Aware Brand's color palette (deep purple, vibrant pink, calm teal, warm gold)
  - Implemented dark mode by default with light mode toggle
  - Built complete chat interface with message bubbles, typing indicators, and welcome screen
  - Added responsive design for mobile, tablet, and desktop
  - Implemented OpenAI integration with GPT-5 model
  - Created custom system prompt embodying The Aware Brand's voice and values
  - Built streaming response system with Server-Sent Events (SSE)
  - Implemented proper chunk fragmentation handling for reliable streaming
  - Added session-based chat history persistence
  - Implemented error handling and loading states throughout

## User Preferences
- **Design**: Modern chat interface with brand-specific purple/pink/teal color scheme
- **UX**: Empowering, warm, and authentic tone
- **Features**: Session-based chat history, actionable advice focus
- **Integration Goal**: Future embedding into theawarebrand.com website

## Project Architecture

### Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **AI**: OpenAI via Replit AI Integrations (gpt-5)
- **Storage**: In-memory storage (MemStorage) for MVP
- **Fonts**: Inter (body), Space Grotesk (headings)

### Data Models
```typescript
// Message schema
{
  id: string
  sessionId: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}
```

### Key Components
- **ThemeProvider**: Dark/light mode management
- **Chat**: Main chat interface page
- **ChatMessage**: Individual message bubble component
- **ChatInput**: Message input with auto-resize textarea
- **WelcomeScreen**: Brand-focused empty state with conversation starters
- **TypingIndicator**: AI response loading state

### API Endpoints (Planned)
- `POST /api/chat` - Send message and get AI response
- `GET /api/chat/history/:sessionId` - Retrieve chat history

### Brand Voice Guidelines
The AI assistant embodies:
- **Self-awareness**: Encouraging introspection and personal insight
- **Self-love**: Promoting healthy self-relationship and boundaries
- **Empowerment**: Actionable advice that builds confidence
- **Community**: "Aware Humans" terminology, inclusive language
- **Authenticity**: Warm, conversational, non-preachy tone

### Design System
- **Primary Brand Color**: Deep Purple (280 60% 55%)
- **Secondary Color**: Vibrant Pink/Magenta (340 75% 60%)
- **Success/Positive**: Calm Teal (160 60% 50%)
- **Accent**: Warm Gold (45 85% 65%)
- **Dark Mode**: Deep charcoal background (220 15% 8%)
- **Typography**: Inter for body, Space Grotesk for headings

## Development Notes
- Using Replit AI Integrations for OpenAI (no API key required, billed to credits)
- Session IDs stored in localStorage for chat persistence
- Future: PostgreSQL database for production-grade persistence
- Future: Embed as widget on The Aware Brand website

## Brand Context
- **Website**: https://theawarebrand.com/
- **Mission**: Educate, enlighten, and empower through self-awareness and self-love
- **Target Audience**: "Aware Humans" seeking personal growth and empowerment
- **Content Focus**: Mental health, relationships, personal development, cultural awareness

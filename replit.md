# The Aware Brand AI Chatbot

## Overview
An AI-powered chatbot that embodies The Aware Brand's voice and values, providing actionable advice on mental health, relationships, date planning, and personal growth. Built with React, Express, OpenAI, and PostgreSQL.

## Purpose
The chatbot serves as a digital brand extension for The Aware Brand, offering users personalized guidance while staying true to the brand's core mission of promoting self-awareness, self-love, and empowerment for "Aware Humans."

## Current State
- **Status**: Production Ready ✅
- **Phase**: All features complete and architect-approved
- **Features**: Full-featured AI chatbot with streaming responses, database persistence, analytics, feedback system, shareable snippets, embeddable widget, and voice capabilities

## Recent Changes
- **October 2025**: Production Features Completed
  - ✅ **Database Persistence**: Migrated from in-memory to PostgreSQL with Drizzle ORM
  - ✅ **Embeddable Widget**: Iframe-based widget with customization options and embed code generator
  - ✅ **Conversation Analytics**: Dashboard with topic tracking, engagement metrics, and visual charts
  - ✅ **User Feedback System**: Thumbs up/down ratings with admin dashboard
  - ✅ **Shareable Advice Snippets**: Generate branded quote cards with unique URLs and social sharing
  - ✅ **Voice Input/Output**: Browser-based speech recognition and text-to-speech for accessibility

- **October 2025**: MVP Foundation
  - Created data schemas for chat messages, sessions, feedback, and shared snippets
  - Configured design system with The Aware Brand's color palette (deep purple, vibrant pink, calm teal, warm gold)
  - Implemented dark mode by default with light mode toggle
  - Built complete chat interface with message bubbles, typing indicators, and welcome screen
  - Added responsive design for mobile, tablet, and desktop
  - Implemented OpenAI integration with GPT-5 model
  - Created custom system prompt embodying The Aware Brand's voice and values
  - Built streaming response system with Server-Sent Events (SSE)
  - Implemented proper chunk fragmentation handling for reliable streaming

## User Preferences
- **Design**: Modern chat interface with brand-specific purple/pink/teal color scheme
- **UX**: Empowering, warm, and authentic tone
- **Features**: Full-featured chatbot with analytics, feedback, sharing, and voice capabilities
- **Integration**: Embeddable widget ready for theawarebrand.com website

## Project Architecture

### Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS, Shadcn UI
- **Backend**: Express.js, Node.js
- **AI**: OpenAI via Replit AI Integrations (gpt-5)
- **Database**: PostgreSQL with Drizzle ORM
- **Fonts**: Inter (body), Space Grotesk (headings)

### Data Models
```typescript
// Messages table
{
  id: serial (PK)
  sessionId: varchar
  role: 'user' | 'assistant'
  content: text
  timestamp: timestamp
}

// Feedback table
{
  id: serial (PK)
  messageId: integer (FK to messages)
  rating: 'positive' | 'negative'
  feedbackText: text (optional)
  createdAt: timestamp
}

// Shared snippets table
{
  id: serial (PK)
  messageId: integer (FK to messages)
  slug: varchar (unique)
  createdAt: timestamp
}
```

### Key Components
- **ThemeProvider**: Dark/light mode management
- **Chat**: Main chat interface page with message history
- **ChatMessage**: Individual message bubble with feedback, share, and TTS buttons
- **ChatInput**: Message input with auto-resize textarea and voice input
- **ShareDialog**: Generate shareable advice snippet cards
- **Share**: Public page for viewing shared advice snippets
- **Analytics**: Dashboard with topic analysis and engagement metrics
- **Embed**: Widget embed code generator and preview
- **AdminFeedback**: Admin dashboard for reviewing user feedback
- **WelcomeScreen**: Brand-focused empty state with conversation starters
- **TypingIndicator**: AI response loading state

### API Endpoints
- `POST /api/chat` - Send message and stream AI response via SSE
- `GET /api/chat/history/:sessionId` - Retrieve chat history
- `POST /api/feedback` - Submit message feedback
- `GET /api/feedback/:messageId` - Get feedback for a message
- `GET /api/feedback` - Get all feedback (admin)
- `POST /api/share` - Create shareable snippet
- `GET /api/share/:slug` - Get shared snippet by slug
- `GET /api/analytics` - Get conversation analytics

### Pages & Routes
- `/` - Main chat interface
- `/analytics` - Conversation analytics dashboard
- `/admin/feedback` - Admin feedback review
- `/embed` - Widget embed code generator
- `/widget` - Standalone widget interface
- `/share/:slug` - Public shared advice snippet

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
- **Typography**: Inter for body, Space Grotesk (headings)

## Development Notes
- Using Replit AI Integrations for OpenAI (no API key required, billed to credits)
- Session IDs stored in localStorage for chat persistence
- PostgreSQL database for production-grade persistence
- Voice features use Web Speech API (Chrome/Edge support)
- Embeddable widget uses iframe with postMessage communication
- Analytics use AI-powered topic extraction from message content
- Shareable snippets use nanoid for unique slug generation

## Voice Features
- **Voice Input**: Browser-based speech recognition using SpeechRecognition API
  - Microphone button with visual feedback (pulsing animation while listening)
  - Uses abort() for immediate cancellation
  - Proper state management with onstart handler
  - Error handling for permission denial and recognition failures
- **Text-to-Speech**: Browser-based TTS for AI responses
  - Speaker button on each AI message (Volume2/VolumeX icons)
  - Cancels any current speech before new playback
  - Unconditional cleanup on unmount
  - Works best in Chrome/Edge browsers

## Known Limitations
- Web Speech API has limited support in headless/automated browsers (Playwright tests may not cover voice features)
- Voice features require user permission for microphone access
- TTS voices vary by browser and operating system

## Brand Context
- **Website**: https://theawarebrand.com/
- **Mission**: Educate, enlighten, and empower through self-awareness and self-love
- **Target Audience**: "Aware Humans" seeking personal growth and empowerment
- **Content Focus**: Mental health, relationships, personal development, cultural awareness

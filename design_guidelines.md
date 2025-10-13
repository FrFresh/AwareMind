# Design Guidelines: The Aware Brand AI Chatbot

## Design Approach

**Selected Approach:** Hybrid Design System with Strong Brand Identity
- Base: Modern chat interface patterns (similar to ChatGPT, Claude, but with brand personality)
- Customization: Heavy brand theming inspired by The Aware Brand's streetwear aesthetic and empowerment mission
- Key Principle: Create a conversational space that feels empowering, safe, and reflective of self-awareness values

## Core Design Elements

### A. Color Palette

**Dark Mode Primary (Default):**
- Background: 220 15% 8% (deep charcoal, almost black)
- Surface: 220 12% 12% (elevated surfaces, chat bubbles)
- Surface Elevated: 220 10% 16% (input areas, headers)
- Text Primary: 0 0% 95% (high contrast white)
- Text Secondary: 220 8% 65% (muted for timestamps, labels)

**Brand Accent Colors:**
- Primary Brand: 280 60% 55% (deep purple - represents awareness, spirituality)
- Secondary: 340 75% 60% (vibrant pink/magenta - energy, love)
- Success/Positive: 160 60% 50% (calm teal - growth, healing)
- Subtle Accent: 45 85% 65% (warm gold - enlightenment, warmth)

**Light Mode Alternative:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Text Primary: 220 15% 15%
- Use same accent colors with adjusted saturation for accessibility

### B. Typography

**Font Families:**
- Primary: 'Inter' (via Google Fonts) - clean, modern, highly readable for chat
- Accent/Headers: 'Space Grotesk' (via Google Fonts) - geometric, contemporary feel for brand personality
- Fallback: system-ui, -apple-system, sans-serif

**Type Scale:**
- Heading 1: 2rem (32px), font-weight 700, Space Grotesk
- Heading 2: 1.5rem (24px), font-weight 600, Space Grotesk
- Body: 1rem (16px), font-weight 400, Inter
- Small: 0.875rem (14px), font-weight 400, Inter
- Chat Message: 1rem (16px), font-weight 400, Inter, line-height 1.6

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 2, 4, 6, 8, 12, 16
- Micro spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, m-4
- Section spacing: p-8, gap-8
- Large spacing: p-12, py-16

**Chat Layout Structure:**
- Full viewport height application (h-screen)
- Three-column consideration: sidebar (optional history), main chat, info panel (collapsible)
- Main chat: max-w-4xl centered for optimal reading width
- Chat messages: p-4 to p-6 padding, mb-4 spacing between messages

### D. Component Library

**Core Chat Components:**

1. **Chat Header**
   - Fixed top bar with brand logo/name
   - User controls (theme toggle, settings)
   - Subtle gradient background with brand colors
   - Height: h-16, px-6

2. **Message Bubbles**
   - User messages: right-aligned, brand purple background, white text
   - AI messages: left-aligned, surface color background, with subtle left border accent
   - Avatar icons: 10-12 size circles with brand colors or brand logo
   - Border radius: rounded-2xl for modern, friendly feel
   - Shadow: subtle shadow-md for depth

3. **Input Area**
   - Fixed bottom bar with glass morphism effect (backdrop-blur-xl)
   - Textarea with auto-resize
   - Send button with brand purple, rounded-full
   - Placeholder text encouraging and on-brand: "Share what's on your mind, Aware Human..."
   - Height: minimum h-16, max h-40 with scroll

4. **Welcome/Empty State**
   - Centered hero-style introduction
   - Brand tagline: "FOR AWARE HUMANS ONLY"
   - Suggested conversation starters as pill-shaped buttons
   - Small brand values statement

5. **Loading States**
   - Typing indicator with animated dots in brand colors
   - Skeleton loaders matching message bubble structure

6. **Sidebar (Chat History - Optional)**
   - Collapsible panel, w-64 when open
   - List of previous conversations
   - Hover states with subtle brand color highlights

**Supporting Elements:**
- Buttons: rounded-lg, px-6, py-3, font-medium, transition-all
- Icons: Heroicons library (outline style for minimal, solid for emphasis)
- Scrollbars: Custom styled with brand colors, thin (w-2)

### E. Animations & Interactions

**Minimal, Purposeful Motion:**
- Message appear: Gentle fade-up (duration-300)
- Input focus: Subtle scale and glow effect with brand color
- Button hover: Slight scale (scale-105) and brightness increase
- Transitions: transition-all duration-200 for smooth interactions
- No autoplay animations, user-triggered only

### F. Brand Personality Elements

**Voice & Tone Integration:**
- Warm, empowering, authentic
- Uses "Aware Human" as term of endearment
- Encouraging without being preachy
- Conversational yet thoughtful

**Visual Storytelling:**
- Subtle eye icon (👁) as brand symbol in logo/favicon
- "STAY AWARE" tagline placement
- Occasional use of empowerment-focused micro-copy

### G. Accessibility

- WCAG AA contrast ratios minimum
- Keyboard navigation support (tab through all interactive elements)
- Screen reader friendly with proper ARIA labels
- Focus indicators with brand color rings
- Dark mode as default with light mode toggle

### H. Responsive Behavior

**Mobile (< 768px):**
- Single column, full-width chat
- Collapsible header with hamburger menu
- Bottom input bar fixed, h-20
- Messages: reduced padding (p-3)

**Tablet (768px - 1024px):**
- Optional sidebar can toggle
- Chat max-w-3xl

**Desktop (> 1024px):**
- Full three-column potential
- Chat max-w-4xl
- Sidebar persistent if enabled

## Images

**Brand Logo/Avatar:**
- Placement: Top left of header, size h-8 to h-10
- AI Avatar: Either The Aware Brand logo or stylized eye icon in brand colors
- User Avatar: Generic user icon or initials in brand purple circle

**Hero/Welcome Background (Optional):**
- Subtle gradient overlay in brand colors (purple to pink to teal)
- Abstract geometric patterns or consciousness-themed visuals
- Low opacity (10-20%) to not distract from chat

No large hero image needed - this is a utility interface, not a landing page. Focus on clean, functional chat design with brand personality through color, typography, and micro-interactions.
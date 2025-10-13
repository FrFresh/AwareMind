import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openai, AWARE_BRAND_SYSTEM_PROMPT } from "./lib/openai";
import { chatRequestSchema } from "@shared/schema";
import { db } from "./db";
import { messages } from "@shared/schema";
import { sql, desc, count } from "drizzle-orm";
import { nanoid } from "nanoid";

export function registerRoutes(app: Express): Server {
  // Chat endpoint with streaming
  app.post("/api/chat", async (req, res) => {
    try {
      const validation = chatRequestSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid request",
          details: validation.error.errors 
        });
      }

      const { message, sessionId } = validation.data;
      const currentSessionId = sessionId || crypto.randomUUID();

      // Save user message
      await storage.createMessage({
        sessionId: currentSessionId,
        role: "user",
        content: message,
      });

      // Get conversation history for context
      const history = await storage.getMessagesBySessionId(currentSessionId);
      
      // Build messages array for OpenAI (limit to last 10 messages for context)
      const recentHistory = history.slice(-10);
      const chatMessages = [
        { role: "system" as const, content: AWARE_BRAND_SYSTEM_PROMPT },
        ...recentHistory.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
      ];

      // Set up Server-Sent Events for streaming
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Send session ID immediately
      res.write(`data: ${JSON.stringify({ type: 'session', sessionId: currentSessionId })}\n\n`);

      let fullResponse = "";

      // Get AI response using gpt-5 with streaming
      const stream = await openai.chat.completions.create({
        model: "gpt-5",
        messages: chatMessages,
        max_completion_tokens: 8192,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ type: 'content', content })}\n\n`);
        }
      }

      // Save AI response
      await storage.createMessage({
        sessionId: currentSessionId,
        role: "assistant",
        content: fullResponse || "I apologize, but I couldn't generate a response. Please try again.",
      });

      // Send completion signal
      res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      res.write(`data: ${JSON.stringify({ 
        type: 'error', 
        error: "Failed to process chat message" 
      })}\n\n`);
      res.end();
    }
  });

  // Get chat history
  app.get("/api/chat/history/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const history = await storage.getMessagesBySessionId(sessionId);
      res.json(history);
    } catch (error: any) {
      console.error("History error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Analytics endpoints
  app.get("/api/analytics/overview", async (req, res) => {
    try {
      // Total conversations (unique sessions)
      const totalConversations = await db
        .select({ count: count() })
        .from(
          db.selectDistinct({ sessionId: messages.sessionId }).from(messages).as("sessions")
        );

      // Total messages
      const totalMessages = await db
        .select({ count: count() })
        .from(messages);

      // Average messages per conversation
      const avgMessagesPerConvo = totalMessages[0].count / (totalConversations[0].count || 1);

      // Messages by role
      const messagesByRole = await db
        .select({
          role: messages.role,
          count: count(),
        })
        .from(messages)
        .groupBy(messages.role);

      res.json({
        totalConversations: totalConversations[0].count,
        totalMessages: totalMessages[0].count,
        avgMessagesPerConversation: Math.round(avgMessagesPerConvo * 10) / 10,
        messagesByRole: messagesByRole.reduce((acc, { role, count }) => {
          acc[role] = count;
          return acc;
        }, {} as Record<string, number>),
      });
    } catch (error: any) {
      console.error("Analytics overview error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/analytics/topics", async (req, res) => {
    try {
      // Get all user messages
      const userMessages = await db
        .select({
          content: messages.content,
        })
        .from(messages)
        .where(sql`${messages.role} = 'user'`)
        .limit(1000);

      // Simple keyword-based topic analysis
      const topics = {
        "Mental Health": 0,
        "Relationships": 0,
        "Personal Growth": 0,
        "Date Planning": 0,
        "Self-Care": 0,
        "Communication": 0,
        "Boundaries": 0,
        "Other": 0,
      };

      const keywords: Record<string, string[]> = {
        "Mental Health": ["anxiety", "depression", "stress", "mental", "therapy", "overwhelm", "burnout"],
        "Relationships": ["relationship", "partner", "dating", "love", "marriage", "spouse", "boyfriend", "girlfriend"],
        "Personal Growth": ["growth", "goals", "improve", "develop", "learn", "habit", "mindset", "confidence"],
        "Date Planning": ["date", "romantic", "dinner", "activity", "plan", "surprise"],
        "Self-Care": ["self-care", "wellness", "meditation", "exercise", "sleep", "rest", "balance"],
        "Communication": ["communicate", "talk", "express", "listen", "conversation", "discuss"],
        "Boundaries": ["boundary", "boundaries", "limit", "saying no", "respect"],
      };

      userMessages.forEach(({ content }) => {
        const lowerContent = content.toLowerCase();
        let matched = false;

        for (const [topic, words] of Object.entries(keywords)) {
          if (words.some(word => lowerContent.includes(word))) {
            topics[topic as keyof typeof topics]++;
            matched = true;
            break;
          }
        }

        if (!matched) {
          topics.Other++;
        }
      });

      // Convert to array format for charts
      const topicArray = Object.entries(topics)
        .map(([name, value]) => ({ name, value }))
        .filter(t => t.value > 0)
        .sort((a, b) => b.value - a.value);

      res.json(topicArray);
    } catch (error: any) {
      console.error("Analytics topics error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/analytics/activity", async (req, res) => {
    try {
      // Get messages grouped by date
      const activity = await db
        .select({
          date: sql<string>`DATE(${messages.timestamp})`,
          count: count(),
        })
        .from(messages)
        .groupBy(sql`DATE(${messages.timestamp})`)
        .orderBy(desc(sql`DATE(${messages.timestamp})`))
        .limit(30);

      res.json(activity.reverse());
    } catch (error: any) {
      console.error("Analytics activity error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/analytics/conversations", async (req, res) => {
    try {
      // Get conversation lengths (messages per session)
      const conversations = await db
        .select({
          sessionId: messages.sessionId,
          messageCount: count(),
        })
        .from(messages)
        .groupBy(messages.sessionId)
        .orderBy(desc(count()))
        .limit(100);

      // Group by message count ranges
      const distribution = {
        "1-2 messages": 0,
        "3-5 messages": 0,
        "6-10 messages": 0,
        "11-20 messages": 0,
        "20+ messages": 0,
      };

      conversations.forEach(({ messageCount }) => {
        if (messageCount <= 2) distribution["1-2 messages"]++;
        else if (messageCount <= 5) distribution["3-5 messages"]++;
        else if (messageCount <= 10) distribution["6-10 messages"]++;
        else if (messageCount <= 20) distribution["11-20 messages"]++;
        else distribution["20+ messages"]++;
      });

      const distributionArray = Object.entries(distribution).map(([name, value]) => ({
        name,
        value,
      }));

      res.json(distributionArray);
    } catch (error: any) {
      console.error("Analytics conversations error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Feedback endpoints
  app.post("/api/feedback", async (req, res) => {
    try {
      const feedbackData = req.body;
      const newFeedback = await storage.createFeedback(feedbackData);
      res.json(newFeedback);
    } catch (error: any) {
      console.error("Feedback creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/feedback/:messageId", async (req, res) => {
    try {
      const { messageId } = req.params;
      const messageFeedback = await storage.getFeedbackByMessageId(messageId);
      res.json(messageFeedback || null);
    } catch (error: any) {
      console.error("Feedback retrieval error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/feedback", async (req, res) => {
    try {
      const allFeedback = await storage.getAllFeedback();
      res.json(allFeedback);
    } catch (error: any) {
      console.error("Feedback retrieval error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Share endpoints
  app.post("/api/share", async (req, res) => {
    try {
      const { messageId, snippet } = req.body;
      
      if (!messageId || !snippet) {
        return res.status(400).json({ error: "Message ID and snippet are required" });
      }

      const shareSlug = nanoid(10);
      const sharedSnippet = await storage.createSharedSnippet({
        messageId,
        snippet,
        shareSlug,
      });

      res.json(sharedSnippet);
    } catch (error: any) {
      console.error("Share creation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/share/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const sharedSnippet = await storage.getSharedSnippetBySlug(slug);
      
      if (!sharedSnippet) {
        return res.status(404).json({ error: "Shared snippet not found" });
      }

      res.json(sharedSnippet);
    } catch (error: any) {
      console.error("Share retrieval error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

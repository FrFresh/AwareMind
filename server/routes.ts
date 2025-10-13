import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openai, AWARE_BRAND_SYSTEM_PROMPT } from "./lib/openai";
import { chatRequestSchema } from "@shared/schema";
import { randomUUID } from "crypto";

export async function registerRoutes(app: Express): Promise<Server> {
  // Chat endpoint - sends message to OpenAI and streams response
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
      const currentSessionId = sessionId || randomUUID();

      // Store user message
      await storage.createMessage({
        sessionId: currentSessionId,
        role: "user",
        content: message,
      });

      // Get conversation history for context
      const history = await storage.getMessagesBySessionId(currentSessionId);
      
      // Build messages array for OpenAI (limit to last 10 messages for context)
      const recentHistory = history.slice(-10);
      const messages = [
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
        messages,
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

      // Store AI response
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

  // Get chat history for a session
  app.get("/api/chat/history/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getMessagesBySessionId(sessionId);
      res.json(messages);
    } catch (error) {
      console.error("History error:", error);
      res.status(500).json({ 
        error: "Failed to retrieve chat history",
        details: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

import { type User, type InsertUser, type Message, type InsertMessage, type Feedback, type InsertFeedback, type SharedSnippet, type InsertSharedSnippet, users, messages, feedback, sharedSnippets } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, asc, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Chat message methods
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBySessionId(sessionId: string): Promise<Message[]>;
  
  // Feedback methods
  createFeedback(feedbackData: InsertFeedback): Promise<Feedback>;
  getFeedbackByMessageId(messageId: string): Promise<Feedback | undefined>;
  getAllFeedback(): Promise<(Feedback & { message: Message })[]>;
  
  // Shared snippet methods
  createSharedSnippet(snippetData: InsertSharedSnippet): Promise<SharedSnippet>;
  getSharedSnippetBySlug(slug: string): Promise<(SharedSnippet & { message: Message }) | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private messages: Map<string, Message>;

  constructor() {
    this.users = new Map();
    this.messages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      timestamp: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesBySessionId(sessionId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((message) => message.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }
}

export class DbStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const result = await db.insert(messages).values(insertMessage).returning();
    return result[0];
  }

  async getMessagesBySessionId(sessionId: string): Promise<Message[]> {
    return await db.select()
      .from(messages)
      .where(eq(messages.sessionId, sessionId))
      .orderBy(asc(messages.timestamp));
  }

  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const result = await db.insert(feedback).values(feedbackData).returning();
    return result[0];
  }

  async getFeedbackByMessageId(messageId: string): Promise<Feedback | undefined> {
    const result = await db.select().from(feedback).where(eq(feedback.messageId, messageId));
    return result[0];
  }

  async getAllFeedback(): Promise<(Feedback & { message: Message })[]> {
    const result = await db.select({
      id: feedback.id,
      messageId: feedback.messageId,
      rating: feedback.rating,
      feedbackText: feedback.feedbackText,
      timestamp: feedback.timestamp,
      message: messages,
    })
    .from(feedback)
    .leftJoin(messages, eq(feedback.messageId, messages.id))
    .orderBy(desc(feedback.timestamp));
    
    return result.map(row => ({
      ...row,
      message: row.message!,
    }));
  }

  async createSharedSnippet(snippetData: InsertSharedSnippet): Promise<SharedSnippet> {
    const result = await db.insert(sharedSnippets).values(snippetData).returning();
    return result[0];
  }

  async getSharedSnippetBySlug(slug: string): Promise<(SharedSnippet & { message: Message }) | undefined> {
    const result = await db.select({
      id: sharedSnippets.id,
      messageId: sharedSnippets.messageId,
      snippet: sharedSnippets.snippet,
      shareSlug: sharedSnippets.shareSlug,
      timestamp: sharedSnippets.timestamp,
      message: messages,
    })
    .from(sharedSnippets)
    .leftJoin(messages, eq(sharedSnippets.messageId, messages.id))
    .where(eq(sharedSnippets.shareSlug, slug));
    
    if (result.length === 0 || !result[0].message) return undefined;
    
    return {
      ...result[0],
      message: result[0].message,
    };
  }
}

export const storage = new DbStorage();

import { useState, useRef, useEffect } from "react";
import { Eye, Code2, BarChart3, MessageSquareText } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { type Message } from "@shared/schema";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatInput } from "@/components/chat/chat-input";
import { WelcomeScreen } from "@/components/chat/welcome-screen";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { ThemeToggle } from "@/components/theme-toggle";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Chat() {
  const [sessionId, setSessionId] = useState<string>(() => {
    const stored = localStorage.getItem("chatSessionId");
    return stored || crypto.randomUUID();
  });
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    localStorage.setItem("chatSessionId", sessionId);
  }, [sessionId]);

  const { data: messages = [], isLoading } = useQuery<Message[]>({
    queryKey: ["/api/chat/history", sessionId],
  });

  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      setIsStreaming(true);
      setStreamingMessage("");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No response stream");
      }

      let currentSessionId = sessionId;
      let streamedContent = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;

        // Decode chunk with streaming flag to handle multi-byte characters
        buffer += decoder.decode(value, { stream: true });

        // Split by SSE event delimiter (\n\n)
        const events = buffer.split("\n\n");
        
        // Keep the last incomplete event in the buffer
        buffer = events.pop() || "";

        // Process complete events
        for (const event of events) {
          const lines = event.split("\n");
          
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === "session") {
                  currentSessionId = data.sessionId;
                  if (currentSessionId !== sessionId) {
                    setSessionId(currentSessionId);
                  }
                } else if (data.type === "content") {
                  streamedContent += data.content;
                  setStreamingMessage(streamedContent);
                } else if (data.type === "done") {
                  setIsStreaming(false);
                  setStreamingMessage("");
                  queryClient.invalidateQueries({ queryKey: ["/api/chat/history", currentSessionId] });
                  // Invalidate analytics queries to refresh in real-time
                  queryClient.invalidateQueries({ queryKey: ["/api/analytics/overview"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/analytics/topics"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/analytics/activity"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/analytics/conversations"] });
                } else if (data.type === "error") {
                  throw new Error(data.error);
                }
              } catch (parseError) {
                console.warn("Failed to parse SSE event:", line, parseError);
              }
            }
          }
        }
      }
    },
    onError: () => {
      setIsStreaming(false);
      setStreamingMessage("");
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatMutation.isPending, streamingMessage]);

  const handleSendMessage = (message: string) => {
    chatMutation.mutate(message);
  };

  const handleNewChat = () => {
    const newSessionId = crypto.randomUUID();
    setSessionId(newSessionId);
    localStorage.setItem("chatSessionId", newSessionId);
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 border border-primary/20">
              <Eye className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-lg">The Aware Brand AI</h2>
              <p className="text-xs text-muted-foreground">Your guide to awareness</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Link href="/feedback">
              <button
                className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover-elevate active-elevate-2 flex items-center gap-1.5"
                data-testid="button-feedback"
              >
                <MessageSquareText className="w-4 h-4" />
                Feedback
              </button>
            </Link>
            <Link href="/analytics">
              <button
                className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover-elevate active-elevate-2 flex items-center gap-1.5"
                data-testid="button-analytics"
              >
                <BarChart3 className="w-4 h-4" />
                Analytics
              </button>
            </Link>
            <Link href="/embed">
              <button
                className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover-elevate active-elevate-2 flex items-center gap-1.5"
                data-testid="button-embed"
              >
                <Code2 className="w-4 h-4" />
                Embed
              </button>
            </Link>
            <button
              onClick={handleNewChat}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover-elevate active-elevate-2"
              data-testid="button-new-chat"
            >
              New Chat
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Messages Area */}
      <main className="flex-1 overflow-y-auto">
        {messages.length === 0 && !chatMutation.isPending ? (
          <WelcomeScreen onSuggestionClick={handleSendMessage} />
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-8">
            {isLoading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <>
                {messages.map((message) => (
                  <ChatMessage key={message.id} message={message} />
                ))}
                {isStreaming && streamingMessage && (
                  <div className="flex gap-4 mb-6" data-testid="streaming-message">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex-shrink-0">
                      <Eye className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex flex-col max-w-[80%] sm:max-w-[70%]">
                      <div className="rounded-2xl px-6 py-4 bg-card border border-card-border">
                        <p className="text-base leading-relaxed whitespace-pre-wrap break-words">
                          {streamingMessage}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {chatMutation.isPending && !isStreaming && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        )}
      </main>

      {/* Input Area */}
      <ChatInput
        onSend={handleSendMessage}
        disabled={chatMutation.isPending || isStreaming}
      />
    </div>
  );
}

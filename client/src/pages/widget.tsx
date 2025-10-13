import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { type Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { nanoid } from "nanoid";
import { ChatMessage } from "@/components/chat/chat-message";
import { ChatInput } from "@/components/chat/chat-input";
import { TypingIndicator } from "@/components/chat/typing-indicator";
import { Button } from "@/components/ui/button";
import { X, Minimize2, Maximize2 } from "lucide-react";

export default function Widget() {
  const [sessionId, setSessionId] = useState<string>(() => {
    const stored = localStorage.getItem("chatSessionId");
    return stored || nanoid();
  });

  const [isMinimized, setIsMinimized] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    localStorage.setItem("chatSessionId", sessionId);
  }, [sessionId]);

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/chat/history", sessionId],
    enabled: !!sessionId,
  });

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

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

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

  const handleSend = (message: string) => {
    chatMutation.mutate(message);
  };

  const handleNewChat = () => {
    const newSessionId = nanoid();
    setSessionId(newSessionId);
    setStreamingMessage("");
  };

  const handleClose = () => {
    window.parent.postMessage({ type: 'closeWidget' }, '*');
  };

  const handleToggleMinimize = () => {
    setIsMinimized(!isMinimized);
    window.parent.postMessage({ 
      type: 'toggleMinimize', 
      minimized: !isMinimized 
    }, '*');
  };

  if (isMinimized) {
    return (
      <div className="flex items-center justify-between p-3 border-b bg-card">
        <h2 className="font-semibold text-sm">The Aware Brand AI</h2>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            onClick={handleToggleMinimize}
            data-testid="button-maximize-widget"
            className="h-7 w-7"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleClose}
            data-testid="button-close-widget"
            className="h-7 w-7"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background" data-testid="widget-container">
      <div className="flex items-center justify-between p-3 border-b bg-card">
        <h2 className="font-semibold text-sm">The Aware Brand AI</h2>
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={handleNewChat}
            data-testid="button-new-chat-widget"
            className="h-7 text-xs"
          >
            New Chat
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleToggleMinimize}
            data-testid="button-minimize-widget"
            className="h-7 w-7"
          >
            <Minimize2 className="h-4 w-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            onClick={handleClose}
            data-testid="button-close-widget"
            className="h-7 w-7"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !chatMutation.isPending && !streamingMessage && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">
              Start a conversation with The Aware Brand AI
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {chatMutation.isPending && !streamingMessage && <TypingIndicator />}

        {streamingMessage && (
          <ChatMessage
            message={{
              id: "streaming",
              sessionId,
              role: "assistant",
              content: streamingMessage,
              timestamp: new Date(),
            }}
            data-testid="streaming-message"
          />
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="border-t p-3 bg-card">
        <ChatInput
          onSend={handleSend}
          disabled={chatMutation.isPending || isStreaming}
        />
      </div>
    </div>
  );
}

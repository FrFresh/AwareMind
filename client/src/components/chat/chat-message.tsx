import { type Message } from "@shared/schema";
import { Eye, User, ThumbsUp, ThumbsDown, Share2 } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { ShareDialog } from "./share-dialog";

interface ChatMessageProps {
  message: Message;
}

interface Feedback {
  id: string;
  messageId: string;
  rating: string;
  feedbackText: string | null;
  timestamp: Date;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const { toast } = useToast();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);

  const { data: existingFeedback } = useQuery<Feedback | null>({
    queryKey: ["/api/feedback", message.id],
    enabled: !isUser && message.id !== "streaming",
  });

  const feedbackMutation = useMutation({
    mutationFn: async (rating: "positive" | "negative") => {
      const response = await apiRequest("POST", "/api/feedback", {
        messageId: message.id,
        rating,
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback", message.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      toast({
        title: "Thank you!",
        description: "Your feedback helps us improve.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFeedback = (rating: "positive" | "negative") => {
    if (!existingFeedback) {
      feedbackMutation.mutate(rating);
    }
  };

  return (
    <div
      className={`flex gap-4 mb-6 ${isUser ? "justify-end" : "justify-start"}`}
      data-testid={`message-${message.role}`}
    >
      {!isUser && (
        <Avatar className="h-10 w-10 border border-primary/20">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <Eye className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}
      
      <div
        className={`flex flex-col max-w-[80%] sm:max-w-[70%] ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-6 py-4 ${
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-card border border-card-border"
          }`}
          data-testid={`message-content-${message.id}`}
        >
          <p className="text-base leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </p>
        </div>
        
        <div className="flex items-center gap-2 mt-2 px-2">
          <span className="text-xs text-muted-foreground">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          
          {!isUser && message.id !== "streaming" && (
            <div className="flex gap-1 ml-2">
              <Button
                size="icon"
                variant="ghost"
                className={`h-6 w-6 ${existingFeedback?.rating === "positive" ? "text-primary" : ""}`}
                onClick={() => handleFeedback("positive")}
                disabled={!!existingFeedback || feedbackMutation.isPending}
                data-testid={`button-thumbs-up-${message.id}`}
              >
                <ThumbsUp className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className={`h-6 w-6 ${existingFeedback?.rating === "negative" ? "text-destructive" : ""}`}
                onClick={() => handleFeedback("negative")}
                disabled={!!existingFeedback || feedbackMutation.isPending}
                data-testid={`button-thumbs-down-${message.id}`}
              >
                <ThumbsDown className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-6 w-6"
                onClick={() => setShareDialogOpen(true)}
                data-testid={`button-share-${message.id}`}
              >
                <Share2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {isUser && (
        <Avatar className="h-10 w-10 border border-muted">
          <AvatarFallback className="bg-muted text-muted-foreground">
            <User className="h-5 w-5" />
          </AvatarFallback>
        </Avatar>
      )}

      {!isUser && message.id !== "streaming" && (
        <ShareDialog
          open={shareDialogOpen}
          onOpenChange={setShareDialogOpen}
          message={message}
        />
      )}
    </div>
  );
}

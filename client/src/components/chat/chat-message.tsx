import { type Message } from "@shared/schema";
import { Eye, User, ThumbsUp, ThumbsDown, Share2, Volume2, VolumeX } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState, useRef, useEffect } from "react";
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
  const [isSpeaking, setIsSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const { data: existingFeedback } = useQuery<Feedback | null>({
    queryKey: ["/api/feedback", message.id],
    enabled: !isUser && message.id !== "streaming",
  });

  useEffect(() => {
    // Cleanup speech synthesis on unmount - always cancel to prevent lingering audio
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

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

  const toggleTextToSpeech = () => {
    if (!window.speechSynthesis) {
      toast({
        title: "Text-to-Speech Not Supported",
        description: "Your browser doesn't support text-to-speech.",
        variant: "destructive",
      });
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      try {
        // Cancel any currently speaking utterance to prevent overlapping audio
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(message.content);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        let hasStarted = false;

        utterance.onstart = () => {
          hasStarted = true;
        };

        utterance.onend = () => {
          setIsSpeaking(false);
        };

        utterance.onerror = (event) => {
          setIsSpeaking(false);
          
          // Only show error if speech actually started or if it's a real error
          if (hasStarted || event.error !== 'canceled') {
            console.error("Speech synthesis error:", event.error);
            toast({
              title: "Speech Error",
              description: "Failed to read the message aloud.",
              variant: "destructive",
            });
          }
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
        setIsSpeaking(true);
      } catch (error) {
        console.error("Failed to start speech synthesis:", error);
        setIsSpeaking(false);
        toast({
          title: "Speech Error",
          description: "Failed to initialize text-to-speech.",
          variant: "destructive",
        });
      }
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
                className={`h-6 w-6 ${isSpeaking ? "text-primary" : ""}`}
                onClick={toggleTextToSpeech}
                data-testid={`button-text-to-speech-${message.id}`}
              >
                {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </Button>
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

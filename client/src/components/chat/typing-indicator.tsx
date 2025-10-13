import { Eye } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function TypingIndicator() {
  return (
    <div className="flex gap-4 mb-6" data-testid="typing-indicator">
      <Avatar className="h-10 w-10 border border-primary/20">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <Eye className="h-5 w-5" />
        </AvatarFallback>
      </Avatar>
      
      <div className="flex flex-col">
        <div className="rounded-2xl px-6 py-4 bg-card border border-card-border">
          <div className="flex gap-1.5">
            <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
            <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
            <div className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

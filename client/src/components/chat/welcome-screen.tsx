import { Eye, Heart, Brain, Calendar, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WelcomeScreenProps {
  onSuggestionClick: (message: string) => void;
}

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const suggestions = [
    { icon: Brain, text: "Help me work through my feelings", category: "Mental Health" },
    { icon: Heart, text: "Give me relationship advice", category: "Relationships" },
    { icon: Calendar, text: "Help me plan a meaningful date", category: "Date Planning" },
    { icon: Sparkles, text: "Guide me toward self-awareness", category: "Personal Growth" },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-12" data-testid="welcome-screen">
      <div className="max-w-2xl w-full space-y-8 text-center">
        {/* Brand Header */}
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/20">
            <Eye className="w-10 h-10 text-primary" />
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-heading font-bold tracking-tight">
            <span className="bg-gradient-to-r from-primary via-chart-2 to-chart-3 bg-clip-text text-transparent">
              The Aware Brand AI
            </span>
          </h1>
          
          <p className="text-xl font-heading font-semibold text-primary uppercase tracking-wide">
            For Aware Humans Only
          </p>
          
          <p className="text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
            Your digital companion for self-awareness, self-love, and empowerment. 
            Get actionable advice on mental health, relationships, and personal growth.
          </p>
        </div>

        {/* Suggested Topics */}
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Start a conversation about
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {suggestions.map((suggestion, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto py-4 px-6 justify-start text-left hover-elevate active-elevate-2 group"
                onClick={() => onSuggestionClick(suggestion.text)}
                data-testid={`suggestion-${index}`}
              >
                <suggestion.icon className="h-5 w-5 mr-3 text-primary group-hover:scale-110 transition-transform" />
                <div className="flex flex-col items-start gap-1">
                  <span className="font-medium text-sm">{suggestion.text}</span>
                  <span className="text-xs text-muted-foreground">{suggestion.category}</span>
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Brand Values */}
        <div className="pt-8 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Embodying the essence of{" "}
            <span className="font-semibold text-foreground">self-awareness</span>,{" "}
            <span className="font-semibold text-foreground">self-love</span>, and{" "}
            <span className="font-semibold text-foreground">empowerment</span>
          </p>
          <p className="text-xs text-muted-foreground mt-2 font-heading uppercase tracking-widest">
            Stay Aware
          </p>
        </div>
      </div>
    </div>
  );
}

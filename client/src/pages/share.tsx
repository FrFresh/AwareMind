import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Eye, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "wouter";

interface SharedSnippet {
  id: string;
  messageId: string;
  snippet: string;
  shareSlug: string;
  timestamp: Date;
  message: {
    id: string;
    sessionId: string;
    role: string;
    content: string;
    timestamp: Date;
  };
}

export default function SharePage() {
  const [, params] = useRoute("/share/:slug");
  const slug = params?.slug;

  const { data: sharedSnippet, isLoading } = useQuery<SharedSnippet>({
    queryKey: ["/api/share", slug],
    enabled: !!slug,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!sharedSnippet) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Snippet Not Found</h1>
          <p className="text-muted-foreground">
            This shared wisdom snippet doesn't exist or has been removed.
          </p>
          <Link href="/">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go to Chat
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Chat
            </Button>
          </Link>
        </div>

        <Card className="overflow-hidden" data-testid="card-shared-snippet">
          <div className="p-8 sm:p-12 bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 border-b border-primary/30">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 rounded-full bg-primary text-primary-foreground">
                <Eye className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold mb-1">The Aware Brand AI</h1>
                <p className="text-sm text-muted-foreground">Your guide to awareness</p>
              </div>
            </div>
            
            <blockquote className="text-lg sm:text-xl leading-relaxed mb-6 border-l-4 border-primary pl-6 italic">
              {sharedSnippet.snippet}
            </blockquote>

            <div className="flex flex-wrap gap-3 justify-between items-center pt-4 border-t border-primary/20">
              <p className="text-sm text-muted-foreground">
                Shared on {new Date(sharedSnippet.timestamp).toLocaleDateString()}
              </p>
              <Link href="/">
                <Button variant="default" size="sm" data-testid="button-try-chat">
                  Start Your Own Conversation
                </Button>
              </Link>
            </div>
          </div>

          <div className="p-8 sm:p-12 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-3">Full Response</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="leading-relaxed whitespace-pre-wrap">
                  {sharedSnippet.message.content}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t">
              <h3 className="text-base font-semibold mb-4">About The Aware Brand</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                The Aware Brand helps you build self-awareness, self-love, and empowerment through AI-guided conversations about mental health, relationships, and personal growth.
              </p>
              <Link href="/">
                <Button className="w-full sm:w-auto" data-testid="button-start-chat">
                  Try The Aware Brand AI
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

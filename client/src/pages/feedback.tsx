import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { type Message, type Feedback } from "@shared/schema";

interface FeedbackWithMessage extends Feedback {
  message: Message;
}

export default function FeedbackAdmin() {
  const { data: feedbackList = [], isLoading } = useQuery<FeedbackWithMessage[]>({
    queryKey: ["/api/feedback"],
  });

  const positiveFeedback = feedbackList.filter(f => f.rating === "positive");
  const negativeFeedback = feedbackList.filter(f => f.rating === "negative");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-heading font-semibold">User Feedback</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" size="sm" data-testid="button-back-to-chat">
                Back to Chat
              </Button>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="space-y-8">
          {/* Stats Overview */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card data-testid="card-total-feedback">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Feedback</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-feedback">
                  {feedbackList.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  All ratings received
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-positive-feedback">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Positive Feedback</CardTitle>
                <ThumbsUp className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary" data-testid="text-positive-feedback">
                  {positiveFeedback.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {feedbackList.length > 0 ? `${Math.round((positiveFeedback.length / feedbackList.length) * 100)}%` : '0%'} of total
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-negative-feedback">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Negative Feedback</CardTitle>
                <ThumbsDown className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive" data-testid="text-negative-feedback">
                  {negativeFeedback.length}
                </div>
                <p className="text-xs text-muted-foreground">
                  {feedbackList.length > 0 ? `${Math.round((negativeFeedback.length / feedbackList.length) * 100)}%` : '0%'} of total
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Feedback List */}
          <Card data-testid="card-feedback-list">
            <CardHeader>
              <CardTitle>Recent Feedback</CardTitle>
              <CardDescription>
                User ratings and comments on AI responses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : feedbackList.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  No feedback received yet
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbackList.map((feedback) => (
                    <div
                      key={feedback.id}
                      className="border rounded-lg p-4 space-y-3"
                      data-testid={`feedback-item-${feedback.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {feedback.rating === "positive" ? (
                            <Badge variant="outline" className="border-primary text-primary">
                              <ThumbsUp className="h-3 w-3 mr-1" />
                              Positive
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="border-destructive text-destructive">
                              <ThumbsDown className="h-3 w-3 mr-1" />
                              Negative
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(feedback.timestamp).toLocaleString()}
                        </span>
                      </div>

                      <div className="bg-muted/50 rounded-lg p-3">
                        <p className="text-sm font-medium mb-1">AI Response:</p>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {feedback.message.content}
                        </p>
                      </div>

                      {feedback.feedbackText && (
                        <div className="pl-4 border-l-2 border-primary/20">
                          <p className="text-sm">
                            <span className="font-medium">User comment:</span> {feedback.feedbackText}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

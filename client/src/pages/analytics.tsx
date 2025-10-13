import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { MessageSquare, TrendingUp, Users, Activity } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

interface OverviewStats {
  totalConversations: number;
  totalMessages: number;
  avgMessagesPerConversation: number;
  messagesByRole: Record<string, number>;
}

interface TopicData {
  name: string;
  value: number;
}

interface ActivityData {
  date: string;
  count: number;
}

interface ConversationData {
  name: string;
  value: number;
}

const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted))", "hsl(280 60% 65%)", "hsl(340 75% 70%)", "hsl(160 60% 60%)", "hsl(45 85% 70%)"];

export default function Analytics() {
  const { data: overview } = useQuery<OverviewStats>({
    queryKey: ["/api/analytics/overview"],
  });

  const { data: topics = [] } = useQuery<TopicData[]>({
    queryKey: ["/api/analytics/topics"],
  });

  const { data: activity = [] } = useQuery<ActivityData[]>({
    queryKey: ["/api/analytics/activity"],
  });

  const { data: conversations = [] } = useQuery<ConversationData[]>({
    queryKey: ["/api/analytics/conversations"],
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-heading font-semibold">Analytics Dashboard</h1>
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
          {/* Overview Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-total-conversations">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-conversations">
                  {overview?.totalConversations ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Unique chat sessions
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-total-messages">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Messages</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-total-messages">
                  {overview?.totalMessages ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  All messages sent
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-avg-messages">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Messages/Chat</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-avg-messages">
                  {overview?.avgMessagesPerConversation ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Per conversation
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-user-messages">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">User Messages</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-user-messages">
                  {overview?.messagesByRole?.user ?? 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  From users
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Popular Topics */}
            <Card data-testid="card-popular-topics">
              <CardHeader>
                <CardTitle>Popular Topics</CardTitle>
                <CardDescription>
                  Distribution of conversation topics based on keywords
                </CardDescription>
              </CardHeader>
              <CardContent>
                {topics.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={topics}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="hsl(var(--primary))"
                        dataKey="value"
                      >
                        {topics.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No topic data available yet
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Conversation Length Distribution */}
            <Card data-testid="card-conversation-length">
              <CardHeader>
                <CardTitle>Conversation Length</CardTitle>
                <CardDescription>
                  Distribution of messages per conversation
                </CardDescription>
              </CardHeader>
              <CardContent>
                {conversations.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={conversations}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    No conversation data available yet
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Activity Over Time */}
          <Card data-testid="card-activity-timeline">
            <CardHeader>
              <CardTitle>Activity Over Time</CardTitle>
              <CardDescription>
                Message volume over the last 30 days
              </CardDescription>
            </CardHeader>
            <CardContent>
              {activity.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={activity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="date" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                      labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  No activity data available yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

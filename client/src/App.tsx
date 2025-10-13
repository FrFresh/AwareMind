import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Chat from "@/pages/chat";
import Widget from "@/pages/widget";
import Embed from "@/pages/embed";
import Analytics from "@/pages/analytics";
import FeedbackAdmin from "@/pages/feedback";
import SharePage from "@/pages/share";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Chat} />
      <Route path="/widget" component={Widget} />
      <Route path="/embed" component={Embed} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/feedback" component={FeedbackAdmin} />
      <Route path="/share/:slug" component={SharePage} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

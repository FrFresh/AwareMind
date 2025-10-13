import { type Message } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Copy, Check, Twitter, Facebook, Linkedin } from "lucide-react";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  message: Message;
}

interface SharedSnippet {
  id: string;
  messageId: string;
  snippet: string;
  shareSlug: string;
  timestamp: Date;
}

export function ShareDialog({ open, onOpenChange, message }: ShareDialogProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [sharedSnippet, setSharedSnippet] = useState<SharedSnippet | null>(null);

  const shareMutation = useMutation({
    mutationFn: async () => {
      const snippet = message.content.length > 200 
        ? message.content.substring(0, 200) + "..." 
        : message.content;
      
      const response = await apiRequest("POST", "/api/share", {
        messageId: message.id,
        snippet,
      });
      return await response.json();
    },
    onSuccess: (data) => {
      setSharedSnippet(data);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create shareable link. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleShare = () => {
    if (!sharedSnippet) {
      shareMutation.mutate();
    }
  };

  const shareUrl = sharedSnippet 
    ? `${window.location.origin}/share/${sharedSnippet.shareSlug}`
    : "";

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Share link copied to clipboard.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy link. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSocialShare = (platform: string) => {
    if (!shareUrl) return;

    const text = "Check out this wisdom from The Aware Brand AI";
    
    let url = "";
    switch (platform) {
      case "twitter":
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case "facebook":
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case "linkedin":
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
    }
    
    if (url) {
      window.open(url, "_blank", "width=600,height=400");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl" data-testid="dialog-share">
        <DialogHeader>
          <DialogTitle>Share This Wisdom</DialogTitle>
          <DialogDescription>
            Create a beautiful shareable card with this advice
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {!sharedSnippet ? (
            <div className="space-y-4">
              <div className="p-4 border border-card-border rounded-lg bg-card/50">
                <p className="text-sm leading-relaxed line-clamp-4">
                  {message.content}
                </p>
              </div>
              
              <Button 
                onClick={handleShare}
                disabled={shareMutation.isPending}
                className="w-full"
                data-testid="button-create-share"
              >
                {shareMutation.isPending ? "Creating..." : "Create Shareable Link"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-6 rounded-lg bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 border border-primary/30">
                <p className="text-sm leading-relaxed mb-4 line-clamp-4">
                  {sharedSnippet.snippet}
                </p>
                <p className="text-xs text-muted-foreground">— The Aware Brand AI</p>
              </div>

              <div className="space-y-3">
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    className="flex-1 px-3 py-2 text-sm border border-card-border rounded-md bg-card"
                    data-testid="input-share-url"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleCopyLink}
                    data-testid="button-copy-link"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleSocialShare("twitter")}
                    data-testid="button-share-twitter"
                  >
                    <Twitter className="h-4 w-4 mr-2" />
                    Twitter
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleSocialShare("facebook")}
                    data-testid="button-share-facebook"
                  >
                    <Facebook className="h-4 w-4 mr-2" />
                    Facebook
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleSocialShare("linkedin")}
                    data-testid="button-share-linkedin"
                  >
                    <Linkedin className="h-4 w-4 mr-2" />
                    LinkedIn
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

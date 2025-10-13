import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Check, Code2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Embed() {
  const [width, setWidth] = useState("400");
  const [height, setHeight] = useState("600");
  const [position, setPosition] = useState("bottom-right");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const baseUrl = window.location.origin;
  const widgetUrl = `${baseUrl}/widget`;

  const positions = {
    "bottom-right": "bottom: 20px; right: 20px;",
    "bottom-left": "bottom: 20px; left: 20px;",
    "top-right": "top: 20px; right: 20px;",
    "top-left": "top: 20px; left: 20px;",
  };

  const embedCode = `<!-- The Aware Brand AI Chatbot Widget -->
<iframe
  id="aware-chatbot"
  src="${widgetUrl}"
  style="
    position: fixed;
    ${positions[position as keyof typeof positions]}
    width: ${width}px;
    height: ${height}px;
    border: none;
    border-radius: 12px;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
    z-index: 9999;
  "
  allow="microphone"
></iframe>

<script>
  // Widget communication handler
  window.addEventListener('message', function(event) {
    const iframe = document.getElementById('aware-chatbot');
    if (event.data.type === 'closeWidget') {
      iframe.style.display = 'none';
    }
    if (event.data.type === 'toggleMinimize') {
      iframe.style.height = event.data.minimized ? '50px' : '${height}px';
    }
  });
</script>`;

  const handleCopy = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Embed code copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen p-6 bg-background">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold" data-testid="text-embed-title">
            Embed The Aware Brand AI
          </h1>
          <p className="text-muted-foreground">
            Add the AI chatbot to your website with a simple embed code
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Widget Configuration</CardTitle>
                <CardDescription>
                  Customize the appearance and position of your chatbot widget
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="width">Width (px)</Label>
                  <Input
                    id="width"
                    type="number"
                    value={width}
                    onChange={(e) => setWidth(e.target.value)}
                    min="300"
                    max="800"
                    data-testid="input-widget-width"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="height">Height (px)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    min="400"
                    max="900"
                    data-testid="input-widget-height"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <Select value={position} onValueChange={setPosition}>
                    <SelectTrigger id="position" data-testid="select-widget-position">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="top-left">Top Left</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>
                  See how your widget will look on your website
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative bg-muted rounded-lg p-4 h-96 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                    Your Website Content
                  </div>
                  <iframe
                    src={widgetUrl}
                    className="absolute rounded-lg shadow-xl border"
                    style={{
                      [position.includes('bottom') ? 'bottom' : 'top']: '20px',
                      [position.includes('right') ? 'right' : 'left']: '20px',
                      width: `${Math.min(parseInt(width) / 2, 200)}px`,
                      height: `${Math.min(parseInt(height) / 2, 300)}px`,
                    }}
                    data-testid="preview-iframe"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Code2 className="h-5 w-5" />
                  Embed Code
                </CardTitle>
                <CardDescription>
                  Copy and paste this code into your website
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Tabs defaultValue="html">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="html">HTML</TabsTrigger>
                    <TabsTrigger value="instructions">Instructions</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="html" className="space-y-4">
                    <div className="relative">
                      <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-xs">
                        <code>{embedCode}</code>
                      </pre>
                      <Button
                        size="sm"
                        variant="secondary"
                        className="absolute top-2 right-2"
                        onClick={handleCopy}
                        data-testid="button-copy-embed"
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4 mr-1" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4 mr-1" />
                            Copy
                          </>
                        )}
                      </Button>
                    </div>
                  </TabsContent>

                  <TabsContent value="instructions" className="space-y-4">
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      <h3>Installation Steps</h3>
                      <ol>
                        <li>
                          <strong>Copy the embed code</strong> from the HTML tab
                        </li>
                        <li>
                          <strong>Paste it into your website</strong> just before the closing{" "}
                          <code>&lt;/body&gt;</code> tag
                        </li>
                        <li>
                          <strong>Save and publish</strong> your website changes
                        </li>
                        <li>
                          The chatbot widget will appear on your website at the configured position
                        </li>
                      </ol>

                      <h3>Features</h3>
                      <ul>
                        <li>Fully responsive design</li>
                        <li>Dark/light theme support</li>
                        <li>Minimize/maximize functionality</li>
                        <li>Close button to hide widget</li>
                        <li>Persistent chat history</li>
                        <li>Voice input support (when enabled)</li>
                      </ul>

                      <h3>Customization</h3>
                      <p>
                        You can customize the widget's appearance by adjusting the width, height,
                        and position settings above. The embed code will update automatically.
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

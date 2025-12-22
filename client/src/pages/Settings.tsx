import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBotSettingsSchema } from "@shared/schema";
import { useBotSettings, useUpdateBotSettings } from "@/hooks/use-settings";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { Layout } from "@/components/Layout";
import { BotStatusCard } from "@/components/BotStatusCard";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, Loader2, Sparkles, MessageCircle, Key } from "lucide-react";
import type { InsertBotSettings } from "@shared/schema";

export default function Settings() {
  const { data: settings, isLoading } = useBotSettings();
  const { mutate: updateSettings, isPending: isSaving } = useUpdateBotSettings();
  const { toast } = useToast();

  const form = useForm<InsertBotSettings>({
    resolver: zodResolver(insertBotSettingsSchema),
    defaultValues: {
      telegramToken: "",
      targetChannelId: "",
      openaiPrompt: "",
    },
  });

  // Load settings into form when data arrives
  useEffect(() => {
    if (settings) {
      form.reset({
        telegramToken: settings.telegramToken || "",
        targetChannelId: settings.targetChannelId || "",
        openaiPrompt: settings.openaiPrompt || "",
      });
    }
  }, [settings, form]);

  const onSubmit = (data: InsertBotSettings) => {
    updateSettings(data, {
      onSuccess: () => {
        toast({
          title: "Configuration Saved",
          description: "Your bot settings have been updated successfully.",
        });
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
            <p className="text-muted-foreground">Loading configuration...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="grid gap-8 lg:grid-cols-[1fr,350px]">
        {/* Main Settings Column */}
        <div className="space-y-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-display font-bold text-foreground">Bot Configuration</h2>
              <p className="text-muted-foreground mt-2">Manage your Telegram bot credentials and AI personality.</p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Telegram Credentials Card */}
              <Card className="shadow-lg shadow-black/5 border-border/60">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-primary" />
                    Telegram Integration
                  </CardTitle>
                  <CardDescription>
                    Enter your bot token from BotFather and the channel ID where messages will be sent.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="telegramToken"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bot Token</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              placeholder="123456789:ABCdefGhIjKlmnOpqrstUvwxyz" 
                              className="pl-10 font-mono text-sm" 
                              {...field} 
                              type="password"
                            />
                            <Key className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                          </div>
                        </FormControl>
                        <FormDescription>
                          The API token provided by @BotFather.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="targetChannelId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Target Channel ID</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input 
                              placeholder="-1001234567890" 
                              className="pl-10 font-mono text-sm" 
                              {...field} 
                            />
                            <MessageCircle className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                          </div>
                        </FormControl>
                        <FormDescription>
                          The numeric ID of the Telegram channel or group (usually starts with -100).
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* AI Configuration Card */}
              <Card className="shadow-lg shadow-black/5 border-border/60">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    AI Persona
                  </CardTitle>
                  <CardDescription>
                    Configure how the AI generates feedback options for users.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="openaiPrompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>System Prompt</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Generate 15 short, positive feedback comments..." 
                            className="min-h-[150px] font-mono text-sm leading-relaxed resize-none" 
                            {...field} 
                          />
                        </FormControl>
                        <FormDescription>
                          Instructions for the OpenAI model. Be specific about tone and length.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end pt-4">
                <Button 
                  type="submit" 
                  size="lg" 
                  disabled={isSaving}
                  className="px-8 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg shadow-primary/25 hover:shadow-xl transition-all"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving Changes...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Configuration
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Sidebar Status Column */}
        <div className="space-y-6">
          <BotStatusCard />
          
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg text-primary">Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p>• Ensure your bot is an <strong>Administrator</strong> in the target channel.</p>
              <p>• The channel ID usually starts with <code>-100</code> for supergroups.</p>
              <p>• Changes to the prompt take effect on the next user interaction.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}

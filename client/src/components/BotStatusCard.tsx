import { useBotStatus, useRestartBot } from "@/hooks/use-settings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, Power, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function BotStatusCard() {
  const { data: statusData, isLoading } = useBotStatus();
  const { mutate: restartBot, isPending } = useRestartBot();
  const { toast } = useToast();

  const handleRestart = () => {
    restartBot(undefined, {
      onSuccess: () => {
        toast({
          title: "Bot Restarted",
          description: "The Telegram bot service has been successfully restarted.",
        });
      },
      onError: () => {
        toast({
          title: "Restart Failed",
          description: "Could not restart the bot. Check the server logs.",
          variant: "destructive",
        });
      }
    });
  };

  const status = statusData?.status || 'stopped';
  const isRunning = status === 'running';

  return (
    <Card className="overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all duration-300">
      <div className={cn(
        "h-2 w-full",
        isRunning ? "bg-green-500" : "bg-red-500"
      )} />
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Bot Health</CardTitle>
            <CardDescription>Current operational status</CardDescription>
          </div>
          <div className={cn(
            "px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 uppercase tracking-wider",
            isRunning ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
          )}>
            {isRunning ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
            {status}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Uptime</span>
              <p className="text-xl font-mono font-medium mt-1">
                {isLoading ? "..." : "99.9%"}
              </p>
            </div>
            <div className="p-3 bg-muted/50 rounded-lg border border-border/50">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Last Ping</span>
              <p className="text-xl font-mono font-medium mt-1">
                {isLoading ? "..." : "Just now"}
              </p>
            </div>
          </div>

          <Button 
            onClick={handleRestart} 
            disabled={isPending}
            className="w-full bg-card hover:bg-accent text-foreground border border-border shadow-sm"
            variant="outline"
          >
            <RefreshCw className={cn("w-4 h-4 mr-2", isPending && "animate-spin")} />
            {isPending ? "Restarting Service..." : "Restart Service"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

import { Layout } from "@/components/Layout";
import { useFeedbackLogs } from "@/hooks/use-logs";
import { format } from "date-fns";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, MessageSquare, User, Calendar, FileText } from "lucide-react";

export default function Logs() {
  const { data: logs, isLoading } = useFeedbackLogs();

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-display font-bold text-foreground">Feedback Logs</h2>
          <p className="text-muted-foreground mt-2">History of feedback sent by users to your channel.</p>
        </div>

        <Card className="border-border/60 shadow-lg shadow-black/5">
          <CardHeader className="border-b border-border/50 bg-muted/20">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Activity History</CardTitle>
                <CardDescription>Latest {logs?.length || 0} feedback submissions</CardDescription>
              </div>
              <Badge variant="secondary" className="px-3 py-1">
                Total: {logs?.length || 0}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-muted-foreground">Loading activity logs...</p>
              </div>
            ) : logs && logs.length > 0 ? (
              <Table>
                <TableHeader className="bg-muted/30">
                  <TableRow>
                    <TableHead className="w-[200px]">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Timestamp
                      </div>
                    </TableHead>
                    <TableHead className="w-[200px]">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        User
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Selected Feedback
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-muted/20 transition-colors">
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {log.sentAt ? format(new Date(log.sentAt), "MMM d, yyyy HH:mm:ss") : "-"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">{log.telegramUsername ? `@${log.telegramUsername}` : "Anonymous"}</span>
                          <span className="text-xs text-muted-foreground font-mono">ID: {log.telegramUserId}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="p-3 rounded-lg bg-muted/30 border border-border/50 text-sm italic text-foreground/90 relative group">
                           <FileText className="w-3 h-3 text-primary/40 absolute top-2 left-2" />
                           <span className="pl-4 block">"{log.selectedFeedback}"</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-muted-foreground/50" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">No logs yet</h3>
                <p className="text-muted-foreground max-w-sm mt-2">
                  Once users interact with your bot and send feedback, the records will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

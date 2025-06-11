import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare } from "lucide-react";
import { useLocation } from "wouter";

export default function GlobalChatManagement() {
  const [, navigate] = useLocation();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            AI アシスタント チャット
          </h1>
          <p className="text-muted-foreground mt-1">
            プロジェクト管理のためのAIアシスタント
          </p>
        </div>
        <Button onClick={() => navigate('/projects')}>
          <MessageSquare className="h-4 w-4 mr-2" />
          プロジェクト一覧
        </Button>
      </div>

      {/* Chat Area with Embedded iframe */}
      <div className="h-[calc(100vh-12rem)]">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              AI チャットボット
            </CardTitle>
          </CardHeader>
          
          <CardContent className="flex-1 p-0">
            <iframe
              src="https://udify.app/chatbot/6k5jQwakXZB6BgJf"
              style={{width: '100%', height: '100%', minHeight: '700px'}}
              frameBorder="0"
              allow="microphone"
              title="AI チャットボット"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
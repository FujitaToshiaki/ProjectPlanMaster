import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ArrowLeft, Users } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function ChatRoom() {
  const { id: projectId, stage } = useParams();
  const [, navigate] = useLocation();

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const getStageDisplayName = (stage: string | undefined) => {
    const stageNames: Record<string, string> = {
      'rfp': 'RFP解析',
      'proposal': '提案検討', 
      'planning': '計画立案',
      'estimation': '見積作成',
      'requirements': '要件定義'
    };
    return stageNames[stage || ''] || '不明な段階';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${projectId}`)}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            プロジェクトに戻る
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {getStageDisplayName(stage)} - チャット
            </h1>
            <p className="text-muted-foreground mt-1">
              {project?.name} - AI アシスタント チャット
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary">
            {getStageDisplayName(stage)}
          </Badge>
        </div>
      </div>

      {/* Chat Area with Embedded iframe */}
      <div className="h-[calc(100vh-12rem)]">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              AI アシスタント チャット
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
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Send, Star, Users, Clock, CheckSquare, FileText, ArrowLeft } from "lucide-react";
import { useParams, useLocation } from "wouter";

interface ChatMessage {
  id: string;
  userId: string;
  message: string;
  messageType: string;
  isDecision: boolean;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

export default function ChatRoom() {
  const { id: projectId, stage } = useParams();
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [isDecision, setIsDecision] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: messages, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/chat/${stage}`],
    refetchInterval: 5000, // Refresh every 5 seconds for real-time feel
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { message: string; isDecision: boolean; messageType: string }) => {
      return apiRequest('POST', `/api/projects/${projectId}/chat/${stage}`, messageData);
    },
    onSuccess: () => {
      setMessage("");
      setIsDecision(false);
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/chat/${stage}`] });
    },
    onError: (error: any) => {
      toast({
        title: "送信エラー",
        description: error.message || "メッセージの送信に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!message.trim()) return;
    
    sendMessageMutation.mutate({
      message: message.trim(),
      isDecision,
      messageType: isDecision ? "decision" : "message"
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getStageDisplayName = (stage: string) => {
    switch (stage) {
      case 'rfp': return 'RFP検討';
      case 'proposal': return '提案検討';
      case 'planning': return '計画策定';
      case 'estimation': return '見積調整';
      case 'requirements': return '要件定義';
      default: return stage;
    }
  };

  const getMessageTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}日前`;
    if (hours > 0) return `${hours}時間前`;
    if (minutes > 0) return `${minutes}分前`;
    return '今';
  };

  const decisions = messages?.filter((msg: ChatMessage) => msg.isDecision) || [];
  const participants = Array.from(new Set(messages?.map((msg: ChatMessage) => msg.userId) || []));

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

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
              {project?.name} - 段階別協議・意思決定
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {participants.length}名参加中
          </div>
          <Badge variant="secondary">
            {getStageDisplayName(stage)}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-12rem)]">
        {/* Chat Messages */}
        <div className="lg:col-span-3">
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                ディスカッション
              </CardTitle>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages && messages.length > 0 ? (
                    messages.map((msg: ChatMessage) => (
                      <div key={msg.id} className={`flex gap-3 ${msg.userId === user?.id ? 'justify-end' : 'justify-start'}`}>
                        {msg.userId !== user?.id && (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={msg.user?.profileImageUrl} />
                            <AvatarFallback>
                              {msg.user?.firstName?.[0] || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div className={`max-w-[70%] ${msg.userId === user?.id ? 'text-right' : 'text-left'}`}>
                          <div className="flex items-center gap-2 mb-1">
                            {msg.userId !== user?.id && (
                              <span className="text-sm font-medium">
                                {msg.user?.firstName} {msg.user?.lastName}
                              </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {getMessageTime(msg.createdAt)}
                            </span>
                            {msg.isDecision && (
                              <Badge variant="default" className="text-xs">
                                <Star className="h-3 w-3 mr-1" />
                                決定事項
                              </Badge>
                            )}
                          </div>
                          
                          <div className={`rounded-lg p-3 ${
                            msg.userId === user?.id 
                              ? 'bg-primary text-primary-foreground' 
                              : 'bg-muted'
                          } ${msg.isDecision ? 'border-2 border-yellow-400' : ''}`}>
                            <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                          </div>
                        </div>
                        
                        {msg.userId === user?.id && (
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user?.profileImageUrl} />
                            <AvatarFallback>
                              {user?.firstName?.[0] || 'U'}
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">
                        まだメッセージがありません。最初のメッセージを送信しましょう。
                      </p>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
              
              <Separator />
              
              {/* Message Input */}
              <div className="p-4 space-y-3">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="decision-mode"
                    checked={isDecision}
                    onCheckedChange={setIsDecision}
                  />
                  <Label htmlFor="decision-mode" className="text-sm">
                    決定事項として記録
                  </Label>
                </div>
                
                <div className="flex gap-2">
                  <Input
                    placeholder="メッセージを入力..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!message.trim() || sendMessageMutation.isPending}
                    size="sm"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Decisions Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="h-4 w-4" />
                決定事項
              </CardTitle>
            </CardHeader>
            <CardContent>
              {decisions.length > 0 ? (
                <div className="space-y-3">
                  {decisions.slice(-5).map((decision: ChatMessage) => (
                    <div key={decision.id} className="p-2 bg-yellow-50 dark:bg-yellow-950/20 rounded border-l-2 border-yellow-400">
                      <p className="text-xs text-muted-foreground mb-1">
                        {getMessageTime(decision.createdAt)}
                      </p>
                      <p className="text-sm">{decision.message}</p>
                    </div>
                  ))}
                  {decisions.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center">
                      他 {decisions.length - 5} 件の決定事項
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  まだ決定事項がありません
                </p>
              )}
            </CardContent>
          </Card>

          {/* Stage Navigation */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <FileText className="h-4 w-4" />
                段階別チャット
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { stage: 'rfp', name: 'RFP検討' },
                  { stage: 'proposal', name: '提案検討' },
                  { stage: 'planning', name: '計画策定' },
                  { stage: 'estimation', name: '見積調整' },
                  { stage: 'requirements', name: '要件定義' }
                ].map((item) => (
                  <Button
                    key={item.stage}
                    variant={stage === item.stage ? "default" : "outline"}
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => navigate(`/projects/${projectId}/chat/${item.stage}`)}
                  >
                    {item.name}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Participants */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Users className="h-4 w-4" />
                参加者
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {participants.slice(0, 5).map((participantId: string) => {
                  const participantMessages = messages?.filter((msg: ChatMessage) => msg.userId === participantId);
                  const lastMessage = participantMessages?.[participantMessages.length - 1];
                  
                  return (
                    <div key={participantId} className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={lastMessage?.user?.profileImageUrl} />
                        <AvatarFallback className="text-xs">
                          {lastMessage?.user?.firstName?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {lastMessage?.user?.firstName} {lastMessage?.user?.lastName}
                        </p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {lastMessage ? getMessageTime(lastMessage.createdAt) : '未参加'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

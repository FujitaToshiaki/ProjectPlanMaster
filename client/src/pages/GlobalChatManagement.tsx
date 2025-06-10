import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { 
  MessageSquare, 
  Search, 
  Eye, 
  Calendar,
  Building,
  Users,
  FileText,
  Clock,
  CheckCircle
} from "lucide-react";
import { useLocation } from "wouter";

export default function GlobalChatManagement() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const filteredProjects = (projects || []).filter((project: any) => 
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getChatStageFromCurrentStage = (currentStage: string) => {
    switch (currentStage) {
      case 'rfp':
        return 'rfp';
      case 'proposal':
        return 'proposal';
      case 'planning':
        return 'planning';
      case 'estimation':
        return 'estimation';
      case 'requirements':
        return 'requirements';
      default:
        return 'rfp';
    }
  };

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'rfp':
        return 'RFP検討';
      case 'proposal':
        return '提案検討';
      case 'planning':
        return '計画策定';
      case 'estimation':
        return '見積検討';
      case 'requirements':
        return '要件定義';
      default:
        return '不明';
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'rfp':
        return 'bg-blue-100 text-blue-800';
      case 'proposal':
        return 'bg-orange-100 text-orange-800';
      case 'planning':
        return 'bg-green-100 text-green-800';
      case 'estimation':
        return 'bg-purple-100 text-purple-800';
      case 'requirements':
        return 'bg-indigo-100 text-indigo-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const stageStats = filteredProjects.reduce((stats: any, project: any) => {
    const stage = getChatStageFromCurrentStage(project.currentStage);
    stats[stage] = (stats[stage] || 0) + 1;
    return stats;
  }, {});

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            チャット管理
          </h1>
          <p className="text-muted-foreground mt-1">
            全プロジェクトのチャット状況を一覧で確認・管理できます
          </p>
        </div>
        <Button onClick={() => navigate('/projects')}>
          <MessageSquare className="h-4 w-4 mr-2" />
          プロジェクト一覧
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="プロジェクト名またはクライアント名で検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">総チャット数</p>
                <p className="text-2xl font-bold">{filteredProjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">RFP検討</p>
                <p className="text-2xl font-bold">{stageStats.rfp || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">提案検討</p>
                <p className="text-2xl font-bold">{stageStats.proposal || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">計画策定</p>
                <p className="text-2xl font-bold">{stageStats.planning || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">見積・要件</p>
                <p className="text-2xl font-bold">{(stageStats.estimation || 0) + (stageStats.requirements || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            チャットルーム一覧
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProjects.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? "検索条件に一致するプロジェクトが見つかりません" : "プロジェクトがありません"}
              </p>
              {!searchTerm && (
                <Button 
                  className="mt-4" 
                  onClick={() => navigate('/projects/new')}
                >
                  新規プロジェクト作成
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProjects
                .sort((a: any, b: any) => {
                  // 現在進行中のステージを優先してソート
                  const stageOrder = { 'requirements': 0, 'estimation': 1, 'planning': 2, 'proposal': 3, 'rfp': 4 };
                  const stageA = getChatStageFromCurrentStage(a.currentStage);
                  const stageB = getChatStageFromCurrentStage(b.currentStage);
                  return (stageOrder[stageA as keyof typeof stageOrder] || 5) - (stageOrder[stageB as keyof typeof stageOrder] || 5);
                })
                .map((project: any) => {
                  const chatStage = getChatStageFromCurrentStage(project.currentStage);
                  
                  return (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-cyan-100 rounded-lg flex items-center justify-center">
                          <MessageSquare className="h-6 w-6 text-cyan-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{project.name}</h3>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Building className="h-3 w-3" />
                              {project.clientName}
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {project.endDate ? new Date(project.endDate).toLocaleDateString('ja-JP') : '期限未設定'}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              最終更新: {new Date(project.updatedAt || project.createdAt).toLocaleDateString('ja-JP')}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={getStageColor(chatStage)}>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="h-4 w-4" />
                            {getStageLabel(chatStage)}
                          </div>
                        </Badge>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/projects/${project.id}/chat/${chatStage}`)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          チャット参加
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
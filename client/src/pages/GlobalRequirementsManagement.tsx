import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { 
  CheckSquare, 
  Search, 
  Eye, 
  Calendar,
  Building,
  FileText,
  Users,
  Target,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { useLocation } from "wouter";

export default function GlobalRequirementsManagement() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const filteredProjects = (projects || []).filter((project: any) => 
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRequirementStatus = (project: any) => {
    // プロジェクトの進行状況に基づいて要件定義の状況を判定
    switch (project.currentStage) {
      case 'requirements':
        return 'in-progress';
      case 'planning':
      case 'estimation':
        return 'completed';
      case 'rfp':
      case 'proposal':
        return 'pending';
      default:
        return 'not-started';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'not-started':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return '完了';
      case 'in-progress':
        return '作業中';
      case 'pending':
        return '待機中';
      case 'not-started':
        return '未開始';
      default:
        return '不明';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'in-progress':
        return <Target className="h-4 w-4" />;
      case 'pending':
        return <AlertCircle className="h-4 w-4" />;
      case 'not-started':
        return <CheckSquare className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const requirementStats = filteredProjects.reduce((stats: any, project: any) => {
    const status = getRequirementStatus(project);
    stats[status] = (stats[status] || 0) + 1;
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
            要件定義管理
          </h1>
          <p className="text-muted-foreground mt-1">
            全プロジェクトの要件定義状況を一覧で確認・管理できます
          </p>
        </div>
        <Button onClick={() => navigate('/projects/new')}>
          <CheckSquare className="h-4 w-4 mr-2" />
          新規プロジェクト作成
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CheckSquare className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">総プロジェクト数</p>
                <p className="text-2xl font-bold">{filteredProjects.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">完了</p>
                <p className="text-2xl font-bold">{requirementStats.completed || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Target className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">作業中</p>
                <p className="text-2xl font-bold">{requirementStats['in-progress'] || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">待機中</p>
                <p className="text-2xl font-bold">{requirementStats.pending || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5" />
            要件定義一覧
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProjects.length === 0 ? (
            <div className="text-center py-8">
              <CheckSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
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
                  const statusA = getRequirementStatus(a);
                  const statusB = getRequirementStatus(b);
                  const priority = { 'in-progress': 0, 'pending': 1, 'not-started': 2, 'completed': 3 };
                  return (priority[statusA as keyof typeof priority] || 4) - (priority[statusB as keyof typeof priority] || 4);
                })
                .map((project: any) => {
                  const requirementStatus = getRequirementStatus(project);
                  
                  return (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                          <CheckSquare className="h-6 w-6 text-emerald-600" />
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
                              <Users className="h-3 w-3" />
                              現在段階: {
                                project.currentStage === 'rfp' ? 'RFP受領' :
                                project.currentStage === 'proposal' ? '提案検討' :
                                project.currentStage === 'planning' ? '計画策定' :
                                project.currentStage === 'estimation' ? '見積作成' :
                                project.currentStage === 'requirements' ? '要件定義' : '不明'
                              }
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(requirementStatus)}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(requirementStatus)}
                            {getStatusLabel(requirementStatus)}
                          </div>
                        </Badge>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/projects/${project.id}/requirements`)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          要件確認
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
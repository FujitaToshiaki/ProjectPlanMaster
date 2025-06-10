import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { 
  Calendar, 
  Search, 
  Eye, 
  Clock,
  Building,
  AlertTriangle,
  CheckCircle,
  User,
  CalendarClock
} from "lucide-react";
import { useLocation } from "wouter";

export default function GlobalScheduleManagement() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const filteredProjects = (projects || []).filter((project: any) => 
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getScheduleStatus = (project: any) => {
    if (!project.endDate) return 'no-date';
    
    const endDate = new Date(project.endDate);
    const today = new Date();
    const daysUntilEnd = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilEnd < 0) return 'overdue';
    if (daysUntilEnd <= 7) return 'urgent';
    if (daysUntilEnd <= 30) return 'warning';
    return 'normal';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'bg-red-100 text-red-800';
      case 'urgent':
        return 'bg-orange-100 text-orange-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'normal':
        return 'bg-green-100 text-green-800';
      case 'no-date':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'overdue':
        return '期限超過';
      case 'urgent':
        return '緊急';
      case 'warning':
        return '注意';
      case 'normal':
        return '正常';
      case 'no-date':
        return '期限未設定';
      default:
        return '不明';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'overdue':
        return <AlertTriangle className="h-4 w-4" />;
      case 'urgent':
        return <Clock className="h-4 w-4" />;
      case 'warning':
        return <CalendarClock className="h-4 w-4" />;
      case 'normal':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Calendar className="h-4 w-4" />;
    }
  };

  const scheduleStats = filteredProjects.reduce((stats: any, project: any) => {
    const status = getScheduleStatus(project);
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
            スケジュール管理
          </h1>
          <p className="text-muted-foreground mt-1">
            全プロジェクトのスケジュール状況を一覧で確認・管理できます
          </p>
        </div>
        <Button onClick={() => navigate('/projects/new')}>
          <Calendar className="h-4 w-4 mr-2" />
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
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Calendar className="h-8 w-8 text-blue-600" />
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
              <AlertTriangle className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">期限超過</p>
                <p className="text-2xl font-bold">{scheduleStats.overdue || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">緊急案件</p>
                <p className="text-2xl font-bold">{scheduleStats.urgent || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CalendarClock className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">注意案件</p>
                <p className="text-2xl font-bold">{scheduleStats.warning || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">正常</p>
                <p className="text-2xl font-bold">{scheduleStats.normal || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            スケジュール一覧
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProjects.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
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
                  const statusA = getScheduleStatus(a);
                  const statusB = getScheduleStatus(b);
                  const priority = { 'overdue': 0, 'urgent': 1, 'warning': 2, 'normal': 3, 'no-date': 4 };
                  return (priority[statusA as keyof typeof priority] || 5) - (priority[statusB as keyof typeof priority] || 5);
                })
                .map((project: any) => {
                  const scheduleStatus = getScheduleStatus(project);
                  const endDate = project.endDate ? new Date(project.endDate) : null;
                  const daysUntilEnd = endDate ? Math.ceil((endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : null;
                  
                  return (
                    <div
                      key={project.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-indigo-100 rounded-lg flex items-center justify-center">
                          <Calendar className="h-6 w-6 text-indigo-600" />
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
                              {endDate ? endDate.toLocaleDateString('ja-JP') : '期限未設定'}
                            </div>
                            {daysUntilEnd !== null && (
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {daysUntilEnd > 0 ? `残り${daysUntilEnd}日` : `${Math.abs(daysUntilEnd)}日超過`}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(scheduleStatus)}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(scheduleStatus)}
                            {getStatusLabel(scheduleStatus)}
                          </div>
                        </Badge>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigate(`/projects/${project.id}/planning`)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          計画確認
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
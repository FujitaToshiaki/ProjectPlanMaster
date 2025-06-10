import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import StatsCard from "@/components/StatsCard";
import ProjectTable from "@/components/ProjectTable";
import { Plus, Search, BarChart, Upload, Lightbulb } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const [, navigate] = useLocation();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/dashboard/activity"],
  });

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'rfp-upload':
        navigate('/projects/new?step=rfp');
        break;
      case 'create-proposal':
        navigate('/projects/new?step=proposal');
        break;
      case 'search-knowledge':
        navigate('/knowledge/search');
        break;
      case 'analyze-performance':
        navigate('/analytics');
        break;
    }
  };

  if (statsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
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
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          ダッシュボード
        </h1>
        <Button onClick={() => navigate('/projects/new')} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          新規プロジェクト
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="RFP受領"
          value={stats?.rfpCount || 0}
          change={stats?.rfpChange || 0}
          icon="file-text"
          color="blue"
        />
        <StatsCard
          title="計画中"
          value={stats?.planningCount || 0}
          change={stats?.planningChange || 0}
          icon="chart-line"
          color="orange"
        />
        <StatsCard
          title="見積中"
          value={stats?.estimationCount || 0}
          change={stats?.estimationChange || 0}
          icon="calculator"
          color="green"
        />
        <StatsCard
          title="総売上"
          value={`¥${stats?.totalSales || 0}M`}
          change={stats?.salesChange || 0}
          icon="yen-sign"
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Status Chart */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>プロジェクト段階分布</CardTitle>
            <Button variant="ghost" size="sm">
              <BarChart className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">RFP受領</span>
                <span className="text-sm text-muted-foreground">{stats?.rfpCount || 0}</span>
              </div>
              <Progress value={(stats?.rfpCount || 0) * 4} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">提案検討</span>
                <span className="text-sm text-muted-foreground">{stats?.proposalCount || 0}</span>
              </div>
              <Progress value={(stats?.proposalCount || 0) * 4} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">計画策定</span>
                <span className="text-sm text-muted-foreground">{stats?.planningCount || 0}</span>
              </div>
              <Progress value={(stats?.planningCount || 0) * 4} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">見積作成</span>
                <span className="text-sm text-muted-foreground">{stats?.estimationCount || 0}</span>
              </div>
              <Progress value={(stats?.estimationCount || 0) * 4} className="h-2" />
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">要件定義</span>
                <span className="text-sm text-muted-foreground">{stats?.requirementsCount || 0}</span>
              </div>
              <Progress value={(stats?.requirementsCount || 0) * 4} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>最近のアクティビティ</CardTitle>
            <Button variant="ghost" size="sm">
              すべて表示
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity?.slice(0, 5).map((activity: any) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'approval' ? 'bg-green-500' :
                    activity.type === 'upload' ? 'bg-blue-500' :
                    activity.type === 'review' ? 'bg-orange-500' :
                    'bg-purple-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      <span className="font-medium">{activity.projectName}</span>
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500">{activity.timestamp}</p>
                  </div>
                </div>
              )) || [
                {
                  id: 1,
                  projectName: "製造業A社ERPプロジェクト",
                  message: "の見積が承認されました",
                  timestamp: "2時間前",
                  type: "approval"
                },
                {
                  id: 2,
                  projectName: "小売業B社",
                  message: "から新しいRFPが受領されました",
                  timestamp: "4時間前",
                  type: "upload"
                },
                {
                  id: 3,
                  projectName: "金融機関C社",
                  message: "の要件定義レビューが完了しました",
                  timestamp: "6時間前",
                  type: "review"
                }
              ].map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'approval' ? 'bg-green-500' :
                    activity.type === 'upload' ? 'bg-blue-500' :
                    activity.type === 'review' ? 'bg-orange-500' :
                    'bg-purple-500'
                  }`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-white">
                      <span className="font-medium">{activity.projectName}</span>
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500">{activity.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Projects */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>現在の担当プロジェクト</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={() => navigate('/projects/new')}>
              <Plus className="h-4 w-4 mr-2" />
              新規プロジェクト
            </Button>
            <Button variant="outline">
              <Search className="h-4 w-4 mr-2" />
              フィルター
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ProjectTable 
            projects={projects?.slice(0, 5) || []} 
            isLoading={projectsLoading}
            showActions={true}
          />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>クイックアクション</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-blue-50 dark:hover:bg-blue-950"
              onClick={() => handleQuickAction('rfp-upload')}
            >
              <Upload className="h-8 w-8 text-blue-600" />
              <div className="text-center">
                <p className="font-medium">RFPアップロード</p>
                <p className="text-xs text-muted-foreground">新しいRFPを登録</p>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-green-50 dark:hover:bg-green-950"
              onClick={() => handleQuickAction('create-proposal')}
            >
              <Lightbulb className="h-8 w-8 text-green-600" />
              <div className="text-center">
                <p className="font-medium">提案作成</p>
                <p className="text-xs text-muted-foreground">新しい提案を開始</p>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-orange-50 dark:hover:bg-orange-950"
              onClick={() => handleQuickAction('search-knowledge')}
            >
              <Search className="h-8 w-8 text-orange-600" />
              <div className="text-center">
                <p className="font-medium">ナレッジ検索</p>
                <p className="text-xs text-muted-foreground">過去実績を検索</p>
              </div>
            </Button>
            
            <Button
              variant="outline"
              className="h-24 flex flex-col items-center justify-center space-y-2 hover:bg-purple-50 dark:hover:bg-purple-950"
              onClick={() => handleQuickAction('analyze-performance')}
            >
              <BarChart className="h-8 w-8 text-purple-600" />
              <div className="text-center">
                <p className="font-medium">実績分析</p>
                <p className="text-xs text-muted-foreground">パフォーマンス分析</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  FileText, 
  Upload, 
  Lightbulb, 
  Calculator, 
  ClipboardList,
  MessageSquare,
  Calendar,
  Users,
  Settings
} from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function ProjectDetail() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: rfp } = useQuery({
    queryKey: [`/api/projects/${projectId}/rfp`],
  });

  const { data: proposal } = useQuery({
    queryKey: [`/api/projects/${projectId}/proposal`],
  });

  const getStageProgress = (currentStage: string) => {
    const stages = ['rfp', 'proposal', 'planning', 'estimation', 'requirements', 'development', 'completed'];
    const currentIndex = stages.indexOf(currentStage);
    return ((currentIndex + 1) / stages.length) * 100;
  };

  const getStageBadge = (stage: string) => {
    switch (stage) {
      case 'rfp':
        return <Badge variant="outline">RFP受領</Badge>;
      case 'proposal':
        return <Badge variant="secondary">提案検討</Badge>;
      case 'planning':
        return <Badge variant="default">計画策定</Badge>;
      case 'estimation':
        return <Badge className="bg-orange-100 text-orange-800">見積作成</Badge>;
      case 'requirements':
        return <Badge className="bg-green-100 text-green-800">要件定義</Badge>;
      case 'development':
        return <Badge className="bg-blue-100 text-blue-800">開発</Badge>;
      case 'completed':
        return <Badge className="bg-purple-100 text-purple-800">完了</Badge>;
      default:
        return <Badge variant="outline">{stage}</Badge>;
    }
  };

  if (!project) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="space-y-4">
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/projects')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          プロジェクト一覧に戻る
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {project.name}
            </h1>
            {getStageBadge(project.currentStage)}
          </div>
          <p className="text-muted-foreground mt-1">
            {project.clientName} • {project.description}
          </p>
        </div>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            プロジェクト進捗
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">全体進捗</span>
              <span className="text-sm text-muted-foreground">
                {Math.round(getStageProgress(project.currentStage))}%
              </span>
            </div>
            <Progress value={getStageProgress(project.currentStage)} className="h-2" />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="font-medium">現在の段階</p>
                <p className="text-muted-foreground">{project.currentStage}</p>
              </div>
              <div>
                <p className="font-medium">ステータス</p>
                <p className="text-muted-foreground">{project.status}</p>
              </div>
              <div>
                <p className="font-medium">優先度</p>
                <p className="text-muted-foreground">{project.priority}</p>
              </div>
              <div>
                <p className="font-medium">予算</p>
                <p className="text-muted-foreground">{project.budget || '未設定'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* RFP Management */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow" 
              onClick={() => navigate(`/projects/${projectId}/rfp`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              RFP管理
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              RFPファイルのアップロード・解析・管理
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">
                {rfp ? 'RFPアップロード済み' : 'RFP未アップロード'}
              </span>
              <Badge variant={rfp ? "default" : "outline"}>
                {rfp ? '完了' : '未完了'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Proposal Management */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/projects/${projectId}/proposal`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              提案管理
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              提案策定・技術的アプローチ・競合分析
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">
                {proposal ? '提案策定済み' : '提案策定待ち'}
              </span>
              <Badge variant={proposal ? "default" : "outline"}>
                {proposal ? '完了' : '未完了'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Project Planning */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/projects/${projectId}/planning`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              計画策定
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              WBS作成・マイルストーン・リソース計画
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">計画策定</span>
              <Badge variant="outline">準備中</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Estimation Management */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/projects/${projectId}/estimation`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              見積管理
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              工数見積・コスト算定・リスク評価
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">見積作成</span>
              <Badge variant="outline">準備中</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Requirements Definition */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/projects/${projectId}/requirements`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5" />
              要件定義
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              機能要件・非機能要件・制約条件の定義
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">要件定義</span>
              <Badge variant="outline">準備中</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Chat Room */}
        <Card className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => navigate(`/projects/${projectId}/chat/${project.currentStage}`)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              チャットルーム
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              リアルタイムコラボレーション・意思決定記録
            </p>
            <div className="flex items-center justify-between">
              <span className="text-sm">チャット</span>
              <Badge variant="secondary">利用可能</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            クイックアクション
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${projectId}/rfp`)}>
              <FileText className="h-4 w-4 mr-2" />
              RFP確認
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${projectId}/proposal`)}>
              <Lightbulb className="h-4 w-4 mr-2" />
              提案策定
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate(`/projects/${projectId}/chat/${project.currentStage}`)}>
              <MessageSquare className="h-4 w-4 mr-2" />
              チャット開始
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
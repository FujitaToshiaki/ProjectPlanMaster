import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import DocumentGenerator from "@/components/DocumentGenerator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Users, AlertTriangle, Target, ChevronRight, RefreshCw } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function ProjectPlanning() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("wbs");

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: plan, isLoading: planLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/plan`],
  });

  const { data: proposal } = useQuery({
    queryKey: [`/api/projects/${projectId}/proposal`],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/projects/${projectId}/plan/generate`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "プロジェクト計画生成完了",
        description: "AIによるプロジェクト計画策定が完了しました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/plan`] });
    },
    onError: (error: any) => {
      toast({
        title: "生成エラー",
        description: error.message || "プロジェクト計画の生成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  if (planLoading) {
    return (
      <div className="p-6 space-y-6">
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            プロジェクト計画策定
          </h1>
          <p className="text-muted-foreground mt-1">
            {project?.name} - WBS・スケジュール・リソース計画
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}/proposal`)}>
            提案に戻る
          </Button>
          {plan && (
            <Button onClick={() => navigate(`/projects/${projectId}/estimation`)}>
              <ChevronRight className="h-4 w-4 mr-2" />
              見積作成へ進む
            </Button>
          )}
        </div>
      </div>

      {/* Planning Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              計画策定状況
            </CardTitle>
            <Badge variant={plan ? "default" : "secondary"}>
              {plan ? "策定済み" : "策定待ち"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {plan ? "プロジェクト計画策定済み" : "プロジェクト計画の策定が必要です"}
              </p>
              <p className="text-sm text-muted-foreground">
                {plan 
                  ? `最終更新: ${new Date(plan.updatedAt).toLocaleDateString('ja-JP')}`
                  : "承認済み提案に基づいて計画を策定してください"
                }
              </p>
            </div>
            {!plan && proposal && (
              <Button 
                onClick={handleGenerate}
                disabled={generateMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {generateMutation.isPending ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    AI計画生成中...
                  </>
                ) : (
                  <>
                    <Calendar className="h-4 w-4 mr-2" />
                    AI計画生成
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Plan Content */}
      {plan && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="wbs">WBS</TabsTrigger>
            <TabsTrigger value="schedule">スケジュール</TabsTrigger>
            <TabsTrigger value="resources">リソース計画</TabsTrigger>
            <TabsTrigger value="risks">リスク分析</TabsTrigger>
          </TabsList>

          <TabsContent value="wbs" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>作業分解構造 (WBS)</CardTitle>
              </CardHeader>
              <CardContent>
                {plan.wbs && plan.wbs.phases ? (
                  <div className="space-y-4">
                    {plan.wbs.phases.map((phase: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-lg">{phase.name}</h3>
                          <Badge variant="outline">{phase.duration}</Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium mb-2">主要タスク</h4>
                            <ul className="space-y-1">
                              {phase.tasks?.map((task: string, taskIndex: number) => (
                                <li key={taskIndex} className="text-sm flex items-center gap-2">
                                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                  {task}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">成果物</h4>
                            <ul className="space-y-1">
                              {phase.deliverables?.map((deliverable: string, delIndex: number) => (
                                <li key={delIndex} className="text-sm flex items-center gap-2">
                                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                                  {deliverable}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">WBS情報がありません</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>プロジェクトスケジュール</CardTitle>
                </CardHeader>
                <CardContent>
                  {plan.schedule ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">開始日</p>
                          <p className="text-lg font-semibold">
                            {plan.schedule.startDate ? new Date(plan.schedule.startDate).toLocaleDateString('ja-JP') : '未設定'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">終了予定日</p>
                          <p className="text-lg font-semibold">
                            {plan.schedule.endDate ? new Date(plan.schedule.endDate).toLocaleDateString('ja-JP') : '未設定'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">総期間</p>
                        <p className="text-lg font-semibold">{plan.schedule.totalDuration}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">スケジュール情報がありません</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>マイルストーン</CardTitle>
                </CardHeader>
                <CardContent>
                  {plan.milestones && plan.milestones.length > 0 ? (
                    <div className="space-y-3">
                      {plan.milestones.map((milestone: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{milestone.name}</p>
                            <p className="text-sm text-muted-foreground">{milestone.description}</p>
                          </div>
                          <Badge variant="outline">
                            {milestone.date ? new Date(milestone.date).toLocaleDateString('ja-JP') : '未設定'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">マイルストーン情報がありません</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  リソース計画
                </CardTitle>
              </CardHeader>
              <CardContent>
                {plan.resourcePlan ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-2">総工数</p>
                        <p className="text-2xl font-bold">{plan.resourcePlan.totalEffort}</p>
                      </div>
                    </div>
                    
                    {plan.resourcePlan.roles && (
                      <div>
                        <h3 className="font-semibold mb-4">必要な役割・スキル</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {plan.resourcePlan.roles.map((role: any, index: number) => (
                            <div key={index} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium">{role.role}</h4>
                                <Badge variant="secondary">{role.count}名</Badge>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {role.skills?.map((skill: string, skillIndex: number) => (
                                  <Badge key={skillIndex} variant="outline" className="text-xs">
                                    {skill}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground">リソース計画情報がありません</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risks" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  リスク分析
                </CardTitle>
              </CardHeader>
              <CardContent>
                {plan.riskAnalysis && plan.riskAnalysis.length > 0 ? (
                  <div className="space-y-4">
                    {plan.riskAnalysis.map((risk: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <h4 className="font-medium">{risk.risk}</h4>
                          <div className="flex gap-2">
                            <Badge variant={risk.probability === 'High' ? 'destructive' : risk.probability === 'Medium' ? 'secondary' : 'outline'}>
                              確率: {risk.probability}
                            </Badge>
                            <Badge variant={risk.impact === 'High' ? 'destructive' : risk.impact === 'Medium' ? 'secondary' : 'outline'}>
                              影響: {risk.impact}
                            </Badge>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm font-medium mb-1">対策</p>
                          <p className="text-sm text-muted-foreground">{risk.mitigation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">リスク分析情報がありません</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Document Generation */}
      {plan && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DocumentGenerator
            projectId={projectId!}
            documentType="project-plan"
            title="プロジェクト計画書"
            description="WBS・スケジュールの詳細計画書を生成"
            endpoint={`/api/projects/${projectId}/documents/project-plan`}
            dependencies={[plan.wbs ? "WBS策定済み" : ""]}
          />
          <DocumentGenerator
            projectId={projectId!}
            documentType="resource-plan"
            title="リソース計画書"
            description="人員配置・スキル要件の計画書を生成"
            endpoint={`/api/projects/${projectId}/documents/resource-plan`}
            dependencies={[plan.resourcePlan ? "リソース計画策定済み" : ""]}
          />
        </div>
      )}
    </div>
  );
}

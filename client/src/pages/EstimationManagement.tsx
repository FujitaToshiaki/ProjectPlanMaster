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
import { Calculator, DollarSign, PieChart, TrendingUp, ChevronRight, RefreshCw, AlertTriangle } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function EstimationManagement() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: estimation, isLoading: estimationLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/estimation`],
  });

  const { data: plan } = useQuery({
    queryKey: [`/api/projects/${projectId}/plan`],
  });

  // Comprehensive AI estimation calculation
  const calculateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/projects/${projectId}/estimation/calculate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
    },
    onSuccess: (data) => {
      toast({
        title: "AI見積計算完了",
        description: data.message || "完全な見積もり計算が完了しました",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/estimation`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/proposal`] });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/plan`] });
    },
    onError: (error: any) => {
      toast({
        title: "計算エラー",
        description: error.message || "見積計算に失敗しました",
        variant: "destructive",
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/projects/${projectId}/estimation/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({})
      });
    },
    onSuccess: () => {
      toast({
        title: "見積生成完了",
        description: "AIによる見積算出が完了しました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/estimation`] });
    },
    onError: (error: any) => {
      toast({
        title: "生成エラー",
        description: error.message || "見積の生成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  const formatCurrency = (amount: string | number) => {
    if (!amount) return "¥0";
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `¥${num.toLocaleString()}`;
  };

  const getBreakdownPercentage = (part: number, total: number) => {
    if (!total || total === 0) return 0;
    return Math.round((part / total) * 100);
  };

  if (estimationLoading) {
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
            見積作成・管理
          </h1>
          <p className="text-muted-foreground mt-1">
            {project?.name} - コスト算出・見積書生成
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}/planning`)}>
            計画に戻る
          </Button>
          {estimation && (
            <Button onClick={() => navigate(`/projects/${projectId}/requirements`)}>
              <ChevronRight className="h-4 w-4 mr-2" />
              要件定義へ進む
            </Button>
          )}
        </div>
      </div>

      {/* Estimation Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              見積算出状況
            </CardTitle>
            <Badge variant={estimation ? "default" : "secondary"}>
              {estimation ? "算出済み" : "算出待ち"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {estimation ? "見積算出済み" : "見積算出が必要です"}
              </p>
              <p className="text-sm text-muted-foreground">
                {estimation 
                  ? `最終更新: ${new Date(estimation.updatedAt).toLocaleDateString('ja-JP')}`
                  : "プロジェクト計画に基づいて見積を算出してください"
                }
              </p>
            </div>
            {!estimation && (
              <Button 
                onClick={() => calculateMutation.mutate()}
                disabled={calculateMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {calculateMutation.isPending ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    AI見積算出中...
                  </>
                ) : (
                  <>
                    <Calculator className="h-4 w-4 mr-2" />
                    AI見積算出
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cost Overview */}
      {estimation && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">総見積額</p>
                  <p className="text-3xl font-bold">{formatCurrency(estimation.totalCost)}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">人件費</p>
                  <p className="text-3xl font-bold">{formatCurrency(estimation.laborCost)}</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">その他費用</p>
                  <p className="text-3xl font-bold">{formatCurrency(estimation.materialCost)}</p>
                </div>
                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <PieChart className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Estimation Details */}
      {estimation && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">概要</TabsTrigger>
            <TabsTrigger value="breakdown">内訳</TabsTrigger>
            <TabsTrigger value="risks">リスク・前提</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>コスト構成</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>人件費</span>
                        <span>{getBreakdownPercentage(parseFloat(estimation.laborCost), parseFloat(estimation.totalCost))}%</span>
                      </div>
                      <Progress 
                        value={getBreakdownPercentage(parseFloat(estimation.laborCost), parseFloat(estimation.totalCost))} 
                        className="h-2"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>その他費用</span>
                        <span>{getBreakdownPercentage(parseFloat(estimation.materialCost), parseFloat(estimation.totalCost))}%</span>
                      </div>
                      <Progress 
                        value={getBreakdownPercentage(parseFloat(estimation.materialCost), parseFloat(estimation.totalCost))} 
                        className="h-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>見積サマリー</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">バージョン</span>
                      <span className="font-medium">v{estimation.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">作成日</span>
                      <span className="font-medium">
                        {new Date(estimation.createdAt).toLocaleDateString('ja-JP')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">承認状況</span>
                      <Badge variant={estimation.approvalStatus === 'approved' ? 'default' : 'secondary'}>
                        {estimation.approvalStatus === 'approved' ? '承認済み' : 
                         estimation.approvalStatus === 'pending' ? '承認待ち' : '下書き'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="breakdown" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>詳細内訳</CardTitle>
              </CardHeader>
              <CardContent>
                {estimation.breakdown ? (
                  <div className="space-y-4">
                    {Object.entries(estimation.breakdown).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium capitalize">
                            {key === 'development' ? '開発費' :
                             key === 'testing' ? 'テスト費' :
                             key === 'deployment' ? 'デプロイ費' :
                             key === 'projectManagement' ? 'プロジェクト管理費' :
                             key === 'licenses' ? 'ライセンス費' :
                             key === 'infrastructure' ? 'インフラ費' : key}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {getBreakdownPercentage(parseFloat(value as string), parseFloat(estimation.totalCost))}% of total
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{formatCurrency(value as string)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">詳細内訳情報がありません</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="risks" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    コストリスク
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {estimation.risks && estimation.risks.length > 0 ? (
                    <div className="space-y-3">
                      {estimation.risks.map((risk: any, index: number) => (
                        <div key={index} className="border rounded-lg p-3">
                          <div className="flex items-start justify-between mb-2">
                            <p className="font-medium text-sm">{risk.factor}</p>
                            <Badge variant={risk.probability === 'High' ? 'destructive' : risk.probability === 'Medium' ? 'secondary' : 'outline'} className="text-xs">
                              {risk.probability}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{risk.impact}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">リスク情報がありません</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>前提条件</CardTitle>
                </CardHeader>
                <CardContent>
                  {estimation.assumptions ? (
                    <div className="prose max-w-none text-sm">
                      <p className="whitespace-pre-wrap">{estimation.assumptions}</p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">前提条件情報がありません</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Document Generation */}
      {estimation && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DocumentGenerator
            projectId={projectId!}
            documentType="estimation-report"
            title="見積書"
            description="正式な見積書ドキュメントを生成"
            endpoint={`/api/projects/${projectId}/documents/estimation-report`}
            dependencies={[estimation.totalCost ? "見積算出済み" : ""]}
          />
          <DocumentGenerator
            projectId={projectId!}
            documentType="cost-breakdown"
            title="コスト分析書"
            description="詳細なコスト分析レポートを生成"
            endpoint={`/api/projects/${projectId}/documents/cost-breakdown`}
            dependencies={[estimation.breakdown ? "内訳作成済み" : ""]}
          />
        </div>
      )}
    </div>
  );
}

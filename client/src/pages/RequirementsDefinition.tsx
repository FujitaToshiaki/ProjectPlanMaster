import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DocumentGenerator from "@/components/DocumentGenerator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckSquare, Search, Filter, RefreshCw, Target, Shield, Users, Link as LinkIcon } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function RequirementsDefinition() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("functional");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: requirements, isLoading: requirementsLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/requirements`],
  });

  const { data: estimation } = useQuery({
    queryKey: [`/api/projects/${projectId}/estimation`],
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/projects/${projectId}/requirements/generate`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "要件定義生成完了",
        description: "AIによる要件定義が完了しました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/requirements`] });
    },
    onError: (error: any) => {
      toast({
        title: "生成エラー",
        description: error.message || "要件定義の生成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return <Badge variant="destructive">{priority}</Badge>;
      case 'Medium':
        return <Badge variant="secondary">{priority}</Badge>;
      case 'Low':
        return <Badge variant="outline">{priority}</Badge>;
      default:
        return <Badge variant="outline">{priority}</Badge>;
    }
  };

  const filterRequirements = (requirements: any[], type: string) => {
    if (!requirements) return [];
    return requirements.filter(req => {
      const matchesSearch = req.requirement?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           req.objective?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesPriority = priorityFilter === "all" || req.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  };

  if (requirementsLoading) {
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
            要件定義
          </h1>
          <p className="text-muted-foreground mt-1">
            {project?.name} - 機能・非機能・業務要件の定義
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}/estimation`)}>
            見積に戻る
          </Button>
          {requirements && (
            <Button onClick={() => navigate(`/projects/${projectId}/backlog`)}>
              Backlog連携
            </Button>
          )}
        </div>
      </div>

      {/* Requirements Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5" />
              要件定義状況
            </CardTitle>
            <Badge variant={requirements ? "default" : "secondary"}>
              {requirements ? "定義済み" : "定義待ち"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {requirements ? "要件定義完了" : "要件定義が必要です"}
              </p>
              <p className="text-sm text-muted-foreground">
                {requirements 
                  ? `最終更新: ${new Date(requirements.updatedAt).toLocaleDateString('ja-JP')}`
                  : "見積に基づいて要件を定義してください"
                }
              </p>
            </div>
            {!requirements && estimation && (
              <Button 
                onClick={handleGenerate}
                disabled={generateMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {generateMutation.isPending ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    AI要件生成中...
                  </>
                ) : (
                  <>
                    <CheckSquare className="h-4 w-4 mr-2" />
                    AI要件生成
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Requirements Stats */}
      {requirements && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">機能要件</p>
                  <p className="text-2xl font-bold">{requirements.functionalRequirements?.length || 0}</p>
                </div>
                <Target className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">非機能要件</p>
                  <p className="text-2xl font-bold">{requirements.nonFunctionalRequirements?.length || 0}</p>
                </div>
                <Shield className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">業務要件</p>
                  <p className="text-2xl font-bold">{requirements.businessRequirements?.length || 0}</p>
                </div>
                <Users className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">トレーサビリティ</p>
                  <p className="text-2xl font-bold">{requirements.traceabilityMatrix?.length || 0}</p>
                </div>
                <LinkIcon className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filter */}
      {requirements && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              検索・フィルター
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="要件を検索..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="優先度" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">すべての優先度</SelectItem>
                  <SelectItem value="High">高</SelectItem>
                  <SelectItem value="Medium">中</SelectItem>
                  <SelectItem value="Low">低</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Requirements Content */}
      {requirements && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="functional">機能要件</TabsTrigger>
            <TabsTrigger value="non-functional">非機能要件</TabsTrigger>
            <TabsTrigger value="business">業務要件</TabsTrigger>
            <TabsTrigger value="traceability">トレーサビリティ</TabsTrigger>
          </TabsList>

          <TabsContent value="functional" className="space-y-4">
            {filterRequirements(requirements.functionalRequirements, 'functional').map((req: any, index: number) => (
              <Card key={req.id || index}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{req.id}</Badge>
                      <Badge variant="secondary">{req.category}</Badge>
                      {getPriorityBadge(req.priority)}
                    </div>
                  </div>
                  <h3 className="font-semibold mb-2">{req.requirement}</h3>
                  {req.acceptanceCriteria && req.acceptanceCriteria.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">受入条件:</p>
                      <ul className="text-sm space-y-1">
                        {req.acceptanceCriteria.map((criteria: string, criteriaIndex: number) => (
                          <li key={criteriaIndex} className="flex items-start gap-2">
                            <CheckSquare className="h-3 w-3 mt-1 text-green-600" />
                            {criteria}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="non-functional" className="space-y-4">
            {filterRequirements(requirements.nonFunctionalRequirements, 'non-functional').map((req: any, index: number) => (
              <Card key={req.id || index}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{req.id}</Badge>
                      <Badge variant="secondary">{req.category}</Badge>
                    </div>
                  </div>
                  <h3 className="font-semibold mb-2">{req.requirement}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="font-medium">測定指標:</p>
                      <p className="text-muted-foreground">{req.metric}</p>
                    </div>
                    <div>
                      <p className="font-medium">目標値:</p>
                      <p className="text-muted-foreground">{req.target}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="business" className="space-y-4">
            {filterRequirements(requirements.businessRequirements, 'business').map((req: any, index: number) => (
              <Card key={req.id || index}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <Badge variant="outline">{req.id}</Badge>
                  </div>
                  <h3 className="font-semibold mb-2">{req.objective}</h3>
                  <p className="text-muted-foreground mb-3">{req.description}</p>
                  {req.successCriteria && req.successCriteria.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">成功基準:</p>
                      <ul className="text-sm space-y-1">
                        {req.successCriteria.map((criteria: string, criteriaIndex: number) => (
                          <li key={criteriaIndex} className="flex items-start gap-2">
                            <Target className="h-3 w-3 mt-1 text-blue-600" />
                            {criteria}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="traceability" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>要件トレーサビリティマトリクス</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">要件ID</th>
                        <th className="text-left p-2">業務目的</th>
                        <th className="text-left p-2">テストケース</th>
                        <th className="text-left p-2">状態</th>
                      </tr>
                    </thead>
                    <tbody>
                      {requirements.traceabilityMatrix?.map((trace: any, index: number) => (
                        <tr key={index} className="border-b">
                          <td className="p-2">
                            <Badge variant="outline">{trace.requirementId}</Badge>
                          </td>
                          <td className="p-2">{trace.businessObjective}</td>
                          <td className="p-2">{trace.testCase || '未設定'}</td>
                          <td className="p-2">
                            <Badge variant="secondary">関連付け済み</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Document Generation */}
      {requirements && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DocumentGenerator
            projectId={projectId!}
            documentType="requirements-spec"
            title="要件定義書"
            description="正式な要件定義仕様書を生成"
            endpoint={`/api/projects/${projectId}/documents/requirements-spec`}
            dependencies={[requirements.functionalRequirements ? "機能要件定義済み" : ""]}
          />
          <DocumentGenerator
            projectId={projectId!}
            documentType="traceability-matrix"
            title="トレーサビリティマトリクス"
            description="要件追跡可能性の詳細レポートを生成"
            endpoint={`/api/projects/${projectId}/documents/traceability-matrix`}
            dependencies={[requirements.traceabilityMatrix ? "トレーサビリティ作成済み" : ""]}
          />
        </div>
      )}
    </div>
  );
}

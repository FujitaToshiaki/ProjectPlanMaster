import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import DocumentGenerator from "@/components/DocumentGenerator";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Lightbulb, FileText, CheckCircle, Clock, AlertTriangle, ChevronRight, Save } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function ProposalManagement() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("strategy");
  const [editMode, setEditMode] = useState(false);
  const [proposalData, setProposalData] = useState({
    strategy: "",
    technicalApproach: "",
    architectureDesign: "",
    competitiveAnalysis: ""
  });

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: proposal, isLoading: proposalLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/proposal`],
  });

  const { data: templates } = useQuery({
    queryKey: [`/api/templates/recommend/${projectId}`],
    enabled: !!projectId,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', `/api/projects/${projectId}/proposal`, data);
    },
    onSuccess: () => {
      toast({
        title: "提案保存完了",
        description: "提案内容が正常に保存されました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/proposal`] });
      setEditMode(false);
    },
    onError: (error: any) => {
      toast({
        title: "保存エラー",
        description: error.message || "提案の保存に失敗しました",
        variant: "destructive",
      });
    },
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/projects/${projectId}/proposal/generate`, {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "提案生成完了",
        description: "AIによる提案策定が完了しました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/proposal`] });
      setProposalData(data);
    },
    onError: (error: any) => {
      toast({
        title: "生成エラー",
        description: error.message || "提案の生成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveMutation.mutate(proposalData);
  };

  const handleGenerate = () => {
    generateMutation.mutate();
  };

  const getApprovalStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />承認済み</Badge>;
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />承認待ち</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><AlertTriangle className="h-3 w-3 mr-1" />要修正</Badge>;
      default:
        return <Badge variant="outline"><FileText className="h-3 w-3 mr-1" />下書き</Badge>;
    }
  };

  if (proposalLoading) {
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
            提案方針策定
          </h1>
          <p className="text-muted-foreground mt-1">
            {project?.name} - 提案戦略・技術アプローチ検討
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}/rfp`)}>
            RFPに戻る
          </Button>
          {proposal && (
            <Button onClick={() => navigate(`/projects/${projectId}/planning`)}>
              <ChevronRight className="h-4 w-4 mr-2" />
              計画策定へ進む
            </Button>
          )}
        </div>
      </div>

      {/* Status and Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5" />
              提案策定状況
            </CardTitle>
            {proposal && getApprovalStatusBadge(proposal.approvalStatus)}
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {proposal ? "提案策定済み" : "提案策定が必要です"}
              </p>
              <p className="text-sm text-muted-foreground">
                {proposal 
                  ? `最終更新: ${new Date(proposal.updatedAt).toLocaleDateString('ja-JP')}`
                  : "RFP解析結果に基づいて提案を策定してください"
                }
              </p>
            </div>
            <div className="flex gap-2">
              {!proposal && (
                <Button 
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending}
                  className="bg-primary hover:bg-primary/90"
                >
                  {generateMutation.isPending ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      AI生成中...
                    </>
                  ) : (
                    <>
                      <Lightbulb className="h-4 w-4 mr-2" />
                      AI提案生成
                    </>
                  )}
                </Button>
              )}
              {proposal && (
                <Button 
                  variant="outline" 
                  onClick={() => setEditMode(!editMode)}
                >
                  {editMode ? "キャンセル" : "編集"}
                </Button>
              )}
              {editMode && (
                <Button 
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                >
                  <Save className="h-4 w-4 mr-2" />
                  保存
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommended Templates */}
      {templates && templates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>推奨テンプレート</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template: any) => (
                <div key={template.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{template.name}</h3>
                    <Badge variant="secondary">
                      適用率: {template.successRate}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    {template.category} • {template.industry} • {template.projectSize}
                  </p>
                  <div className="flex justify-end">
                    <Button variant="outline" size="sm">
                      適用
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Proposal Content */}
      {(proposal || editMode) && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="strategy">提案戦略</TabsTrigger>
            <TabsTrigger value="technical">技術アプローチ</TabsTrigger>
            <TabsTrigger value="architecture">アーキテクチャ</TabsTrigger>
            <TabsTrigger value="competitive">競合分析</TabsTrigger>
          </TabsList>

          <TabsContent value="strategy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>提案戦略</CardTitle>
              </CardHeader>
              <CardContent>
                {editMode ? (
                  <div className="space-y-2">
                    <Label htmlFor="strategy">戦略概要</Label>
                    <Textarea
                      id="strategy"
                      value={proposalData.strategy || proposal?.strategy || ""}
                      onChange={(e) => setProposalData(prev => ({ ...prev, strategy: e.target.value }))}
                      rows={10}
                      placeholder="提案戦略を入力してください..."
                    />
                  </div>
                ) : (
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{proposal?.strategy}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="technical" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>技術アプローチ</CardTitle>
              </CardHeader>
              <CardContent>
                {editMode ? (
                  <div className="space-y-2">
                    <Label htmlFor="technical">技術アプローチ</Label>
                    <Textarea
                      id="technical"
                      value={proposalData.technicalApproach || proposal?.technicalApproach || ""}
                      onChange={(e) => setProposalData(prev => ({ ...prev, technicalApproach: e.target.value }))}
                      rows={10}
                      placeholder="技術アプローチを入力してください..."
                    />
                  </div>
                ) : (
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{proposal?.technicalApproach}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="architecture" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>アーキテクチャ設計</CardTitle>
              </CardHeader>
              <CardContent>
                {editMode ? (
                  <div className="space-y-2">
                    <Label htmlFor="architecture">アーキテクチャ概要</Label>
                    <Textarea
                      id="architecture"
                      value={proposalData.architectureDesign || proposal?.architectureDesign || ""}
                      onChange={(e) => setProposalData(prev => ({ ...prev, architectureDesign: e.target.value }))}
                      rows={10}
                      placeholder="アーキテクチャ設計を入力してください..."
                    />
                  </div>
                ) : (
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{proposal?.architectureDesign}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="competitive" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>競合分析・差別化</CardTitle>
              </CardHeader>
              <CardContent>
                {editMode ? (
                  <div className="space-y-2">
                    <Label htmlFor="competitive">競合分析</Label>
                    <Textarea
                      id="competitive"
                      value={proposalData.competitiveAnalysis || proposal?.competitiveAnalysis || ""}
                      onChange={(e) => setProposalData(prev => ({ ...prev, competitiveAnalysis: e.target.value }))}
                      rows={10}
                      placeholder="競合分析・差別化ポイントを入力してください..."
                    />
                  </div>
                ) : (
                  <div className="prose max-w-none">
                    <p className="whitespace-pre-wrap">{proposal?.competitiveAnalysis}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Document Generation */}
      {proposal && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DocumentGenerator
            projectId={projectId!}
            documentType="proposal-summary"
            title="提案書サマリー"
            description="提案内容の要約資料を生成"
            endpoint={`/api/projects/${projectId}/documents/proposal-summary`}
            dependencies={[proposal.strategy]}
          />
          <DocumentGenerator
            projectId={projectId!}
            documentType="technical-proposal"
            title="技術提案書"
            description="技術アプローチの詳細資料を生成"
            endpoint={`/api/projects/${projectId}/documents/technical-proposal`}
            dependencies={[proposal.technicalApproach]}
          />
        </div>
      )}
    </div>
  );
}

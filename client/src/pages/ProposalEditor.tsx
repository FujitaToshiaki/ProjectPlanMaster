import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useParams, useLocation } from "wouter";
import { 
  Lightbulb, 
  Save, 
  Wand2, 
  Download, 
  Eye,
  ArrowLeft,
  Loader2,
  FileText,
  Settings,
  Brain
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ProposalEditor() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    strategy: "",
    technicalApproach: "",
    architectureDesign: "",
    competitiveAnalysis: ""
  });

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: proposal, isLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/proposal`],
  });

  const { data: rfp } = useQuery({
    queryKey: [`/api/projects/${projectId}/rfp`],
  });

  // Initialize form data when proposal loads
  useState(() => {
    if (proposal) {
      setFormData({
        strategy: proposal.strategy || "",
        technicalApproach: proposal.technicalApproach || "",
        architectureDesign: proposal.architectureDesign || "",
        competitiveAnalysis: proposal.competitiveAnalysis || ""
      });
    }
  }, [proposal]);

  const saveProposalMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest(`/api/projects/${projectId}/proposal`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      toast({
        title: "保存完了",
        description: "提案書を保存しました",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/proposal`] });
    },
    onError: () => {
      toast({
        title: "エラー",
        description: "提案書の保存に失敗しました",
        variant: "destructive",
      });
    },
  });

  const generateSectionMutation = useMutation({
    mutationFn: async ({ section, context }: { section: string; context?: string }) => {
      return await apiRequest(`/api/projects/${projectId}/proposal/generate-section`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, context })
      });
    },
    onSuccess: (data, variables) => {
      setFormData(prev => ({
        ...prev,
        [variables.section]: data.content
      }));
      toast({
        title: "AI生成完了",
        description: `${getSectionLabel(variables.section)}を生成しました`,
      });
    },
    onError: () => {
      toast({
        title: "エラー",
        description: "AI生成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    saveProposalMutation.mutate(formData);
  };

  const handleGenerateSection = (section: string) => {
    generateSectionMutation.mutate({ 
      section,
      context: `Project: ${project?.name}, Client: ${project?.clientName}, RFP: ${JSON.stringify(rfp?.extractedData || {})}`
    });
  };

  const getSectionLabel = (section: string) => {
    switch (section) {
      case 'strategy': return '提案戦略';
      case 'technicalApproach': return '技術アプローチ';
      case 'architectureDesign': return 'アーキテクチャ設計';
      case 'competitiveAnalysis': return '競合分析';
      default: return section;
    }
  };

  const getSectionIcon = (section: string) => {
    switch (section) {
      case 'strategy': return <Lightbulb className="h-5 w-5" />;
      case 'technicalApproach': return <Settings className="h-5 w-5" />;
      case 'architectureDesign': return <FileText className="h-5 w-5" />;
      case 'competitiveAnalysis': return <Brain className="h-5 w-5" />;
      default: return <FileText className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-64"></div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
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
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => navigate(`/projects/${projectId}/proposal`)}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            戻る
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              提案書編集
            </h1>
            <p className="text-muted-foreground mt-1">
              {project?.name} - {project?.clientName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/projects/${projectId}/proposal`)}
          >
            <Eye className="h-4 w-4 mr-2" />
            プレビュー
          </Button>
          <Button
            onClick={handleSave}
            disabled={saveProposalMutation.isPending}
          >
            {saveProposalMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            保存
          </Button>
        </div>
      </div>

      {/* Editing Sections */}
      <div className="space-y-6">
        {Object.entries(formData).map(([section, content]) => (
          <Card key={section}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {getSectionIcon(section)}
                  {getSectionLabel(section)}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleGenerateSection(section)}
                    disabled={generateSectionMutation.isPending}
                  >
                    {generateSectionMutation.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Wand2 className="h-4 w-4 mr-2" />
                    )}
                    AI生成
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingSection(editingSection === section ? null : section)}
                  >
                    {editingSection === section ? "完了" : "編集"}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {editingSection === section ? (
                <Textarea
                  value={content}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    [section]: e.target.value
                  }))}
                  className="min-h-[200px]"
                  placeholder={`${getSectionLabel(section)}の内容を入力してください...`}
                />
              ) : (
                <div className="min-h-[200px] p-4 bg-muted/50 rounded-md whitespace-pre-wrap">
                  {content || `${getSectionLabel(section)}の内容がまだ入力されていません。「編集」ボタンまたは「AI生成」ボタンを使用して内容を追加してください。`}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Generation Context */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI生成コンテキスト
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-semibold mb-2">プロジェクト情報</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>プロジェクト名: {project?.name}</li>
                <li>クライアント: {project?.clientName}</li>
                <li>予算: {project?.budget || "未設定"}</li>
                <li>期限: {project?.endDate ? new Date(project.endDate).toLocaleDateString('ja-JP') : "未設定"}</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">RFP分析結果</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>分析状況: {rfp?.analysisStatus === 'completed' ? '完了' : '未完了'}</li>
                <li>抽出データ: {rfp?.extractedData ? 'あり' : 'なし'}</li>
                <li>AI洞察: {rfp?.extractedData?.insights ? 'あり' : 'なし'}</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            エクスポート
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              PDF出力
            </Button>
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              Word出力
            </Button>
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              PowerPoint出力
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
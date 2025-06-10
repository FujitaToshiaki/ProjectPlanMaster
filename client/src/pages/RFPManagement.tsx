import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import FileUpload from "@/components/FileUpload";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { FileText, Upload, Download, Eye, Search, Clock, CheckCircle, AlertCircle, FileSearch } from "lucide-react";
import { useParams, useLocation } from "wouter";

export default function RFPManagement() {
  const { id: projectId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("upload");

  const { data: project } = useQuery({
    queryKey: [`/api/projects/${projectId}`],
  });

  const { data: rfp, isLoading: rfpLoading } = useQuery({
    queryKey: [`/api/projects/${projectId}/rfp`],
  });

  const { data: similarProjects } = useQuery({
    queryKey: [`/api/projects/${projectId}/similar`],
    enabled: !!rfp,
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      // Use direct fetch instead of apiRequest for file uploads
      const response = await fetch(`/api/projects/${projectId}/rfp`, {
        method: 'POST',
        body: formData,
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Upload failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "RFPアップロード完了",
        description: data.message || "RFPファイルが正常にアップロードされました。解析を開始します。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/rfp`] });
      setActiveTab("analysis");
    },
    onError: (error: any) => {
      toast({
        title: "アップロードエラー",
        description: error.message || "RFPのアップロードに失敗しました",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (file: File) => {
    uploadMutation.mutate(file);
  };

  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${projectId}/rfp/analyze`, {
        method: 'POST',
        credentials: 'include'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "解析開始",
        description: "RFPの解析を開始しました。",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/rfp`] });
    },
    onError: (error: any) => {
      toast({
        title: "解析エラー",
        description: error.message || "解析の開始に失敗しました",
        variant: "destructive",
      });
    },
  });

  const getAnalysisStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />解析完了</Badge>;
      case 'processing':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />解析中</Badge>;
      case 'failed':
        return <Badge variant="destructive"><AlertCircle className="h-3 w-3 mr-1" />解析失敗</Badge>;
      default:
        return <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />解析待ち</Badge>;
    }
  };

  if (rfpLoading) {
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
            RFP管理
          </h1>
          <p className="text-muted-foreground mt-1">
            {project?.name} - RFPアップロード・解析
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/projects/${projectId}`)}>
            プロジェクトに戻る
          </Button>
          {rfp && (
            <Button onClick={() => navigate(`/projects/${projectId}/proposal`)}>
              提案検討へ進む
            </Button>
          )}
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">アップロード</TabsTrigger>
          <TabsTrigger value="analysis" disabled={!rfp}>解析結果</TabsTrigger>
          <TabsTrigger value="similar" disabled={!rfp}>類似案件</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                RFPファイル アップロード
              </CardTitle>
            </CardHeader>
            <CardContent>
              {rfp ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-blue-600" />
                      <div>
                        <p className="font-medium">{rfp.originalName}</p>
                        <p className="text-sm text-muted-foreground">
                          {(rfp.fileSize / 1024 / 1024).toFixed(2)} MB • {new Date(rfp.uploadedAt).toLocaleDateString('ja-JP')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getAnalysisStatusBadge(rfp.analysisStatus)}
                      {(rfp.analysisStatus === 'failed' || rfp.analysisStatus === 'pending') && (
                        <Button 
                          variant="default" 
                          size="sm" 
                          onClick={() => analyzeMutation.mutate()}
                          disabled={analyzeMutation.isPending}
                        >
                          {analyzeMutation.isPending ? (
                            <>
                              <Clock className="h-4 w-4 mr-2 animate-spin" />
                              解析中
                            </>
                          ) : (
                            <>
                              <Search className="h-4 w-4 mr-2" />
                              再解析
                            </>
                          )}
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        ダウンロード
                      </Button>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    新しいRFPファイルをアップロードすると、既存のファイルが置き換えられます。
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    まだRFPファイルがアップロードされていません
                  </p>
                </div>
              )}
              
              <FileUpload
                onFileSelect={handleFileUpload}
                accept=".pdf,.doc,.docx,.xls,.xlsx"
                maxSize={100 * 1024 * 1024} // 100MB
                isLoading={uploadMutation.isPending}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                RFP解析結果
              </CardTitle>
            </CardHeader>
            <CardContent>
              {rfp?.extractedData ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">基本情報</h3>
                      <div className="space-y-3">
                        <div>
                          <span className="font-medium text-gray-600">顧客:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.client || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">業界:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.industry || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">システム種別:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.systemType || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">規模:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.scale || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">複雑度:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.complexity ? `${rfp.extractedData.complexity}/5` : '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">予算:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.budget || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">期間:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.duration || '未特定'}</p>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">提出期限:</span>
                          <p className="text-sm mt-1">{rfp.extractedData.deadline || '未特定'}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">技術・要件</h3>
                      <div className="space-y-3">
                        <div>
                          <span className="font-medium text-gray-600">技術要件:</span>
                          <div className="mt-2 flex flex-wrap gap-1">
                            {rfp.extractedData.technologies?.map((tech: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {tech}
                              </Badge>
                            )) || <p className="text-muted-foreground text-sm">技術要件が特定されていません</p>}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">成果物:</span>
                          <div className="mt-1 space-y-1">
                            {rfp.extractedData.deliverables?.map((item: string, index: number) => (
                              <p key={index} className="text-sm flex items-start gap-2">
                                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                                {item}
                              </p>
                            )) || <p className="text-muted-foreground text-sm">成果物情報なし</p>}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-gray-600">評価基準:</span>
                          <div className="mt-1 space-y-1">
                            {rfp.extractedData.evaluation?.map((item: string, index: number) => (
                              <p key={index} className="text-sm flex items-start gap-2">
                                <span className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>
                                {item}
                              </p>
                            )) || <p className="text-muted-foreground text-sm">評価基準情報なし</p>}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg border-b pb-2">戦略的洞察</h3>
                      {rfp.extractedData.insights ? (
                        <div className="space-y-3">
                          <div>
                            <span className="font-medium text-gray-600">推定工数:</span>
                            <p className="text-sm mt-1">{rfp.extractedData.insights.estimatedEffort || '未算定'}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">推奨アプローチ:</span>
                            <p className="text-sm mt-1">{rfp.extractedData.insights.recommendedApproach || '未定義'}</p>
                          </div>
                          <div>
                            <span className="font-medium text-gray-600">競合優位性:</span>
                            <div className="mt-1 space-y-1">
                              {rfp.extractedData.insights.competitiveAdvantage?.map((item: string, index: number) => (
                                <p key={index} className="text-sm flex items-start gap-2">
                                  <span className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0"></span>
                                  {item}
                                </p>
                              )) || <p className="text-muted-foreground text-sm">優位性分析なし</p>}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-sm">戦略的洞察を生成中...</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    {rfp.extractedData.requirements && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg border-b pb-2">機能要件</h3>
                        <ul className="space-y-2">
                          {rfp.extractedData.requirements.map((req: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                              {req}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rfp.extractedData.nonFunctionalRequirements && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg border-b pb-2">非機能要件</h3>
                        <ul className="space-y-2">
                          {rfp.extractedData.nonFunctionalRequirements.map((req: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <span className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>
                              {req}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rfp.extractedData.risks && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg border-b pb-2">リスク要因</h3>
                        <ul className="space-y-2">
                          {rfp.extractedData.risks.map((risk: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                              {risk}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {rfp.extractedData.constraints && (
                      <div className="space-y-3">
                        <h3 className="font-semibold text-lg border-b pb-2">制約事項</h3>
                        <ul className="space-y-2">
                          {rfp.extractedData.constraints.map((constraint: string, index: number) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <span className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></span>
                              {constraint}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {rfp.extractedData.summary && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-semibold text-lg mb-2">プロジェクト概要</h3>
                      <p className="text-sm text-gray-700">{rfp.extractedData.summary}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">
                    {rfp?.analysisStatus === 'processing' ? 'RFPを解析中です...' : '解析結果がありません'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="similar" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                類似案件・推奨テンプレート
              </CardTitle>
            </CardHeader>
            <CardContent>
              {similarProjects && similarProjects.length > 0 ? (
                <div className="space-y-4">
                  {similarProjects.map((similar: any) => (
                    <div key={similar.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold">{similar.name}</h3>
                        <Badge variant="secondary">
                          類似度: {similar.similarity}%
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {similar.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <span><span className="font-medium">顧客:</span> {similar.client}</span>
                        <span><span className="font-medium">期間:</span> {similar.duration}</span>
                        <span><span className="font-medium">成功率:</span> {similar.successRate}%</span>
                      </div>
                      <div className="flex justify-end mt-3">
                        <Button variant="outline" size="sm">
                          詳細を見る
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    類似案件を検索中です...
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

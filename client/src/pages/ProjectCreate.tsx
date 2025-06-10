import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { insertProjectSchema } from "@shared/schema";
import { ArrowLeft, Building2, Calendar, DollarSign, Target, Users } from "lucide-react";
import { useLocation } from "wouter";
import { z } from "zod";

const projectFormSchema = insertProjectSchema.extend({
  name: z.string().min(1, "プロジェクト名は必須です"),
  clientName: z.string().min(1, "顧客名は必須です"),
  description: z.string().min(10, "説明は10文字以上で入力してください"),
  budget: z.string().optional(),
});

type ProjectFormData = z.infer<typeof projectFormSchema>;

export default function ProjectCreate() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedTechnologies, setSelectedTechnologies] = useState<string[]>([]);

  const form = useForm<ProjectFormData>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      name: "",
      clientName: "",
      description: "",
      currentStage: "rfp",
      status: "active",
      priority: "medium",
      estimatedBudget: "",
      estimatedDuration: "",
      technologies: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProjectFormData) => {
      return apiRequest('POST', '/api/projects', {
        ...data,
        technologies: selectedTechnologies,
      });
    },
    onSuccess: (project) => {
      toast({
        title: "プロジェクト作成完了",
        description: "新しいプロジェクトが正常に作成されました。",
      });
      navigate(`/projects/${project.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "作成エラー",
        description: error.message || "プロジェクトの作成に失敗しました",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProjectFormData) => {
    createMutation.mutate(data);
  };

  const commonTechnologies = [
    "React", "Vue.js", "Angular", "Node.js", "Python", "Java", "C#", "PHP",
    "JavaScript", "TypeScript", "HTML5", "CSS3", "Sass", "MySQL", "PostgreSQL",
    "MongoDB", "Redis", "AWS", "Azure", "Docker", "Kubernetes", "Git"
  ];

  const addTechnology = (tech: string) => {
    if (!selectedTechnologies.includes(tech)) {
      setSelectedTechnologies([...selectedTechnologies, tech]);
    }
  };

  const removeTechnology = (tech: string) => {
    setSelectedTechnologies(selectedTechnologies.filter(t => t !== tech));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate('/projects')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          プロジェクト一覧に戻る
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            新規プロジェクト作成
          </h1>
          <p className="text-muted-foreground mt-1">
            プロジェクトの基本情報を入力してください
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  基本情報
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>プロジェクト名 *</FormLabel>
                      <FormControl>
                        <Input placeholder="例: ECサイトリニューアル" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="clientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>顧客名 *</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 株式会社サンプル" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>プロジェクト概要 *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="プロジェクトの目的、概要、期待される成果物について説明してください..."
                          rows={4}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Project Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  プロジェクト設定
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>優先度</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="優先度を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">低</SelectItem>
                          <SelectItem value="medium">中</SelectItem>
                          <SelectItem value="high">高</SelectItem>
                          <SelectItem value="urgent">緊急</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="currentStage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>開始段階</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="開始段階を選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="rfp">RFP受領</SelectItem>
                          <SelectItem value="proposal">提案検討</SelectItem>
                          <SelectItem value="planning">計画策定</SelectItem>
                          <SelectItem value="estimation">見積作成</SelectItem>
                          <SelectItem value="requirements">要件定義</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ステータス</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="ステータスを選択" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">進行中</SelectItem>
                          <SelectItem value="pending">保留中</SelectItem>
                          <SelectItem value="completed">完了</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </div>

          {/* Budget and Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                予算・スケジュール
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="estimatedBudget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>推定予算</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 500万円" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estimatedDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>推定期間</FormLabel>
                      <FormControl>
                        <Input placeholder="例: 6ヶ月" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Technologies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                使用技術
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-3">
                  予想される使用技術を選択してください（後で変更可能）
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {commonTechnologies.map((tech) => (
                    <Button
                      key={tech}
                      type="button"
                      variant={selectedTechnologies.includes(tech) ? "default" : "outline"}
                      size="sm"
                      onClick={() => selectedTechnologies.includes(tech) ? removeTechnology(tech) : addTechnology(tech)}
                    >
                      {tech}
                    </Button>
                  ))}
                </div>
              </div>

              {selectedTechnologies.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">選択された技術:</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedTechnologies.map((tech) => (
                      <Badge key={tech} variant="secondary" className="cursor-pointer" onClick={() => removeTechnology(tech)}>
                        {tech} ×
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => navigate('/projects')}>
              キャンセル
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? '作成中...' : 'プロジェクトを作成'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
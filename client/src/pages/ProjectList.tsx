import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProjectTable from "@/components/ProjectTable";
import { Plus, Search, Filter } from "lucide-react";
import { useLocation } from "wouter";

export default function ProjectList() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState("all");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects"],
  });

  const filteredProjects = projects?.filter((project: any) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    const matchesStage = stageFilter === "all" || project.currentStage === stageFilter;
    
    return matchesSearch && matchesStatus && matchesStage;
  }) || [];

  const projectStats = {
    total: projects?.length || 0,
    active: projects?.filter((p: any) => p.status === "active").length || 0,
    pending: projects?.filter((p: any) => p.status === "pending").length || 0,
    completed: projects?.filter((p: any) => p.status === "completed").length || 0,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            プロジェクト一覧
          </h1>
          <p className="text-muted-foreground mt-1">
            全プロジェクトの管理と進捗確認
          </p>
        </div>
        <Button onClick={() => navigate('/projects/new')} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          新規プロジェクト
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">総プロジェクト</p>
                <p className="text-2xl font-bold">{projectStats.total}</p>
              </div>
              <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <div className="h-4 w-4 bg-blue-600 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">進行中</p>
                <p className="text-2xl font-bold">{projectStats.active}</p>
              </div>
              <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
                <div className="h-4 w-4 bg-green-600 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">保留中</p>
                <p className="text-2xl font-bold">{projectStats.pending}</p>
              </div>
              <div className="h-8 w-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <div className="h-4 w-4 bg-yellow-600 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">完了</p>
                <p className="text-2xl font-bold">{projectStats.completed}</p>
              </div>
              <div className="h-8 w-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="h-4 w-4 bg-gray-600 rounded"></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            フィルター・検索
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="プロジェクト名または顧客名で検索..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="ステータス" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべてのステータス</SelectItem>
                <SelectItem value="active">進行中</SelectItem>
                <SelectItem value="pending">保留中</SelectItem>
                <SelectItem value="completed">完了</SelectItem>
                <SelectItem value="cancelled">中止</SelectItem>
              </SelectContent>
            </Select>

            <Select value={stageFilter} onValueChange={setStageFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="段階" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">すべての段階</SelectItem>
                <SelectItem value="rfp">RFP受領</SelectItem>
                <SelectItem value="proposal">提案検討</SelectItem>
                <SelectItem value="planning">計画策定</SelectItem>
                <SelectItem value="estimation">見積作成</SelectItem>
                <SelectItem value="requirements">要件定義</SelectItem>
                <SelectItem value="development">開発</SelectItem>
                <SelectItem value="completed">完了</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Projects Table */}
      <Card>
        <CardHeader>
          <CardTitle>プロジェクト一覧</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectTable 
            projects={filteredProjects} 
            isLoading={isLoading}
            showActions={true}
          />
        </CardContent>
      </Card>
    </div>
  );
}

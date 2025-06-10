import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Eye, MoreHorizontal, ChartGantt, ShoppingCart, Building } from "lucide-react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface Project {
  id: string;
  name: string;
  clientName: string;
  currentStage: string;
  status: string;
  priority: string;
  endDate: string;
  progress?: number;
}

interface ProjectTableProps {
  projects: Project[];
  isLoading?: boolean;
  showActions?: boolean;
}

const getStageInfo = (stage: string) => {
  switch (stage) {
    case 'rfp':
      return { label: 'RFP受領', className: 'stage-rfp' };
    case 'proposal':
      return { label: '提案検討', className: 'stage-proposal' };
    case 'planning':
      return { label: '計画策定', className: 'stage-planning' };
    case 'estimation':
      return { label: '見積作成', className: 'stage-estimation' };
    case 'requirements':
      return { label: '要件定義', className: 'stage-requirements' };
    case 'development':
      return { label: '開発中', className: 'stage-development' };
    case 'completed':
      return { label: '完了', className: 'stage-completed' };
    default:
      return { label: stage, className: 'stage-rfp' };
  }
};

const getStatusInfo = (status: string, priority: string) => {
  if (priority === 'urgent') {
    return { label: '緊急', className: 'status-urgent' };
  }
  if (priority === 'high') {
    return { label: '注意', className: 'status-warning' };
  }
  return { label: '順調', className: 'status-normal' };
};

const getProjectIcon = (name: string) => {
  if (name.includes('ERP') || name.includes('製造')) {
    return <ChartGantt className="h-5 w-5 text-blue-600" />;
  }
  if (name.includes('EC') || name.includes('小売')) {
    return <ShoppingCart className="h-5 w-5 text-green-600" />;
  }
  if (name.includes('金融') || name.includes('銀行')) {
    return <Building className="h-5 w-5 text-purple-600" />;
  }
  return <ChartGantt className="h-5 w-5 text-blue-600" />;
};

export default function ProjectTable({ projects, isLoading, showActions = false }: ProjectTableProps) {
  const [, navigate] = useLocation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4 p-4 border rounded-lg animate-pulse">
            <div className="h-10 w-10 bg-gray-200 rounded-lg"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
            <div className="h-4 bg-gray-200 rounded w-20"></div>
            <div className="h-4 bg-gray-200 rounded w-16"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!projects || projects.length === 0) {
    return (
      <div className="text-center py-8">
        <ChartGantt className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">プロジェクトが見つかりません</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>プロジェクト名</TableHead>
            <TableHead>顧客</TableHead>
            <TableHead>段階</TableHead>
            <TableHead>進捗</TableHead>
            <TableHead>期限</TableHead>
            <TableHead>ステータス</TableHead>
            {showActions && <TableHead className="w-[100px]">アクション</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((project) => {
            const stageInfo = getStageInfo(project.currentStage);
            const statusInfo = getStatusInfo(project.status, project.priority);
            const progress = project.progress || Math.floor(Math.random() * 100);
            
            return (
              <TableRow 
                key={project.id} 
                className="hover:bg-muted/50 cursor-pointer" 
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      {getProjectIcon(project.name)}
                    </div>
                    <div>
                      <div className="font-medium">{project.name}</div>
                      <div className="text-sm text-muted-foreground">{project.id}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{project.clientName}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={cn("text-xs", stageInfo.className)}>
                    {stageInfo.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={progress} className="flex-1 h-2" />
                    <span className="text-sm text-muted-foreground w-10">{progress}%</span>
                  </div>
                </TableCell>
                <TableCell>
                  {project.endDate ? new Date(project.endDate).toLocaleDateString('ja-JP') : '未設定'}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={cn("text-xs", statusInfo.className)}>
                    <span className="w-2 h-2 rounded-full bg-current mr-1"></span>
                    {statusInfo.label}
                  </Badge>
                </TableCell>
                {showActions && (
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate(`/projects/${project.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

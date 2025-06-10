import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { FileText, Download, Eye, RefreshCw } from "lucide-react";

interface DocumentGeneratorProps {
  projectId: string;
  documentType: string;
  title: string;
  description: string;
  endpoint: string;
  dependencies?: string[];
}

export default function DocumentGenerator({
  projectId,
  documentType,
  title,
  description,
  endpoint,
  dependencies = []
}: DocumentGeneratorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState(0);

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', endpoint, {});
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "ドキュメント生成完了",
        description: `${title}が正常に生成されました。`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}`] });
      setProgress(100);
    },
    onError: (error: any) => {
      toast({
        title: "生成エラー",
        description: error.message || `${title}の生成に失敗しました`,
        variant: "destructive",
      });
      setProgress(0);
    },
  });

  const handleGenerate = () => {
    setProgress(0);
    generateMutation.mutate();
    
    // Simulate progress for better UX
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 500);
  };

  const canGenerate = dependencies.length === 0 || dependencies.every(dep => dep);

  return (
    <Card className="card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {title}
          </CardTitle>
          <Badge 
            variant={generateMutation.isPending ? "secondary" : canGenerate ? "default" : "outline"}
          >
            {generateMutation.isPending ? "生成中" : canGenerate ? "生成可能" : "待機中"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{description}</p>
        
        {generateMutation.isPending && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>生成進捗</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}
        
        {dependencies.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">前提条件:</p>
            <ul className="text-sm space-y-1">
              {dependencies.map((dep, index) => (
                <li key={index} className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${dep ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  {dep || '未完了'}
                </li>
              ))}
            </ul>
          </div>
        )}
        
        <div className="flex items-center gap-2 pt-2">
          <Button
            onClick={handleGenerate}
            disabled={!canGenerate || generateMutation.isPending}
            className="flex-1"
          >
            {generateMutation.isPending ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                生成
              </>
            )}
          </Button>
          
          <Button variant="outline" size="sm" disabled>
            <Eye className="h-4 w-4" />
          </Button>
          
          <Button variant="outline" size="sm" disabled>
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartGantt, Users, FileText, Lightbulb, Calculator, CheckSquare, MessageSquare, Link } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <ChartGantt className="h-12 w-12 text-primary mr-4" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              プロジェクト計画作成アプリケーション
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            RFPから要件定義まで一貫したプロジェクト管理を支援する、AI活用・テンプレート推奨機能付きの包括的なプロジェクト計画作成システム
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="card-hover">
            <CardHeader className="text-center">
              <FileText className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <CardTitle className="text-lg">RFP管理</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                RFPファイルのアップロード・解析機能で効率的な案件管理を実現
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader className="text-center">
              <Lightbulb className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <CardTitle className="text-lg">提案策定</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                過去のテンプレートを活用した提案方針策定支援
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader className="text-center">
              <Calculator className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <CardTitle className="text-lg">見積作成</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                プロジェクト計画連動による自動見積算出・管理機能
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader className="text-center">
              <CheckSquare className="h-12 w-12 text-green-600 mx-auto mb-4" />
              <CardTitle className="text-lg">要件定義</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                AI による要件定義資料の自動生成と管理
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Key Benefits */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            主要機能
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <MessageSquare className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">段階別チャット機能</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    各段階での協議・決定事項を記録・管理
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Link className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Backlog MCP Server連携</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    工程管理と成果物のバージョン管理を自動化
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Users className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">承認ワークフロー</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    段階別の承認プロセスを自動化
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <ChartGantt className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">テンプレート推奨</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    過去実績から最適なテンプレートを自動推奨
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <FileText className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">AI文書生成</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    OpenAI APIを活用した高品質な文書自動生成
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckSquare className="h-6 w-6 text-primary mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">進捗可視化</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    リアルタイムでの進捗管理と可視化
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Business Flow */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-8 mb-16 text-white">
          <h2 className="text-2xl font-bold text-center mb-8">業務フロー</h2>
          <div className="flex flex-wrap justify-center items-center space-x-4 space-y-2">
            <div className="bg-white/20 px-4 py-2 rounded-lg">RFP受領</div>
            <div className="text-2xl">→</div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">提案内容検討</div>
            <div className="text-2xl">→</div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">プロジェクト計画</div>
            <div className="text-2xl">→</div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">見積作成</div>
            <div className="text-2xl">→</div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">要件定義</div>
            <div className="text-2xl">→</div>
            <div className="bg-white/20 px-4 py-2 rounded-lg">承認・納品</div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Button
            onClick={handleLogin}
            size="lg"
            className="text-lg px-8 py-3 bg-primary hover:bg-primary/90 text-white"
          >
            Replitでログイン
          </Button>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            社内認証システムと連携したセキュアなログイン
          </p>
        </div>
      </div>
    </div>
  );
}

# プロジェクト計画作成アプリケーション - 設計書

## 1. システム設計概要

### 1.1 システム構成図
```
[フロントエンド (React)]
        ↓ HTTPS
[API Gateway]
        ↓
[バックエンド (Node.js)]
        ↓
[PostgreSQL] [Redis] [S3] [Elasticsearch]
        ↓
[Docker: Backlog MCP Server] → [Backlog API]
        ↓
[社内認証システム] [OpenAI API]
```

### 1.2 技術スタック
- **フロントエンド**: React 18, TypeScript, Tailwind CSS
- **バックエンド**: Node.js, Express, TypeScript
- **データベース**: PostgreSQL 14, Redis
- **認証**: JWT + 社内LDAP/AD連携
- **ファイルストレージ**: AWS S3
- **検索エンジン**: Elasticsearch
- **リアルタイム通信**: Socket.io
- **Backlog連携**: Nulab公式Backlog MCP Server（Docker）

## 2. 画面遷移設計

### 2.1 全体業務フロー画面遷移図
```
[ログイン] → [ダッシュボード] → [プロジェクト一覧]
                ↓
[プロジェクト詳細] → [RFP管理] → [RFPアップロード・解析]
                ↓
[提案内容検討] → [テンプレート選択] → [提案方針策定]
                ↓
[プロジェクト計画] → [WBS作成] → [リソース計画] → [リスク分析]
                ↓
[見積作成] → [見積算出] → [見積書生成] → [見積承認]
                ↓
[要件定義] → [要件抽出] → [要件定義書作成] → [要件承認]
                ↓
[Backlog連携] → [成果物管理] → [進捗管理]
```

### 2.2 段階別画面遷移詳細

#### A. 認証・基本フロー
1. **ログイン画面** → **ダッシュボード**
   - 条件: 社内認証成功
   - アクション: プロジェクト概要表示

#### B. RFP・提案検討フロー
2. **ダッシュボード** → **RFP管理**
   - 条件: 新規案件開始
   - アクション: RFPアップロード

3. **RFP管理** → **提案内容検討**
   - 条件: RFP解析完了
   - アクション: 類似案件・テンプレート推奨表示

4. **提案内容検討** → **プロジェクト計画**
   - 条件: 提案方針承認完了
   - アクション: 計画策定画面表示

#### C. 計画・見積フロー
5. **プロジェクト計画** → **見積作成**
   - 条件: 計画策定完了
   - アクション: 自動見積算出開始

6. **見積作成** → **要件定義**
   - 条件: 見積承認完了
   - アクション: 要件定義段階開始

#### D. 要件定義・管理フロー
7. **要件定義** → **Backlog連携**
   - 条件: 要件定義承認完了
   - アクション: 開発工程管理開始

## 3. 画面設計書

### 3.1 ログイン画面 (SCR-001)

#### レイアウト
```
┌─────────────────────────────────────┐
│                                     │
│        プロジェクト計画作成          │
│           アプリケーション           │
│                                     │
│  ┌─────────────────────────────┐    │
│  │   ユーザーID                 │    │
│  │   [              ]           │    │
│  └─────────────────────────────┘    │
│                                     │
│  ┌─────────────────────────────┐    │
│  │   パスワード                 │    │
│  │   [              ]           │    │
│  └─────────────────────────────┘    │
│                                     │
│      [ログイン]  [パスワード忘れ]     │
│                                     │
│        社内認証システム連携          │
│                                     │
└─────────────────────────────────────┘
```

#### 機能詳細
- **認証方式**: 社内LDAP/AD連携
- **必須項目**: ユーザーID、パスワード
- **エラーハンドリング**: 認証失敗時のメッセージ表示

### 3.2 ダッシュボード画面 (SCR-002)

#### レイアウト
```
┌─────────────────────────────────────┐
│ [ロゴ] ダッシュボード    [ユーザー▼] │
├─────────────────────────────────────┤
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │RFP受領  │ │計画中   │ │見積中   │ │
│ │   3     │ │   5     │ │   2     │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│ ┌─────────┐ ┌─────────┐ ┌─────────┐ │
│ │要件定義中│ │開発中   │ │完了     │ │
│ │   4     │ │   8     │ │   12    │ │
│ └─────────┘ └─────────┘ └─────────┘ │
│                                     │
│ 現在の担当プロジェクト               │
│ ┌─────────────────────────────────┐ │
│ │ 🔴 プロジェクトA [見積承認待ち]    │ │
│ │ 🟡 プロジェクトB [計画策定中]      │ │
│ │ 🟢 プロジェクトC [要件定義中]      │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 承認待ち一覧                        │
│ ┌─────────────────────────────────┐ │
│ │ ⏰ 提案方針承認: プロジェクトD      │ │
│ │ ⏰ 見積承認: プロジェクトE         │ │
│ │ ⏰ 要件定義承認: プロジェクトF      │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ [+新規プロジェクト] [テンプレート] │ │
│ │ [ナレッジ検索] [実績分析]         │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 機能詳細
- **段階別進捗**: RFP受領から完了までの各段階別件数表示
- **担当プロジェクト**: 現在進行中のプロジェクト一覧
- **承認待ち**: 各段階での承認待ち項目表示
- **クイックアクション**: 新規作成、テンプレート管理、ナレッジ検索

### 3.3 提案ドキュメント管理画面（データハブ）(SCR-003)

#### レイアウト
```
┌─────────────────────────────────────┐
│ 提案ドキュメント管理データハブ        │
├─────────────────────────────────────┤
│ [RFP][提案検討][計画][見積][要件定義] │
├─────────────────────────────────────┤
│ RFP解析結果                         │
│ ┌─────────────────────────────────┐ │
│ │ 顧客: 株式会社A | 期限: 07/15    │ │
│ │ システム: ERP刷新 | 規模: 大規模  │ │
│ │ 予算: 5-8億円 | 期間: 18ヶ月     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 自動生成ドキュメント一覧             │
│ ┌─────────────────────────────────┐ │
│ │📋 プロジェクトプロフィール.xlsx    │ │
│ │   ✅ 自動生成済み (06/10 14:30)   │ │
│ │   [表示] [編集] [Backlog連携]     │ │
│ │                                 │ │
│ │📊 システム概要図.pptx             │ │
│ │   ✅ テンプレート適用済み         │ │
│ │   [表示] [編集] [更新]           │ │
│ │                                 │ │
│ │📝 システム機能一覧.pptx           │ │
│ │   🔄 生成中... (進捗: 75%)       │ │
│ │   [ログ確認] [中止]             │ │
│ │                                 │ │
│ │🌐 ネットワーク構成図.pptx         │ │
│ │   ⏳ 生成待ち                   │ │
│ │   [今すぐ生成] [テンプレート選択] │ │
│ │                                 │ │
│ │📦 新入物・既存物一覧.xlsx         │ │
│ │   ✅ 資産DB連携済み              │ │
│ │   [表示] [同期] [更新]           │ │
│ │                                 │ │
│ │📅 マスタスケジュール.pptx         │ │
│ │   ✅ WBS連動生成済み             │ │
│ │   [表示] [調整] [承認申請]       │ │
│ │                                 │ │
│ │⭐ ★詳細スケジュール.pptx         │ │
│ │   🔴 重要マイルストーン管理       │ │
│ │   [表示] [編集] [アラート設定]    │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ドキュメント整合性チェック           │
│ ┌─────────────────────────────────┐ │
│ │ ✅ プロフィール ↔ 概要図: 整合   │ │
│ │ ⚠️ 機能一覧 ↔ ネットワーク: 要確認│ │
│ │ ✅ スケジュール ↔ WBS: 整合      │ │
│ │ 🔍 最終チェック: 06/10 15:00     │ │
│ │ [全体整合性チェック実行]          │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 一括操作                            │
│ ┌─────────────────────────────────┐ │
│ │ [全ドキュメント生成] [ZIP出力]    │ │
│ │ [提案書統合] [Backlog一括登録]    │ │
│ │ [承認申請] [顧客共有準備]         │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 機能詳細
- **自動ドキュメント生成**: テンプレート活用した各種資料の自動作成
- **進捗管理**: 各ドキュメントの生成・編集状況をリアルタイム表示
- **整合性チェック**: ドキュメント間の内容整合性を自動検証
- **一括操作**: 複数ドキュメントの統合・出力・共有機能
- **Backlog連携**: 各ドキュメントの自動課題・Wiki登録

### 3.4 提案方針策定画面 (SCR-004)

#### レイアウト
```
┌─────────────────────────────────────┐
│ 提案方針策定                        │
├─────────────────────────────────────┤
│ 推奨テンプレート                    │
│ ┌─────────────────────────────────┐ │
│ │ 🏆 SAP S/4HANA導入テンプレート    │ │
│ │ 類似度: 92% | 成功実績: 3件       │ │
│ │ 適用業界: 製造業 | 規模: 大企業    │ │
│ │ [詳細] [適用] [カスタマイズ]      │ │
│ │                                 │ │
│ │ 📋 含まれるドキュメント:          │ │
│ │ • プロジェクトプロフィール        │ │
│ │ • SAP標準システム概要図          │ │
│ │ • 標準機能一覧 (600機能)         │ │
│ │ • 標準ネットワーク構成           │ │
│ │ • SAP標準スケジュール            │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 技術方針設定                        │
│ ┌─────────────────────────────────┐ │
│ │ システム基盤:                    │ │
│ │ ☑ SAP S/4HANA Cloud 2025.Q2     │ │
│ │ ☑ Fiori 3.0 UI Framework        │ │
│ │ ☑ Azure Cloud (East Japan)      │ │
│ │                                 │ │
│ │ インテグレーション:              │ │
│ │ ☑ SAP BTP (Integration Suite)   │ │
│ │ ☑ AS400レガシー連携アダプタ      │ │
│ │ ☑ REST API Gateway              │ │
│ │                                 │ │
│ │ セキュリティ:                   │ │
│ │ ☑ SAP Identity Service          │ │
│ │ ☑ Azure AD B2B連携              │ │
│ │ ☑ Zero Trust Architecture       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 差別化・競合対策                    │
│ ┌─────────────────────────────────┐ │
│ │ 🎯 当社の強み:                   │ │
│ │ • AS400移行専門チーム (15年実績)  │ │
│ │ • SAP Gold Partner認定           │ │
│ │ • 24時間運用サポート体制         │ │
│ │ • 独自製造業アドオン200本         │ │
│ │                                 │ │
│ │ 🚀 提案価値:                     │ │
│ │ • 移行期間30%短縮 (18→12.6ヶ月)  │ │
│ │ • 運用コスト40%削減              │ │
│ │ • 99.9%稼働率保証               │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 自動ドキュメント更新                │
│ ┌─────────────────────────────────┐ │
│ │ 📋 プロフィール: 技術方針反映完了  │ │
│ │ 📊 概要図: SAP構成図自動更新      │ │
│ │ 📝 機能一覧: SAP標準機能適用中... │ │
│ │ 🌐 NW構成: Azure構成反映完了      │ │
│ │ [全ドキュメント一括更新]          │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [提案方針確定] [ドキュメント生成]    │
└─────────────────────────────────────┘
```

#### 機能詳細
- **テンプレート適用**: 最適なテンプレートの詳細確認・適用
- **技術方針設定**: 具体的な技術選定・アーキテクチャ決定
- **差別化戦略**: 競合優位性の明確化
- **ドキュメント自動更新**: 方針決定内容の各種資料への自動反映

### 3.5 プロジェクト計画画面 (SCR-005)

#### レイアウト
```
┌─────────────────────────────────────┐
│ プロジェクト計画策定                │
├─────────────────────────────────────┤
│ [WBS] [スケジュール] [リソース] [リスク] │
├─────────────────────────────────────┤
│ WBS自動生成 (テンプレート基準)        │
│ ┌─────────────────────────────────┐ │
│ │ 📋 基準テンプレート: SAP導入標準   │ │
│ │ 🎯 カスタマイズ度: 20% (標準的)   │ │
│ │                                 │ │
│ │ 1. 要件定義フェーズ (50人日)      │ │
│ │   1.1 業務要件定義 (20人日)      │ │
│ │   1.2 システム要件定義 (25人日)   │ │
│ │   1.3 要件確定・承認 (5人日)     │ │
│ │ 2. 基本設計フェーズ (90人日)      │ │
│ │   2.1 システム基本設計 (40人日)   │ │
│ │   2.2 画面・帳票設計 (30人日)    │ │
│ │   2.3 DB・IF設計 (20人日)        │ │
│ │ 3. 詳細設計・開発 (300人日)       │ │
│ │   3.1 詳細設計 (80人日)         │ │
│ │   3.2 プログラム開発 (200人日)   │ │
│ │   3.3 単体テスト (20人日)       │ │
│ │ 4. テスト・移行 (120人日)        │ │
│ │   4.1 結合テスト (40人日)       │ │
│ │   4.2 総合テスト (30人日)       │ │
│ │   4.3 データ移行 (30人日)       │ │
│ │   4.4 本番移行 (20人日)         │ │
│ │                                 │ │
│ │ 合計: 560人日 (14.0ヶ月想定)     │ │
│ │ [過去実績との比較] [調整]        │ │
│ └─────────────────────────────────┘ │
│                                     │
│ マスタスケジュール連動              │
│ ┌─────────────────────────────────┐ │
│ │ 📅 開始予定: 2025/08/01          │ │
│ │ 📅 完了予定: 2026/09/30          │ │
│ │                                 │ │
│ │ ⭐ 重要マイルストーン:            │ │
│ │ • 要件確定: 2025/09/15          │ │
│ │ • 基本設計完了: 2025/12/15       │ │
│ │ • 開発完了: 2026/06/30          │ │
│ │ • 本番移行: 2026/09/30          │ │
│ │                                 │ │
│ │ [詳細スケジュール.pptx更新]       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ リソース計画                        │
│ ┌─────────────────────────────────┐ │
│ │ 役割         │人数│期間│工数     │ │
│ ├─────────────────────────────────┤ │
│ │PM           │ 1 │14M │ 70人日  │ │
│ │業務コンサル   │ 2 │ 3M │ 30人日  │ │
│ │SAP技術者     │ 4 │12M │240人日  │ │
│ │開発者        │ 6 │ 8M │200人日  │ │
│ │テスター      │ 3 │ 4M │ 60人日  │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 自動ドキュメント更新状況             │
│ ┌─────────────────────────────────┐ │
│ │ ✅ マスタスケジュール.pptx: 更新済み│ │
│ │ 🔄 詳細スケジュール.pptx: 更新中  │ │
│ │ ⏳ リソース計画.xlsx: 生成待ち    │ │
│ │ [一括更新] [個別確認]            │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [計画確定] [見積算出へ] [Backlog連携] │
└─────────────────────────────────────┘
```

#### 機能詳細
- **WBS自動生成**: テンプレート基準の作業分解構造自動作成
- **スケジュール連動**: マスタ・詳細スケジュールの自動更新
- **リソース最適化**: 過去実績基準の人員計画策定
- **ドキュメント自動更新**: 計画内容の関連資料への自動反映

### 3.6 見積作成画面 (SCR-006)

#### レイアウト
```
┌─────────────────────────────────────┐
│ 見積作成・管理                      │
├─────────────────────────────────────┤
│ プロジェクト計画連動見積             │
│ ┌─────────────────────────────────┐ │
│ │ 📊 WBS連動自動算出               │ │
│ │ 総工数: 560人日                  │ │
│ │ 想定期間: 14.0ヶ月               │ │
│ │                                 │ │
│ │ 工程別見積:                     │ │
│ │ • 要件定義: 50人日 × ¥80,000    │ │
│ │   = ¥4,000,000                 │ │
│ │ • 基本設計: 90人日 × ¥85,000    │ │
│ │   = ¥7,650,000                 │ │
│ │ • 詳細設計・開発: 300人日 × ¥75,000│ │
│ │   = ¥22,500,000                │ │
│ │ • テスト・移行: 120人日 × ¥70,000│ │
│ │   = ¥8,400,000                 │ │
│ │                                 │ │
│ │ 小計: ¥42,550,000               │ │
│ │ 管理費(15%): ¥6,382,500         │ │
│ │ 合計: ¥48,932,500               │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 複数パターン比較                    │
│ ┌─────────────────────────────────┐ │
│ │ パターン  │期間│工数│金額(万円)   │ │
│ ├─────────────────────────────────┤ │
│ │標準プラン │14M │560│4,893        │ │
│ │短縮プラン │11M │630│5,544        │ │
│ │低コストプラン│18M│480│4,224      │ │
│ │品質重視プラン│16M│680│5,950      │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 見積根拠・前提条件                  │
│ ┌─────────────────────────────────┐ │
│ │ 💰 単価根拠:                     │ │
│ │ • PM: ¥120,000/日 (市場相場)    │ │
│ │ • SAP技術者: ¥85,000/日         │ │
│ │ • 開発者: ¥75,000/日            │ │
│ │                                 │ │
│ │ 📋 前提条件:                     │ │
│ │ • 顧客環境での作業              │ │
│ │ • SAP標準機能80%活用            │ │
│ │ • 要件変更20%以内想定           │ │
│ │ • 既存データ品質は良好          │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 見積書自動生成                      │
│ ┌─────────────────────────────────┐ │
│ │ 📄 見積書テンプレート: 標準フォーマット│ │
│ │ 📊 内訳書: 工程別詳細見積        │ │
│ │ 📈 提案書用: サマリー版          │ │
│ │                                 │ │
│ │ [Excel出力] [PDF出力] [提案書統合]│ │
│ └─────────────────────────────────┘ │
│                                     │
│ [見積確定] [承認申請] [要件定義へ]   │
└─────────────────────────────────────┘
```

#### 機能詳細
- **自動見積算出**: WBS・リソース計画に基づく自動計算
- **複数パターン**: 期間・品質・コスト重視の複数見積提案
- **根拠管理**: 単価・前提条件の詳細管理
- **見積書生成**: 複数フォーマットでの見積書自動作成

### 3.7 ドキュメント統合管理画面 (SCR-007)

#### レイアウト
```
┌─────────────────────────────────────┐
│ 全ドキュメント統合ビュー             │
├─────────────────────────────────────┤
│ 提案書パッケージ構成                │
│ ┌─────────────────────────────────┐ │
│ │ 📁 01_プロジェクト概要            │ │
│ │   📋 プロジェクトプロフィール.xlsx │ │
│ │   📊 システム概要図.pptx          │ │
│ │                                 │ │
│ │ 📁 02_技術提案                   │ │
│ │   📝 システム機能一覧.pptx        │ │
│ │   🌐 ネットワーク構成図.pptx      │ │
│ │   📦 新入物・既存物一覧.xlsx      │ │
│ │                                 │ │
│ │ 📁 03_プロジェクト計画            │ │
│ │   📅 マスタスケジュール.pptx      │ │
│ │   ⭐ ★詳細スケジュール.pptx      │ │
│ │   👥 リソース計画.xlsx           │ │
│ │                                 │ │
│ │ 📁 04_見積・契約                 │ │
│ │   💰 見積書.xlsx                │ │
│ │   📄 見積内訳書.xlsx            │ │
│ │   📋 前提条件書.docx            │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 最終整合性チェック結果              │
│ ┌─────────────────────────────────┐ │
│ │ ✅ 概要 ↔ 機能: スコープ整合     │ │
│ │ ✅ 機能 ↔ 構成: 技術要件整合     │ │
│ │ ✅ 計画 ↔ 見積: 工数整合        │ │
│ │ ⚠️ スケジュール ↔ リソース: 要調整│ │
│ │                                 │ │
│ │ 最終チェック: 2025/06/10 16:30   │ │
│ │ 整合性スコア: 95% (優秀)         │ │
│ └─────────────────────────────────┘ │
│                                     │
│ 提案書統合・出力                    │
│ ┌─────────────────────────────────┐ │
│ │ 📖 統合提案書.pptx (自動組版)     │ │
│ │   ページ数: 127ページ            │ │
│ │   最終更新: 06/10 16:45          │ │
│ │   [プレビュー] [編集] [確定]      │ │
│ │                                 │ │
│ │ 📦 提案パッケージ.zip             │ │
│ │   全ドキュメント一括パッケージ    │ │
│ │   [ダウンロード] [顧客共有]       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ Backlog連携状況                     │
│ ┌─────────────────────────────────┐ │
│ │ 📋 プロジェクト: PROJ-SAP-A      │ │
│ │ 🏷️ 課題: 15件登録済み            │ │
│ │ 📚 Wiki: 11ページ作成済み        │ │
│ │ 👥 通知: 関係者8名               │ │
│ │                                 │ │
│ │ [Backlogで確認] [同期実行]       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ [最終承認申請] [顧客提出準備] [アーカイブ]│
└─────────────────────────────────────┘
```

#### 機能詳細
- **統合ビュー**: 全ドキュメントの一元管理・状況確認
- **整合性管理**: ドキュメント間の内容整合性自動チェック
- **統合出力**: 提案書の自動組版・パッケージ化
- **Backlog連携**: 全成果物のBacklog自動登録・管理

## 4. システム設計詳細

### 4.1 ドキュメント自動生成エンジン

#### テンプレート適用フロー
```
RFP解析 → テンプレート選択 → ドキュメント生成 → 整合性チェック → 最終出力
```

#### ドキュメント種別対応表
| ドキュメント名 | 生成方式 | テンプレート | 連動元 |
|---|---|---|---|
| プロジェクトプロフィール | 自動生成 | Excel | RFP解析結果 |
| システム概要図 | テンプレート適用 | PowerPoint | 提案方針 |
| システム機能一覧 | AI生成+テンプレート | PowerPoint | RFP+テンプレート |
| ネットワーク構成図 | テンプレート選択 | PowerPoint | 技術方針 |
| 新入物・既存物一覧 | 資産DB連携 | Excel | 既存資産DB |
| マスタスケジュール | WBS連動生成 | PowerPoint | プロジェクト計画 |
| 詳細スケジュール | テンプレート+調整 | PowerPoint | WBS詳細 |

### 4.2 データベース設計（ドキュメント管理強化）

#### proposal_documents (提案ドキュメント管理)
```sql
CREATE TABLE proposal_documents (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    document_type VARCHAR(100) NOT NULL,
    template_id INTEGER,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    generation_status VARCHAR(50) DEFAULT 'pending',
    version VARCHAR(50) DEFAULT '1.0',
    auto_generated BOOLEAN DEFAULT FALSE,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    depends_on JSONB DEFAULT '[]',
    backlog_wiki_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id),
    FOREIGN KEY (template_id) REFERENCES templates(id)
);
```

#### document_consistency_checks (ドキュメント整合性チェック)
```sql
CREATE TABLE document_consistency_checks (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    source_document_id INTEGER NOT NULL,
    target_document_id INTEGER NOT NULL,
    check_type VARCHAR(100) NOT NULL,
    consistency_score DECIMAL(5,2),
    issues JSONB DEFAULT '[]',
    last_check TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (source_document_id) REFERENCES proposal_documents(id),
    FOREIGN KEY (target_document_id) REFERENCES proposal_documents(id)
);
```

#### Backlog連携テーブル
```sql
CREATE TABLE backlog_projects (
    id SERIAL PRIMARY KEY,
    local_project_id INTEGER NOT NULL,
    backlog_project_key VARCHAR(100) NOT NULL,
    backlog_project_id INTEGER NOT NULL,
    domain VARCHAR(255) NOT NULL,
    sync_enabled BOOLEAN DEFAULT TRUE,
    auto_sync_settings JSONB DEFAULT '{}',
    last_sync_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (local_project_id) REFERENCES projects(id)
);

CREATE TABLE backlog_sync_logs (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL,
    operation_type VARCHAR(50) NOT NULL,
    target_type VARCHAR(50) NOT NULL,
    target_id VARCHAR(100),
    backlog_issue_key VARCHAR(100),
    backlog_wiki_id INTEGER,
    status VARCHAR(50) NOT NULL,
    error_message TEXT,
    request_data JSONB,
    response_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 4.3 API設計

#### REST API エンドポイント
```
# 認証
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

# プロジェクト管理
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PUT    /api/projects/:id
DELETE /api/projects/:id

# RFP管理
POST   /api/projects/:id/rfp/upload
GET    /api/projects/:id/rfp
DELETE /api/projects/:id/rfp/:rfpId
POST   /api/projects/:id/rfp/analyze

# 提案ドキュメント管理
GET    /api/projects/:id/documents
POST   /api/projects/:id/documents/generate
GET    /api/projects/:id/documents/:docId
PUT    /api/projects/:id/documents/:docId
DELETE /api/projects/:id/documents/:docId
POST   /api/projects/:id/documents/consistency-check

# テンプレート管理
GET    /api/templates
GET    /api/templates/recommend
POST   /api/templates/:id/apply

# プロジェクト計画
POST   /api/projects/:id/planning/wbs/generate
GET    /api/projects/:id/planning/schedule
PUT    /api/projects/:id/planning/schedule
POST   /api/projects/:id/planning/resources

# 見積管理
POST   /api/projects/:id/estimation/calculate
GET    /api/projects/:id/estimation
POST   /api/projects/:id/estimation/export

# 要件定義
POST   /api/projects/:id/requirements/generate
GET    /api/projects/:id/requirements
PUT    /api/projects/:id/requirements
POST   /api/projects/:id/requirements/approve

# Backlog連携
POST   /api/backlog/connect
GET    /api/backlog/status
POST   /api/backlog/sync
GET    /api/backlog/sync/history
PUT    /api/backlog/settings
POST   /api/projects/:id/backlog/link
```

### 4.4 Backlog MCP Server連携詳細

#### MCP Server設定
```javascript
const mcpServerConfig = {
  image: "ghcr.io/nulab/backlog-mcp-server:latest",
  environment: {
    BACKLOG_DOMAIN: process.env.BACKLOG_DOMAIN,
    BACKLOG_API_KEY: process.env.BACKLOG_API_KEY,
    MAX_TOKENS: "50000",
    OPTIMIZE_RESPONSE: "true"
  },
  healthCheck: {
    test: ["CMD", "node", "-e", "process.exit(0)"],
    interval: "30s",
    timeout: "10s",
    retries: 3
  }
};
```

#### MCP通信インターフェース
```javascript
class BacklogMCPClient {
  async createProject(projectData) {
    return await this.mcpCall('add_project', {
      name: projectData.name,
      key: projectData.key,
      description: projectData.description
    });
  }
  
  async createIssue(projectKey, issueData) {
    return await this.mcpCall('add_issue', {
      projectIdOrKey: projectKey,
      summary: issueData.title,
      description: issueData.description,
      issueTypeId: issueData.typeId,
      priorityId: issueData.priorityId
    });
  }
  
  async createWiki(projectKey, wikiData) {
    return await this.mcpCall('add_wiki', {
      projectIdOrKey: projectKey,
      name: wikiData.name,
      content: wikiData.content
    });
  }
  
  async updateProject(projectKey, updateData) {
    return await this.mcpCall('update_project', {
      projectIdOrKey: projectKey,
      ...updateData
    });
  }
}
```

### 4.5 セキュリティ設計

#### 認証・認可
```javascript
// JWT設定
const jwtConfig = {
  secret: process.env.JWT_SECRET,
  expiresIn: '30m',
  refreshTokenExpiry: '7d'
};

// RBAC設定
const roles = {
  ADMIN: ['all'],
  PROJECT_MANAGER: ['project:read', 'project:write', 'approval:manage'],
  ENGINEER: ['project:read', 'document:write', 'estimate:read'],
  VIEWER: ['project:read', 'document:read']
};
```

#### データ暗号化
```javascript
// ファイル暗号化
const encryption = {
  algorithm: 'aes-256-gcm',
  keyLength: 32,
  ivLength: 16
};

// API Key暗号化保存
const encryptApiKey = (apiKey) => {
  const cipher = crypto.createCipher('aes-256-cbc', process.env.ENCRYPTION_KEY);
  return cipher.update(apiKey, 'utf8', 'hex') + cipher.final('hex');
};
```

### 4.6 運用設計

#### Docker Compose設定
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - db
      - redis
      - backlog-mcp

  backlog-mcp-server:
    image: ghcr.io/nulab/backlog-mcp-server:latest
    environment:
      - BACKLOG_DOMAIN=${BACKLOG_DOMAIN}
      - BACKLOG_API_KEY=${BACKLOG_API_KEY}
      - MAX_TOKENS=50000
      - OPTIMIZE_RESPONSE=true
    restart: unless-stopped
    networks:
      - mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:14
    environment:
      - POSTGRES_DB=${DB_NAME}
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  elasticsearch:
    image: elasticsearch:8.8.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
    volumes:
      - es_data:/usr/share/elasticsearch/data

volumes:
  postgres_data:
  redis_data:
  es_data:

networks:
  mcp-network:
    driver: bridge
```

#### モニタリング設定
```javascript
// アプリケーション監視
const monitoring = {
  healthChecks: [
    '/health/app',
    '/health/database',
    '/health/backlog-mcp',
    '/health/elasticsearch'
  ],
  metrics: {
    responseTime: true,
    errorRate: true,
    throughput: true,
    resourceUsage: true
  },
  alerts: {
    responseTimeThreshold: 5000,
    errorRateThreshold: 0.05,
    uptimeThreshold: 0.995
  }
};
```

### 4.7 バックアップ・災害復旧

#### バックアップ戦略
```bash
#!/bin/bash
# 日次バックアップスクリプト

# データベースバックアップ
pg_dump $DATABASE_URL > /backup/db_$(date +%Y%m%d).sql

# ファイルバックアップ（S3同期）
aws s3 sync /app/uploads s3://backup-bucket/files/$(date +%Y%m%d)/

# 設定ファイルバックアップ
tar -czf /backup/config_$(date +%Y%m%d).tar.gz /app/config

# 古いバックアップ削除（30日以上）
find /backup -name "*.sql" -mtime +30 -delete
find /backup -name "*.tar.gz" -mtime +30 -delete
```

## 5. 実装ガイドライン

### 5.1 開発フェーズ

#### フェーズ1: 基盤構築（4週間）
- 認証システム構築
- データベース設計・構築
- Backlog MCP Server連携基盤
- 基本画面レイアウト

#### フェーズ2: ドキュメント管理（6週間）
- RFP管理機能
- テンプレート管理システム
- ドキュメント自動生成エンジン
- 提案ドキュメント管理データハブ

#### フェーズ3: プロジェクト計画（4週間）
- WBS自動生成機能
- スケジュール管理
- リソース計画機能
- 見積算出エンジン

#### フェーズ4: 要件定義・連携（4週間）
- 要件定義生成機能
- Backlog完全連携
- 承認ワークフロー
- 統合テスト

#### フェーズ5: 最適化・運用準備（2週間）
- パフォーマンス最適化
- セキュリティ強化
- 運用手順整備
- ユーザートレーニング

### 5.2 品質管理

#### テスト戦略
- **単体テスト**: カバレッジ80%以上
- **統合テスト**: API・MCP連携テスト
- **E2Eテスト**: 業務フロー全体テスト
- **パフォーマンステスト**: 負荷・ストレステスト
- **セキュリティテスト**: 脆弱性診断

#### コード品質
- **ESLint/Prettier**: コードフォーマット統一
- **SonarQube**: 静的解析・品質測定
- **Git Hooks**: コミット前自動チェック
- **Code Review**: プルリクエスト必須レビュー

この設計書により、基幹システム構築プロジェクトの提案段階から要件定義完了まで、一貫したドキュメント管理・プロジェクト管理が可能となります。特に、Nulab公式のBacklog MCP Serverを活用することで、シームレスなプロジェクト管理連携を実現できます。
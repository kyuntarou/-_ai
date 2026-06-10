# メルカリリサーチツール 設計書

## ディレクトリ構成

```text
app/                         Next.js App Router 画面/API
  api/                       SQLiteと分析ロジックを返すRoute Handler
  candidates/                仕入れ候補リスト
  discoveries/               AI発見商品（現状はAIなしルールベース）
  low-competition/           競合が少ない商品
  products/[id]/             商品詳細
  search/                    商品検索・Playwright収集
  settings/                  設定
components/                  UIコンポーネント
lib/
  ai/providers.ts            将来AI Provider差し替え口
  collectors/mercari-playwright.ts Playwrightブラウザ収集
  analysis.ts                ダッシュボード集計
  db.ts                      SQLite接続・マイグレーション
  scoring.ts                 AIなし分析スコア
  types.ts                   TypeScript型
scripts/                     収集・サンプルデータ投入CLI
data/                        SQLite DB配置先
start-windows.bat            Windowsワンクリック起動
```

## DB設計

### keywords
| カラム | 型 | 説明 |
| --- | --- | --- |
| id | INTEGER PK | ID |
| keyword | TEXT UNIQUE | 収集キーワード |
| status | TEXT | active / paused |
| created_at | TEXT | 作成日時 |

### products
| カラム | 型 | 説明 |
| --- | --- | --- |
| id | INTEGER PK | ID |
| keyword | TEXT | 検索キーワード |
| title | TEXT | 商品名 |
| price | INTEGER | 価格 |
| image_url | TEXT | 画像URL |
| sold_at | TEXT NULL | 販売日時 |
| listed_at | TEXT NULL | 出品日時 |
| shipping_method | TEXT | 発送方法 |
| category | TEXT | カテゴリー |
| status | TEXT | sold / active |
| source_url | TEXT | 商品URL |
| collected_at | TEXT | 収集日時 |

### search_history
| カラム | 型 | 説明 |
| --- | --- | --- |
| id | INTEGER PK | ID |
| keyword | TEXT | 検索キーワード |
| result_count | INTEGER | 結果件数 |
| searched_at | TEXT | 検索日時 |

### purchase_candidates
| カラム | 型 | 説明 |
| --- | --- | --- |
| id | INTEGER PK | ID |
| product_key | TEXT | 正規化商品キー |
| title | TEXT | 商品名 |
| image_url | TEXT | 画像URL |
| target_price | INTEGER | 目標仕入れ/販売価格 |
| memo | TEXT | メモ |
| created_at | TEXT | 作成日時 |
| updated_at | TEXT | 更新日時 |

### settings
| カラム | 型 | 説明 |
| --- | --- | --- |
| key | TEXT PK | 設定キー |
| value | TEXT | 設定値 |

## ER図

```mermaid
erDiagram
  KEYWORDS ||--o{ PRODUCTS : collects
  KEYWORDS ||--o{ SEARCH_HISTORY : searched_by
  PRODUCTS ||..o{ PURCHASE_CANDIDATES : becomes
  SETTINGS ||..|| SETTINGS : stores

  KEYWORDS {
    integer id PK
    text keyword UK
    text status
    text created_at
  }
  PRODUCTS {
    integer id PK
    text keyword
    text title
    integer price
    text image_url
    text sold_at
    text listed_at
    text shipping_method
    text category
    text status
    text source_url
    text collected_at
  }
  SEARCH_HISTORY {
    integer id PK
    text keyword
    integer result_count
    text searched_at
  }
  PURCHASE_CANDIDATES {
    integer id PK
    text product_key
    text title
    text image_url
    integer target_price
    text memo
    text created_at
    text updated_at
  }
  SETTINGS {
    text key PK
    text value
  }
```

## 画面遷移図

```mermaid
flowchart LR
  Home[ホーム] --> Search[商品検索]
  Home --> Discoveries[AI発見商品]
  Home --> Trending[急上昇商品]
  Home --> LowCompetition[競合が少ない商品]
  Home --> Candidates[仕入れ候補リスト]
  Home --> Settings[設定]
  Search --> ProductDetail[商品詳細]
  Discoveries --> ProductDetail
  Trending --> ProductDetail
  LowCompetition --> ProductDetail
  ProductDetail --> Candidates
  Discoveries --> Candidates
  Candidates --> Csv[CSV出力]
```

## AIなし分析ロジック

- 急上昇判定: 直近30日販売数と前30日販売数の増加率。
- 競合判定: 販売済み件数 ÷ 出品数。
- 利益候補判定: 販売率、利益率、発送方法から `recommendationScore` を算出。
- ポストミニ優遇: `ポストミニ`、`ゆうパケットポストミニ`、`ゆうパケットポスト` を含む発送方法にボーナス。

## AI拡張設計

`lib/ai/providers.ts` の `AiProvider` を実装するだけで OpenAI API、Claude API、Gemini API、Ollama に対応できます。現在は `NoAiProvider` を返すため、API契約がないPCでも動作します。

将来のProvider例:

- `OpenAiProvider`: `OPENAI_API_KEY` を使用
- `ClaudeProvider`: `ANTHROPIC_API_KEY` を使用
- `GeminiProvider`: `GEMINI_API_KEY` を使用
- `OllamaProvider`: `OLLAMA_HOST` とモデル名（Llama/Qwen/Gemma/DeepSeek）を使用

## 開発ロードマップ

1. MVP: ローカルSQLite、サンプルデータ、AIなし分析、カードUI。
2. 収集強化: Playwrightセレクタ調整、カテゴリ/発送方法の詳細ページ収集、重複排除。
3. 通知: 閾値を超えた急上昇/仕入れ候補をローカル通知。
4. AI Provider: OpenAI/Claude/Gemini/Ollama の自然言語解説。
5. Windows配布: exe化、タスクスケジューラ登録、バックアップ機能。

# メルカリリサーチツール

AI API契約なしで動く、ローカル完結型のメルカリ市場調査ツールです。Next.js / TypeScript / Tailwind / SQLite / Playwright を利用し、Dockerなし・Windows対応・ワンクリック起動を前提にしています。

## できること

- メルカリ市場調査
- 急上昇商品の発見（直近30日 vs 前30日）
- 仕入れ候補発見（販売率・利益率・発送方法スコア）
- 再出品/要注意候補の発見
- 競合分析（販売済み件数 ÷ 出品数）
- ポストミニ/ゆうパケットポストミニ/ゆうパケットポスト商品の優先表示
- 仕入れ候補リストのメモ管理とCSV出力

## 重要方針

現時点では OpenAI API、Claude API、Gemini API、ChatGPT API を使いません。AI機能が無くても分析できるよう、ルールベースのスコアリングで動作します。将来は `lib/ai/providers.ts` にProviderを追加することで、OpenAI / Claude / Gemini / Ollama / ローカルLLM（Llama, Qwen, Gemma, DeepSeek）へ拡張できます。

## セットアップ

### Windows ワンクリック

1. Node.js 20以上をインストール
2. `start-windows.bat` をダブルクリック
3. ブラウザで `http://127.0.0.1:3000` が開きます

### 手動起動

```bash
npm install
npx playwright install chromium
npm run seed
npm run dev
```

## データ収集

画面の「リサーチ」から `Playwright収集` を押すか、CLIで実行します。

```bash
npm run collect -- "iPhoneケース"
```

> 注意: サイトの利用規約、アクセス頻度、個人利用範囲を守ってください。MVPでは安全のため低頻度・手動実行を前提にしています。

## 画面

- ホーム: AI発見商品、急上昇商品、仕入れ推奨、要注意商品、調査中キーワードをカード表示
- AI発見商品: ルールベースでおすすめ度順にカード表示
- 急上昇商品: 直近30日/前30日比較のランキング
- 競合が少ない商品: 販売済み件数 ÷ 出品数順
- 商品検索: キーワード検索、検索履歴保存、Playwright収集
- 商品詳細: 販売推移、価格推移、出品数推移、発送方法比率、おすすめ理由
- 仕入れ候補リスト: メモ、CSV出力
- 設定: 収集時間、収集キーワード、利益率閾値、販売率閾値、通知設定

## 設計資料

- [ディレクトリ構成・DB設計・ER図・画面遷移図・ロードマップ](docs/architecture.md)

## 主なコマンド

```bash
npm run dev       # 開発サーバー
npm run build     # ビルド
npm run seed      # サンプルデータ投入
npm run collect   # Playwright収集
```

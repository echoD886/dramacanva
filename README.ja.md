<p align="center"><img src="public/brand/logo.png" width="76" alt="DramaCanvas ロゴ" /></p>

# DramaCanvas

**AI で絵コンテを作成し、3D で構図を確認できるオープンソースの映像制作ツール。**

本オープンソースプロジェクトは [LINUX DO コミュニティ](https://linux.do/)への賛同を表明します。

[演出ツールのバックエンド](backend/README.md) · [オンラインで試す](https://dramacanva.com/) · [ローカルで起動する](#ローカルで起動する) · [API ガイド](docs/api.md)

[English](README.md) · [简体中文](README.zh-CN.md) · [Français](README.fr.md) · 日本語

## コミュニティ

WeChat で QR コードを読み取り、**dramacanva交流群** にご参加ください。この QR コードの有効期限は **2026 年 12 月 23 日**です。

<img src="docs/assets/wechat-group.png" width="360" alt="dramacanva WeChat 交流グループの QR コード" />

![DramaCanvas — 物語から映像へ](docs/assets/cover.png)

DramaCanvas は、物語づくり、絵コンテ、無限キャンバス、制作スキルを一つにまとめた、AI 映像・ショートドラマ制作のワークスペースです。

[演出ツールのバックエンド](backend/README.md) は Node.js で単独で動作します。3D シーンを静止画として書き出し、手持ちのモデルで脚本をカットに分割できます。MCP 経由でエージェントから 7 つのツールを呼び出せます。フロントエンドのプレビューにはサンプルデータを使用します。アカウント、課金、クラウド保存は [dramacanva.com](https://dramacanva.com/) で利用できます。

## 機能

- **無限キャンバス**：テキスト、画像、動画、音声を配置し、ノードをつないでカットを整理。
- **ショートドラマの作業画面**：プロジェクトごとに物語、人物、絵コンテを計画。
- **3D 演出ワークスペース**：シーンの構図、カメラの画角、カットのタイムラインを確認。
- **制作スキル**：物語や映像づくりに繰り返し使える手法を閲覧。
- **動画テンプレート**：テンプレートの画面と入力フォームを確認。
- **素材ライブラリ**：制作素材を閲覧・整理。

## ローカルで起動する

### 演出ツールを起動する

Node.js 22.12 以降と npm を用意し、クローンしたリポジトリのルートで `npm start` を実行します。初回起動時にバックエンドの依存パッケージがインストールされます。[レンダリングした PNG](http://127.0.0.1:4317/) を開き、別のターミナルで `npm run verify` を実行してください。画像の書き出しと既存の絵コンテの編集にはモデルのキーは不要です。

コードを実行できる AI に [AGENTS.md](AGENTS.md) に沿った起動と確認を依頼することもできます。モデルと MCP の設定は[バックエンドガイド](backend/README.md)をご覧ください。

### フロントエンドのデモを個別に起動する

Node.js 22.12 以降と Bun 1.3 以降をインストールし、次を実行してください。

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

**http://127.0.0.1:5173** を開きます。画面の確認にアカウントや API キーは必要ありません。

ビルドとプレビュー：

```bash
bun run build
bun run preview
```

プレビューは **http://127.0.0.1:4173** で表示されます。

## バックエンドを接続する

[API ガイド](docs/api.md)では、プロジェクト、スキル、テンプレート、生成タスクのリクエストとレスポンス、独自サービスの接続箇所を説明しています。モデル提供元のキーはサーバー側で管理してください。

## コードの構成

```text
backend/           演出用 API、エージェントツール、サンプル
src/pages/         ページとルート
src/components/    共通コンポーネント、キャンバス、エディター
src/content/       スキルと記事
src/i18n/          画面の翻訳
src/services/api/  API の型とクライアント
src/demo/          ローカル用のサンプルデータ
docs/              開発ドキュメント
```

使用技術：React、TypeScript、Vite、Ant Design、Tailwind CSS、Zustand。

## 貢献する

不具合の報告、ドキュメントの改善、翻訳を歓迎します。不具合の報告には、対象のページ、再現手順、期待する動作を記載してください。詳しくは [CONTRIBUTING.md](CONTRIBUTING.md)をご覧ください。

## ライセンスと謝辞

[MIT ライセンス](LICENSE)。このフロントエンドには Open AI Canvas と Infinite Canvas に由来するコードが含まれます。作者の表記は [NOTICE](NOTICE) に残しています。

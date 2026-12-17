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

ブラウザで脚本から絵コンテを作り、World Engine で人物や小道具を配置して静止画を書き出せます。エージェントからは [12 個の MCP ツール](backend/README.md)を使えます。アカウント、クラウド保存、AI 画像・動画生成は[オンライン版](https://dramacanva.com/)で利用できます。

## 機能

- **無限キャンバス**：テキスト、画像、動画、音声を配置し、ノードをつないでカットを整理。
- **ショートドラマの作業画面**：プロジェクトごとに物語、人物、絵コンテを計画。
- **AI 絵コンテ** — 手持ちのモデルで脚本をカットに分け、描写や台詞、尺をカットごとに編集できます。
- **3D 演出ワークスペース**：シーンの構図、カメラの画角、カットのタイムラインを確認。
- **エージェント** — 「2 カット目だけ 5 秒に延ばして」のように、変更したい箇所を指定できます。
- **制作スキル**：物語や映像づくりに繰り返し使える手法を閲覧。
- **動画テンプレート**：テンプレートの画面と入力フォームを確認。
- **素材ライブラリ**：制作素材を閲覧・整理。

## ローカルで起動する

### 3 カットのサンプルを試す

Node.js 22.12 以降と npm を用意し、次のコマンドを実行します。

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
npm start
```

初回は依存パッケージを取得して画面をビルドします。Bun がなければ npm 経由で取得します。別のターミナルで `npm run verify` を実行してください。

[サンプル](http://127.0.0.1:4317/canvas?directorProject=sample)を開くたびに編集用のコピーができます。絵コンテの入力欄に脚本を入れると、空行ごとに最大 24 カットに分割できます。[モデルを設定](backend/README.md)して再起動すると、同じ生成ボタンで脚本をそのサービスに送信します。カット番号のメニューでプレビューを作り、World Engine でカメラを調整できます。同じブラウザの[プロジェクト一覧](http://127.0.0.1:4317/canvas)から再度開くか、ZIP で書き出してください。

サンプル「終電」は、ホームに立つ二人、話している人物、足元のスーツケースの 3 カットで構成されています。書き出した ZIP を解凍して `storyboard.html` を開くと、画像付きの絵コンテを確認・印刷できます。

AI に [AGENTS.md](AGENTS.md) に沿って起動と確認を行い、サンプルへのリンクを返すよう依頼することもできます。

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

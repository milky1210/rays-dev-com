# RAYS platform — Single Source of Truth

Public URL: https://rays-dev.com/

## ポートフォリオの構成

- 動画: `/#videos`。YouTubeの公開フィードの最新15件を、新しい順・人気順に表示する。
- アプリ: `/#apps`。画像付きカード5件。フーリエは `https://fourier.rays-dev.com/` の「フーリエ早押し」を掲載する。
- 小説: `/#novels`。`novel/manuscript` から取り込んだ6章。読書ページは `/novels/chapter_01/` など。

上部タブ・横スワイプ・左右ボタン・左右矢印キーで切り替わり、RAYSの撮影・開発・執筆ポーズも切り替わる。
各カテゴリ内は縦スクロールで作品を閲覧する。

### YouTube自動更新

`.github/workflows/videos.yml` が3時間ごとにYouTubeの公開Atomフィードを取得し、同じリポジトリの生成データ専用ブランチ `video-feed` へ保存する。
GitHub標準の `GITHUB_TOKEN` を使うため、YouTube APIキーやCloudflareのデプロイトークンは不要。
このブランチにサイトのソースを編集しない。`main` がサイトソースのSSOTである。

`/api/videos` はCloudflare Workerから生成データを読み込み、最大5分キャッシュする。
取得に失敗した場合はビルドに含めた `public/data/videos.json` に戻る。
人気順は最新15件の再生数順で、全期間のランキングではない。
約24時間前の観測が揃うと、その差分から「最近の伸び」も表示する。初回は伸びの数値を表示しない。
初回以降のデータ更新にサイト本体の再デプロイは不要。

```sh
gh workflow run videos.yml --repo milky1210/rays-dev-com
```

本文は `content/novels/chapter_*.md`、アプリ情報は `lib/portfolio-data.ts` を編集する。
`npm run build` が章一覧と静的読書ページを再生成する。本文は元の `novel` フォルダと自動同期しない。
RAYS画像・プロンプトの一覧は `docs/brand/portal-poses.md` に記載する。

このフォルダ `C:\Users\mituk\hobby\rays-platform` と
https://github.com/milky1210/rays-dev-com の `main` を管理元とする。
旧Codex作業フォルダ、旧logCalDojoリポジトリ、Cloudflare画面上の直接編集は自動同期されない。
変更はこのプロジェクトで行い、検証後にpushする。

## 日常の更新

```sh
npm ci
npm run check
git add .
git commit -m "Describe the change"
git push origin main
```

`.github/workflows/deploy.yml` がテスト・ビルド・公開ファイル確認を実施する。
PRでは検証のみ、mainへのpushでは検証済みの同じ成果物を既存Cloudflare Worker `rays-dev` へ公開する。
失敗時は以前の本番デプロイが維持される。手動の再実行はGitHub Actionsのworkflow_dispatchから可能。

### CI用認証の初回設定

CloudflareのユーザーAPIトークンを作成し、対象アカウントを
`8b28fa88750c1aa6dd53f5537a849eb5` に限定して Workers Scripts: Edit を付与する。
この構成は既存Workerと既存カスタムドメインを使用するので、新規DNSの編集権限は不要。
GitHubリポジトリのActions Secret `CLOUDFLARE_API_TOKEN` として登録する。

```sh
gh secret set CLOUDFLARE_API_TOKEN --repo milky1210/rays-dev-com
gh workflow run deploy.yml --repo milky1210/rays-dev-com
```

`gh secret set` の対話入力にトークンを入力する。ソース、チャット、コマンド引数に値を書かない。
ローカルの `wrangler login` は短期OAuth認証なので、Actions用Secretには流用しない。
未登録の場合もCI検証は実行されるが、公開ジョブは明示的なエラーで停止する。

公式手順: https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/

## Build and deploy

```sh
npm ci
npm run check
npm run deploy
```

Production uses the existing Cloudflare Workers application `rays-dev` and
`wrangler.production.jsonc`. Authenticate with `wrangler login` when needed.
The root domain's existing custom domain and DNS configuration are retained.
The Sites build configuration remains in `wrangler.jsonc` and `.openai/hosting.json`.

## Small applications

Static applications live in `public/apps/<slug>/` and are published with the
portfolio. Use relative asset paths so each application works below its own
directory. Link to `/apps/<slug>/` from `app/page.tsx`; no per-application DNS
record is needed.

### Select cheaper

- URL: https://rays-dev.com/apps/select-cheaper/
- Source: https://github.com/milky1210/select_cheaper
- Imported commit: `258a280cac3760c64cce388caa55637c424c2e2d`

To update it, test and build that source repository, then copy its `dist/`
contents into `public/apps/select-cheaper/` and update the imported commit above.
Run the portfolio build and deploy again.

## ログ算道場

- 公開URL: https://rays-dev.com/learn/logcal/
- UIと学習ロジック: `public/learn/logcal/`
- 教材JSON: `public/learn/logcal/data/`
- 元教材の生成スクリプト: `tools/logcal/`
- 移管元: https://github.com/milky1210/logCalDojo (e11d793)
- iOS版 `logCal` は別アプリとして保持し、このWeb版には取り込まない。

独立した静的ページなのでポートフォリオと一緒にビルド・公開される。
1回最大10問、常用対数で回答し誤差±0.1以内を正解とする。
回答は3列×4行の画面内テンキー（1–9 / 0・小数点・送信）で入力する。
負号切り替え・1文字削除・クリアを別段に置き、スマホのソフトキーボードは開かない。
「何分の1」は分母の対数。人口コースは元教材の2024年時点の数値を使用する。
記録はlocalStorageに保存され、サーバーアカウントや同期は不要。

## 移管時に保持した公開済み変更

GitHubの元HEAD `b63abf4` に加え、旧ローカル作業フォルダの公開済みコミット
`d67f898`（select-cheaperのパス公開とWorker設定）を履歴ごと取り込んでいる。
既存のカスタムドメインや他のWorkerはこのプロジェクトから変更しない。

## キャラクターとブランド素材

デザイン資料、生成プロンプト、画像の保存先は `docs/brand/README.md` に記録する。
共通アイコンは `public/assets/rays-avatar-v2.png`。ファビコンは `public/favicon-rays-v2.png`。
キャラクターの案内・思案・笑顔の3ポーズは
`public/assets/rays-welcome.png`、`rays-thinking.png`、`rays-celebrate.png`。
SNS共有画像は `public/og-rays.png` を使用する。

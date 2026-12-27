# AGENTS.md

## 検証コマンド

変更後は次をすべて成功させてから完了とする（リポジトリ直下で実行）。

```bash
pnpm install --frozen-lockfile
pnpm run check
pnpm run test
pnpm run build
```

## Modern Web Guidance

`webview/` の HTML / CSS / クライアント JS を書くときは、`modern-web-guidance` スキル（`.agents/skills/modern-web-guidance`、Claude Code は `.claude/skills/modern-web-guidance`）で現行の Web プラットフォーム API と実装パターンを検索する。色・書体などプロジェクトのデザイン上の決まりと食い違うときは、プロジェクトの決まりを優先する。

スキルは `skills-lock.json` で固定し、更新は `npx skills` で行う。CLI（`npx -y modern-web-guidance@latest`）は、npm レジストリに接続できないとき `npx --offline -y modern-web-guidance@latest` を使う。利用状況の送信はリポジトリ直下の `.mwgrc` で無効にしている。CLI を実行できないときは、`.agents/skills/modern-web-guidance/guides/` の該当ファイルを直接読む。

Codex cloud は agent 実行中のネットワークが既定で遮断されるため、環境の setup script で次を実行してキャッシュする。

```bash
npx -y modern-web-guidance@latest list --categories
```

## 検証

変更後に該当するコマンドを実行し、結果を確認してから完了と報告する。

- 型チェック: `pnpm run check`
- テスト: `pnpm test`
- ビルド: `pnpm run build`

## ocr のレビュー担当

ocr のコードレビュー（自分の差分の確認、PR のレビュー、指摘の修正後の再確認）に入る前に読む: `.agents/rules/ocr-cross-review.md`。プロバイダーモードと ocr の対象外の文書は、ローカル実行では Claude Code の実装を Codex CLI の `gpt-6.1-terra`、Codex の実装を Claude Code CLI の `claude-sonnet-5-6` がレビューする。この割り当てはグローバル設定や他の記述より優先する。クラウド実行のときと、相手の CLI が使えないときは、同系統の現行担当で代替し、理由を報告する。

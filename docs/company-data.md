# 会社情報の管理（Phase 1）

- 公開データ: `public/data/company.json`。資本金は円単位の整数、設立日は年・月（現行の表示に合わせる）、電話番号・メールは共通値。日本語の文字列・配列を直接保存する。
- 更新対象: ホームの会社概要・お問い合わせ、ヘッダー、フッター、プライバシーポリシー、採用ページの連絡先。移転時は住所・郵便番号・地図URLも確認する。
- 日本語のみのサイトとする。英字社名は日本語ページに表示するため `englishName` に保存する。正式な英字社名は要確認。承認済みの日本語表示と著作権年を維持する。著作権の開始年は会社資料で明示的に管理する。
- 起動時に `CompanyRepository.getCompany()` で取得し、検証済みのスナップショットを各ページが利用する。JSONを直接読み込むのは `LocalCompanyRepository` のみ。変更したJSONを公開ディレクトリへ配置すれば、次回のページ読み込みから反映される（ホスティング側のキャッシュも確認）。
- API移行時は同じインターフェースを実装し、レスポンスを `parseCompanyData` で検証して `src/repositories/index.ts` の実装を差し替える。数据入口 initializeCompanyData 也会重新验证任意 Repository 的返回值；失败时保留原有有效公司资料。フロントエンドからDBへ直接接続しない。
- ビルド: `npm ci && npm run build`。データテスト: Node.js 22 で `node --experimental-strip-types --test tests/company-data.test.mjs`。
- `index.html` のタイトルはJS無効時の静的フォールバック。会社名変更時にはこの値も確認する。ロゴ画像内の文字は画像資産のため別途更新する。

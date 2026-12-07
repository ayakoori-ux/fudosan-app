# 不動産管理アプリ

Supabase 認証付きの不動産管理 Web アプリです（React + Vite）。

## 機能

- メールアドレス＋パスワードで会員登録・ログイン
- ログイン後は物件一覧をカード形式で表示（物件名・家賃・エリア・間取り）
- 物件の登録・編集・削除（Supabase の `properties` テーブルに保存）
- 自分が登録した物件だけを表示・編集・削除できる（RLS で制限）
- 未ログインで物件一覧を開くとログイン画面へリダイレクト
- ログアウト

## 起動方法

1. `npm install`
2. `.env.example` をコピーして `.env` を作り、Supabase の Project URL と Publishable key を設定する
3. Supabase ダッシュボードの SQL Editor で `supabase/schema.sql` の内容を実行する（テーブルと RLS ポリシーを作成。何度実行しても安全）
4. `npm run dev` → http://localhost:5173 を開く

## 補足

- Supabase は既定で「メールアドレスの確認」が有効です。会員登録後に届くメールのリンクを開いてからログインしてください。
  確認を省略したい場合は、Supabase ダッシュボードの Authentication → Sign In / Providers → Email で「Confirm email」をオフにします。
- 確認メールのリンク先は、Supabase ダッシュボードの Authentication → URL Configuration の Site URL（開発中は `http://localhost:5173`）になります。
- `.env` は `.gitignore` 済みです。

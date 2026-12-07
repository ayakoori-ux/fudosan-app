// Supabase 認証のエラーを日本語のメッセージに変換する
const MESSAGES = {
  invalid_credentials: 'メールアドレスまたはパスワードが正しくありません。',
  email_not_confirmed:
    'メールアドレスの確認が済んでいません。確認メールのリンクを開いてください。',
  user_already_exists: 'このメールアドレスはすでに登録されています。',
  weak_password: 'パスワードが短すぎるか、推測されやすいものです。',
  over_email_send_rate_limit:
    'メールの送信回数が上限に達しました。しばらく待ってから再度お試しください。',
  over_request_rate_limit:
    'リクエストが多すぎます。しばらく待ってから再度お試しください。',
};

export function toJapaneseError(error) {
  return (
    MESSAGES[error?.code] ??
    `エラーが発生しました。（${error?.message ?? '不明なエラー'}）`
  );
}

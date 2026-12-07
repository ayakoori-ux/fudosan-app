import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { toJapaneseError } from '../authErrors';

// Supabase の既定に合わせたパスワードの最小文字数
const MIN_PASSWORD_LENGTH = 6;

// 会員登録画面
export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    // 送信前の入力チェック
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`パスワードは${MIN_PASSWORD_LENGTH}文字以上で入力してください。`);
      return;
    }
    if (password !== passwordConfirm) {
      setError('パスワードと確認用パスワードが一致しません。');
      return;
    }

    setSubmitting(true);
    const { data, error: signUpError } = await signUp(email, password);
    setSubmitting(false);

    if (signUpError) {
      setError(toJapaneseError(signUpError));
      return;
    }

    if (data.session) {
      // メール確認が不要な設定なら、そのままログイン状態になる → 物件一覧へ
      navigate('/properties', { replace: true });
    } else {
      // メール確認が必要な設定（Supabase の既定）の場合
      setMessage(
        '確認メールを送信しました。メール内のリンクを開いてから、ログインしてください。',
      );
    }
  };

  return (
    <main className="auth">
      <h1>会員登録</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        <label htmlFor="email">メールアドレス</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">パスワード（{MIN_PASSWORD_LENGTH}文字以上）</label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <label htmlFor="password-confirm">パスワード（確認用）</label>
        <input
          id="password-confirm"
          type="password"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          required
        />

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="success" role="status">
            {message}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? '登録中…' : '登録する'}
        </button>
      </form>
      <p className="auth-link">
        すでにアカウントをお持ちの方は <Link to="/login">ログイン</Link>
      </p>
    </main>
  );
}

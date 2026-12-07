import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

// ログイン状態（セッション）をアプリ全体で共有するためのコンテキスト
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  // 初回のセッション確認が終わるまでは true（その間に誤ってリダイレクトしないため）
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 起動時に保存済みのセッションを取得する
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    // ログイン・ログアウトなどの変化を監視してセッションを更新する
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    // 画面を閉じるときに監視を解除する
    return () => data.subscription.unsubscribe();
  }, []);

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    // 会員登録
    signUp: (email, password) => supabase.auth.signUp({ email, password }),
    // ログイン
    signIn: (email, password) =>
      supabase.auth.signInWithPassword({ email, password }),
    // ログアウト
    signOut: () => supabase.auth.signOut(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// コンポーネントからログイン状態を使うためのフック
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth は AuthProvider の内側で使ってください。');
  }
  return context;
}

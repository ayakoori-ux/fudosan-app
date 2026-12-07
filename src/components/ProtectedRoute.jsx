import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

// ログインが必要な画面を囲む。未ログインならログイン画面へリダイレクトする
export function ProtectedRoute({ children }) {
  const { session, loading } = useAuth();

  if (loading) {
    return <p className="status">読み込み中…</p>;
  }
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// ログイン画面・会員登録画面用。ログイン済みなら物件一覧へ移動する
export function GuestRoute({ children }) {
  const { session, loading } = useAuth();

  if (loading) {
    return <p className="status">読み込み中…</p>;
  }
  if (session) {
    return <Navigate to="/properties" replace />;
  }
  return children;
}

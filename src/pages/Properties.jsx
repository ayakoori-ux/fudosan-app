import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import PropertyForm from '../components/PropertyForm';
import {
  createProperty,
  deleteProperty,
  fetchProperties,
  updateProperty,
} from '../propertiesApi';

// 家賃を「¥185,000」の形式で表示する
const yen = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
});

// 物件一覧画面（ログイン後に表示）
export default function Properties() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // 編集中の物件の id（編集していなければ null）
  const [editingId, setEditingId] = useState(null);
  // 削除処理中の物件の id（ボタンの二重押し防止）
  const [deletingId, setDeletingId] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  // 画面を開いたときに Supabase から自分の物件を読み込む
  useEffect(() => {
    let ignore = false;
    fetchProperties()
      .then((data) => {
        if (!ignore) setProperties(data);
      })
      .catch((err) => {
        if (!ignore) setError(`物件を読み込めませんでした。（${err.message}）`);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    // 読み込み中に画面を離れた場合、結果を反映しない
    return () => {
      ignore = true;
    };
  }, []);

  // 新規登録：保存できたら一覧の先頭に追加する
  const handleCreate = async (values) => {
    const created = await createProperty(values);
    setProperties((prev) => [created, ...prev]);
  };

  // 編集：保存できたら一覧の該当する物件を置き換える
  const handleUpdate = async (id, values) => {
    const updated = await updateProperty(id, values);
    setProperties((prev) => prev.map((p) => (p.id === id ? updated : p)));
    setEditingId(null);
  };

  // 削除：確認してから削除し、一覧から取り除く
  const handleDelete = async (property) => {
    if (!window.confirm(`「${property.name}」を削除しますか？`)) return;
    setError('');
    setDeletingId(property.id);
    try {
      await deleteProperty(property.id);
      setProperties((prev) => prev.filter((p) => p.id !== property.id));
      if (editingId === property.id) setEditingId(null);
    } catch (err) {
      setError(`削除できませんでした。（${err.message}）`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    // ログアウト後はログイン画面へ
    navigate('/login', { replace: true });
  };

  return (
    <div className="page">
      <header className="header">
        <h1>
          物件一覧
          {/* 読み込みが終わったら登録件数を表示する */}
          {!loading && (
            <span className="count">（{properties.length}件）</span>
          )}
        </h1>
        <div className="header-user">
          <span className="user-email">{user?.email}</span>
          <button
            type="button"
            className="secondary"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            ログアウト
          </button>
        </div>
      </header>

      <main>
        <section className="panel" aria-labelledby="new-property-heading">
          <h2 id="new-property-heading">物件を登録</h2>
          <PropertyForm submitLabel="登録する" onSubmit={handleCreate} />
        </section>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="status">読み込み中…</p>
        ) : properties.length === 0 ? (
          <p className="status">まだ物件が登録されていません。</p>
        ) : (
          <ul className="cards">
            {properties.map((property) => (
              <li key={property.id} className="card">
                {editingId === property.id ? (
                  <>
                    <h2 className="card-name">物件を編集</h2>
                    <PropertyForm
                      initialValues={property}
                      submitLabel="保存する"
                      onSubmit={(values) => handleUpdate(property.id, values)}
                      onCancel={() => setEditingId(null)}
                    />
                  </>
                ) : (
                  <>
                    <h2 className="card-name">{property.name}</h2>
                    <dl className="card-details">
                      <div>
                        <dt>家賃</dt>
                        <dd className="card-rent">
                          {yen.format(property.rent)} / 月
                        </dd>
                      </div>
                      <div>
                        <dt>エリア</dt>
                        <dd>{property.area}</dd>
                      </div>
                      <div>
                        <dt>間取り</dt>
                        <dd>{property.layout}</dd>
                      </div>
                    </dl>
                    <div className="card-actions">
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setEditingId(property.id)}
                        aria-label={`${property.name}を編集`}
                      >
                        編集
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleDelete(property)}
                        disabled={deletingId === property.id}
                        aria-label={`${property.name}を削除`}
                      >
                        {deletingId === property.id ? '削除中…' : '削除'}
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

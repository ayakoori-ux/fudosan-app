import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { PROPERTIES } from '../data/properties';

// 家賃を「¥185,000」の形式で表示する
const yen = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
});

// 物件一覧画面（ログイン後に表示）
export default function Properties() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    // ログアウト後はログイン画面へ
    navigate('/login', { replace: true });
  };

  return (
    <div className="page">
      <header className="header">
        <h1>物件一覧</h1>
        <div className="header-user">
          <span className="user-email">{user?.email}</span>
          <button
            type="button"
            className="logout"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            ログアウト
          </button>
        </div>
      </header>

      <main>
        <ul className="cards">
          {PROPERTIES.map((property) => (
            <li key={property.id} className="card">
              <h2 className="card-name">{property.name}</h2>
              <dl className="card-details">
                <div>
                  <dt>家賃</dt>
                  <dd className="card-rent">{yen.format(property.rent)} / 月</dd>
                </div>
                <div>
                  <dt>エリア</dt>
                  <dd>{property.area}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

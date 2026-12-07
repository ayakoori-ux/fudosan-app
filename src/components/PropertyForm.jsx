import { useId, useState } from 'react';

const EMPTY = { name: '', rent: '', area: '', layout: '' };

// 入力内容をチェックし、問題があればメッセージを返す
export function validateProperty({ name, rent, area, layout }) {
  if (!name.trim()) return '物件名を入力してください。';
  if (!area.trim()) return 'エリア名を入力してください。';
  if (!layout.trim()) return '間取りを入力してください。';
  const rentNumber = Number(rent);
  if (rent === '' || !Number.isInteger(rentNumber) || rentNumber < 0) {
    return '家賃は0以上の整数（円）で入力してください。';
  }
  return '';
}

// 物件の登録・編集で共通に使うフォーム
// initialValues があれば編集、なければ新規登録として使う
export default function PropertyForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  // 同じ画面に複数のフォームがあっても label と input の対応がずれないように一意の id を作る
  const idPrefix = useId();
  const [values, setValues] = useState(() =>
    initialValues
      ? { ...initialValues, rent: String(initialValues.rent) }
      : EMPTY,
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const message = validateProperty(values);
    if (message) {
      setError(message);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onSubmit(values);
      // 新規登録の場合は、続けて入力できるようにフォームを空にする
      if (!initialValues) setValues(EMPTY);
    } catch (err) {
      setError(`保存できませんでした。（${err.message}）`);
    } finally {
      setSubmitting(false);
    }
  };

  // 入力欄1つ分（ラベルと入力欄を関連付ける）
  const field = (name, label, props = {}) => (
    <div className="form-field">
      <label htmlFor={`${idPrefix}-${name}`}>{label}</label>
      <input
        id={`${idPrefix}-${name}`}
        name={name}
        value={values[name]}
        onChange={handleChange}
        required
        {...props}
      />
    </div>
  );

  return (
    <form className="property-form" onSubmit={handleSubmit} noValidate>
      {field('name', '物件名', { maxLength: 100 })}
      {field('rent', '家賃（円）', {
        type: 'number',
        min: 0,
        step: 1,
        inputMode: 'numeric',
      })}
      {field('area', 'エリア名', { maxLength: 100 })}
      {field('layout', '間取り', { maxLength: 20, placeholder: '例：1LDK' })}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? '保存中…' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}

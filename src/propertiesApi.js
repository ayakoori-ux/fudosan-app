import { supabase } from './supabaseClient';

// 物件テーブルの CRUD 操作
// どの行を操作できるかは Supabase 側の RLS で「自分の物件だけ」に制限されている

const TABLE = 'properties';
const COLUMNS = 'id, name, rent, area, layout, created_at';

// 画面のフォーム値を、テーブルに保存する形に整える
function toRow({ name, rent, area, layout }) {
  return {
    name: name.trim(),
    rent: Number(rent),
    area: area.trim(),
    layout: layout.trim(),
  };
}

// 一覧取得（SELECT）。新しく登録した順
export async function fetchProperties() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// 新規登録（INSERT）。user_id はデータベース側で自動的にログインユーザーになる
export async function createProperty(values) {
  const { data, error } = await supabase
    .from(TABLE)
    .insert(toRow(values))
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

// 編集（UPDATE）
export async function updateProperty(id, values) {
  const { data, error } = await supabase
    .from(TABLE)
    .update(toRow(values))
    .eq('id', id)
    .select(COLUMNS)
    .single();
  if (error) throw error;
  return data;
}

// 削除（DELETE）
export async function deleteProperty(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);
  if (error) throw error;
}

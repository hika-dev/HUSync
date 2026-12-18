# HUSync の React 入門

まず [HomePage.jsx](../frontend/src/pages/HomePage.jsx) を開き、仮の質問一覧を `map` で表示する部分をたどります。ブラウザに表示する部品をコンポーネントと呼びます。React は現在の状態をもとに JSX を評価し、状態が変わった箇所を画面に反映します。

## JSX、コンポーネント、props

```jsx
export default function CategoryList({ categories }) {
  return (
    <ul className="category-list">
      {categories.map((category) => <li key={category.id}>{category.name}</li>)}
    </ul>
  );
}
```

- コンポーネント名は大文字で始めます。JSX は HTML に似ていますが、CSS クラスには `className` を使います。複数要素をまとめるだけなら `<>…</>` が使えます。
- `{ }` の中で JavaScript の式を評価できます。`map` はデータの配列から要素の配列を作ります。`key` に DB の ID を使うと、並び順が変わっても同じ項目を識別できます。
- 親は `<CategoryList categories={categories} />` として値を渡します。受け取った `categories` が props です。props は読み取り専用として扱います。
- `export default` は `import CategoryList from "./CategoryList"`。名前付きの `export function getCategories` は `import { getCategories } from "../api/questions"` で読み込みます。

## useState とフォーム

例えば、質問の本文を管理する小さなフォームは次のように書けます。`onSubmitQuestion` は親が渡す非同期関数です。実際の質問投稿ではタイトルやカテゴリも集めて API 設計の形式に合わせます。

```jsx
import { useState } from "react";

export default function QuestionBodyForm({ onSubmitQuestion }) {
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSubmitQuestion(body.trim());
    } catch {
      setError("保存できませんでした。入力内容を確認してください。");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="question-body">質問本文</label>
      <textarea id="question-body" value={body} onChange={(event) => setBody(event.target.value)} required />
      <button disabled={saving || !body.trim()}>{saving ? "保存中…" : "保存"}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

`useState` は現在の値と更新用関数を返します。`setBody` を呼ぶと新しい値で再描画され、`value` が入力欄に反映されます。`onChange` や `onSubmit` には関数を渡します。`preventDefault()` はブラウザ標準のフォーム送信によるページ再読み込みを止めます。`error && …` はエラーがあるときだけ表示し、`条件 ? A : B` は2つの表示を選びます。

## useEffect と読み込み

ホームの仮質問一覧は、入力された条件からその場で結果を計算します。実際にAPIから読み込む処理の例は [AuthContext.jsx](../frontend/src/contexts/AuthContext.jsx) です。そこで使う `useEffect` は、画面が使う認証状態を取得します。例えば質問IDが変わるたびに取り直す詳細画面では `[id]` を指定します。Effect が返す関数で `AbortController` を中断し、ページを離れた後に古い結果が状態を上書きするのを防ぎます。開発時の StrictMode ではセットアップと後片付けが追加実行される場合があります。

`loading` が true の間は「読み込み中」、失敗時はエラー、成功時は一覧または空の案内を表示します。送信のようなユーザー操作はイベントハンドラに書きます。Hooks はコンポーネントの先頭で呼びます。

## async / await、fetch、JSON

`async` 関数は Promise を返し、`await` でその結果を待ちます。HTTP 通信は [client.js](../frontend/src/api/client.js) の `request` が扱います。

1. `fetch` に URL とオプションを渡します。JSON を送る場合は `JSON.stringify` でオブジェクトを文字列にして `Content-Type: application/json` を付けます。
2. `await response.json()` で受け取った JSON を JavaScript の配列・オブジェクトなどに変換します。204 は本文がないため先に処理します。
3. 404 などの HTTP ステータスでも `fetch` はレスポンスを返すため、`response.ok` を確認し、失敗を `ApiError` にします。
4. 例えば `api/questions.js` の `getCategories` は対象のURLを知っています。画面側で、いつ取得し、どの状態や表示に反映するかを決めます。

## ページ遷移と CSS

[App.jsx](../frontend/src/App.jsx) で URL とコンポーネントを結び付けます。`<Link to="/questions/new">質問する</Link>` で遷移し、例えば `/questions/42` では `useParams().id` に文字列 `"42"` が入ります。質問保存後の詳細画面遷移は `useNavigate()` を使えます。P09の設定保存後はページを移動せず結果を表示します。

[app.css](../frontend/src/styles/app.css) は `main.jsx` から読み込みます。JSX の `className="panel"` と CSS の `.panel` が対応します。特定画面のスタイルが増えたら `styles/` に画面別CSSを置き、そのページから読み込み、画面のクラス名で範囲を絞ります。

最初の練習では、ホームの質問カードがどこで `map` から呼ばれ、0件の場合にどの表示へ切り替わるかをたどってみてください。

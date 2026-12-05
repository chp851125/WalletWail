interface Props {
  error: string | null
  onRetry: () => void
}

export function LoadScreen({ error, onRetry }: Props) {
  return (
    <main className="page">
      <h1>WalletWail（錢包哭哭庫）</h1>
      {error === null ? (
        <p role="status">載入中…</p>
      ) : (
        <>
          <p className="error-text" role="alert">載入失敗：{error}</p>
          <p>可能原因：</p>
          <ul>
            <li>網路連線不穩，或資料檔不存在</li>
            <li>檔案格式錯誤（games.tsv 需為 20 欄的 Tab 分隔檔，meta.json 需為有效的 JSON）</li>
          </ul>
          <button type="button" className="primary" onClick={onRetry}>重試</button>
        </>
      )}
    </main>
  )
}

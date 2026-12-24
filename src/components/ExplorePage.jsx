import { useState } from "react";
import { MagnifyingGlass, Compass } from "@phosphor-icons/react";

const SUGGESTIONS = ["東京", "京都", "大阪", "北海道", "沖繩", "名古屋"];

// 景點／餐廳／飯店三個探索頁共用的殼：搜尋列 + 建議地區 + 結果區。
// comingSoon 為 true 時（餐廳、飯店還沒有資料庫）不會真的打 API，只顯示敬請期待訊息。
function ExplorePage({ title, subtitle, comingSoon, onSearch, renderItem }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchedOnce, setSearchedOnce] = useState(false);

  async function runSearch(city) {
    if (!city.trim() || comingSoon) return;
    setLoading(true);
    setError(null);
    setSearchedOnce(true);
    try {
      const data = await onSearch(city.trim());
      setResults(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runSearch(query);
  }

  function handleChip(city) {
    setQuery(city);
    runSearch(city);
  }

  return (
    <div className="page">
      <section className="explore-hero">
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>

        <form className="search-bar" onSubmit={handleSubmit}>
          <MagnifyingGlass size={18} />
          <input
            placeholder="想去哪玩？輸入地區名稱，例如：京都"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            搜尋
          </button>
        </form>

        <div className="chip-row">
          {SUGGESTIONS.map((city) => (
            <button key={city} type="button" className="chip" onClick={() => handleChip(city)}>
              {city}
            </button>
          ))}
        </div>
      </section>

      {comingSoon && searchedOnce === false && query === "" && (
        <div className="empty-state">
          <Compass size={40} />
          <p>資料庫建置中，敬請期待</p>
        </div>
      )}

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted" style={{ marginTop: 24 }}>搜尋中...</p>}

      {comingSoon && searchedOnce && (
        <div className="empty-state">
          <Compass size={40} />
          <p>「{query}」的資料還在整理中，敬請期待！</p>
        </div>
      )}

      {!comingSoon && !loading && results !== null && results.length === 0 && (
        <div className="empty-state">
          <Compass size={40} />
          <p>找不到「{query}」附近的結果，換個地區試試？</p>
        </div>
      )}

      {!comingSoon && !loading && results !== null && results.length > 0 && (
        <div className="explore-results">{results.map(renderItem)}</div>
      )}

      {!comingSoon && !searchedOnce && (
        <div className="empty-state">
          <Compass size={40} />
          <p>輸入地區名稱，開始探索！</p>
        </div>
      )}
    </div>
  );
}

export default ExplorePage;

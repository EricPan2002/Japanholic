import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarBlank, MapPin, ForkKnife, Bed, ArrowRight } from "@phosphor-icons/react";
import { api } from "../api";

const QUICK_LINKS = [
  { to: "/trips", icon: CalendarBlank, title: "行程規劃", desc: "建立並管理你的旅程" },
  { to: "/places", icon: MapPin, title: "景點探索", desc: "神社、樂園、私房景點" },
  { to: "/restaurants", icon: ForkKnife, title: "餐廳探索", desc: "在地美食與名店" },
  { to: "/hotels", icon: Bed, title: "住宿探索", desc: "找到今晚落腳的地方" },
];

function HomePage() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    api
      .getTrips()
      .then(() => setStatus("已連線"))
      .catch(() => setStatus("連線失敗"));
  }, []);

  return (
    <div className="page">
      <section className="home-hero">
        <h1>把每一段日本旅程，寫進你的旅遊規劃</h1>
        <p>從京都的神社到北海道的雪景，一頁一頁記錄行程、預算與訂位狀態。</p>
        <Link className="btn btn-primary" to="/trips">
          開始規劃行程
          <ArrowRight size={18} weight="bold" />
        </Link>
        <p className="home-status muted">後端狀態：{status ?? "檢查中..."}</p>
      </section>

      <section className="home-grid">
        {QUICK_LINKS.map(({ to, icon: Icon, title, desc }) => (
          <Link key={to} to={to} className="home-card">
            <span className="home-card-icon">
              <Icon size={20} weight="bold" />
            </span>
            <strong>{title}</strong>
            <span>{desc}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}

export default HomePage;

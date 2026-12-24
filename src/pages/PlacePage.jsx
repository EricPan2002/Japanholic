import { MapPin, Ticket } from "@phosphor-icons/react";
import { api } from "../api";
import ExplorePage from "../components/ExplorePage";

const CATEGORY_LABEL = {
  SHRINE: "神社",
  TEMPLE: "寺廟",
  THEME_PARK: "主題樂園",
  MUSEUM: "博物館",
  SHOPPING: "購物",
  SCENIC_SPOT: "景觀勝地",
  RESTAURANT: "餐廳",
  HOTEL: "飯店",
};

const SPIRITUAL = new Set(["SHRINE", "TEMPLE"]);

function PlacePage() {
  return (
    <ExplorePage
      title="景點探索"
      subtitle="從神社寺廟到主題樂園，找出這一站該去哪裡走走。"
      onSearch={(city) => api.getPlaces(city)}
      renderItem={(place) => (
        <div key={place.id} className="place-card">
          <div className="place-card-top">
            <strong>{place.name}</strong>
            <span className={`item-category${SPIRITUAL.has(place.category) ? " is-spiritual" : ""}`}>
              {CATEGORY_LABEL[place.category] || place.category}
            </span>
          </div>
          <span className="place-card-city">
            <MapPin size={14} />
            {place.city}
          </span>
          <div className="place-card-meta">
            <span>
              <Ticket size={12} style={{ marginRight: 4, verticalAlign: -1 }} />
              {place.ticketRequired ? "需要門票" : "免門票"}
            </span>
          </div>
        </div>
      )}
    />
  );
}

export default PlacePage;

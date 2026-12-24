import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { CaretLeft, CaretRight, Plus, Trash, CalendarBlank } from "@phosphor-icons/react";
import { api } from "../api";
import Modal from "../components/Modal";

const CATEGORY_LABEL = {
  ATTRACTION: "景點",
  RESTAURANT: "餐廳",
  HOTEL: "飯店",
  TRANSPORT: "交通",
  OTHER: "其他",
};

const BOOKING_LABEL = {
  NOT_NEEDED: "不需要預約",
  PENDING: "待確認",
  CONFIRMED: "已確認",
};

// 產生 [startDate, ..., endDate] 之間每一天的日期字串（YYYY-MM-DD）
function buildDayList(startDate, endDate) {
  const days = [];
  const cursor = new Date(startDate);
  const end = new Date(endDate);

  while (cursor <= end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

// 沒有填時間的項目排到最後面，其餘依 "HH:mm" 字串排序即可
function sortByTime(items) {
  return [...items].sort((a, b) =>
    (a.startTime || "99:99").localeCompare(b.startTime || "99:99")
  );
}

const EMPTY_ITEM_FORM = {
  title: "",
  category: "ATTRACTION",
  startTime: "",
  endTime: "",
  cost: "",
  note: "",
};

function TripDetailPage() {
  const { id } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(0);
  const [itemModalDay, setItemModalDay] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM_FORM);
  const [submitting, setSubmitting] = useState(false);
  const carouselRef = useRef(null);

  useEffect(() => {
    loadTrip();
  }, [id]);

  function loadTrip() {
    setLoading(true);
    api
      .getTrip(id)
      .then((data) => {
        setTrip(data);
        setError(null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  function scrollToDay(index) {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
    setActiveDay(index);
  }

  function handleCarouselScroll() {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const index = Math.round(el.scrollLeft / el.clientWidth);
    setActiveDay((current) => (current === index ? current : index));
  }

  if (loading) return <p className="page">載入中...</p>;
  if (error) return <p className="page error">{error}</p>;
  if (!trip) return null;

  const days = buildDayList(trip.startDate, trip.endDate);

  const itemsByDay = {};
  for (const day of days) itemsByDay[day] = [];
  for (const item of trip.items) {
    const day = item.date.slice(0, 10);
    if (!itemsByDay[day]) itemsByDay[day] = [];
    itemsByDay[day].push(item);
  }
  for (const day of days) itemsByDay[day] = sortByTime(itemsByDay[day]);

  const totalCost = trip.items.reduce((sum, item) => sum + item.cost, 0);

  async function handleAddItem(e) {
    e.preventDefault();
    if (!itemModalDay || !itemForm.title) return;

    const order = (itemsByDay[itemModalDay] || []).length;

    setSubmitting(true);
    try {
      await api.createItem(trip.id, {
        ...itemForm,
        date: itemModalDay,
        order,
        cost: itemForm.cost === "" ? 0 : Number(itemForm.cost),
      });
      setItemForm(EMPTY_ITEM_FORM);
      setItemModalDay(null);
      loadTrip();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBookingChange(item, bookingStatus) {
    try {
      await api.updateItem(item.id, { bookingStatus });
      loadTrip();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteItem(itemId) {
    try {
      await api.deleteItem(itemId);
      loadTrip();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <Link to="/trips" className="back-link">
        <CaretLeft size={14} weight="bold" /> 回行程列表
      </Link>

      <div className="trip-detail-head">
        <div>
          <h1>{trip.title}</h1>
          <span className="trip-detail-dates">
            <CalendarBlank size={14} />
            {trip.startDate.slice(0, 10)} ～ {trip.endDate.slice(0, 10)}
          </span>
        </div>
        <div className="trip-total-chip">
          <span>總花費</span>
          <strong>¥{totalCost.toLocaleString()}</strong>
        </div>
      </div>

      {days.length > 1 && (
        <div className="day-tabs">
          {days.map((day, index) => (
            <button
              key={day}
              type="button"
              className={`day-tab${activeDay === index ? " is-active" : ""}`}
              onClick={() => scrollToDay(index)}
            >
              Day {index + 1}
            </button>
          ))}
        </div>
      )}

      <div className="day-carousel-wrap">
        {days.length > 1 && (
          <button
            type="button"
            className="day-nav-btn day-nav-prev"
            onClick={() => scrollToDay(Math.max(0, activeDay - 1))}
            disabled={activeDay === 0}
            aria-label="前一天"
          >
            <CaretLeft size={18} weight="bold" />
          </button>
        )}

        <div className="day-carousel" ref={carouselRef} onScroll={handleCarouselScroll}>
          {days.map((day, index) => (
            <section key={day} className="day-panel">
              <div className="day-panel-head">
                <h2>
                  Day {index + 1} <span className="day-date">{day}</span>
                </h2>
                <span className="day-subtotal">
                  小計 ¥{itemsByDay[day].reduce((sum, item) => sum + item.cost, 0).toLocaleString()}
                </span>
              </div>

              {itemsByDay[day].length === 0 && (
                <p className="muted">這天還沒有安排行程</p>
              )}

              <ul className="item-list">
                {itemsByDay[day].map((item) => (
                  <li key={item.id} className="item-card">
                    <div className="item-main">
                      <span className="item-time">
                        {item.startTime || "--:--"}
                        {item.endTime ? ` - ${item.endTime}` : ""}
                      </span>
                      <span className="item-category">{CATEGORY_LABEL[item.category]}</span>
                      <strong>{item.title}</strong>
                      <span className="item-cost">¥{item.cost.toLocaleString()}</span>
                    </div>

                    {item.note && <p className="item-note">{item.note}</p>}

                    <div className="item-actions">
                      <select
                        value={item.bookingStatus}
                        onChange={(e) => handleBookingChange(item, e.target.value)}
                      >
                        {Object.entries(BOOKING_LABEL).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="icon-button item-delete"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label="刪除項目"
                      >
                        <Trash size={16} weight="bold" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className="day-add-btn"
                onClick={() => setItemModalDay(day)}
              >
                <Plus size={16} weight="bold" />
                新增這天的行程
              </button>
            </section>
          ))}
        </div>

        {days.length > 1 && (
          <button
            type="button"
            className="day-nav-btn day-nav-next"
            onClick={() => scrollToDay(Math.min(days.length - 1, activeDay + 1))}
            disabled={activeDay === days.length - 1}
            aria-label="下一天"
          >
            <CaretRight size={18} weight="bold" />
          </button>
        )}
      </div>

      {itemModalDay && (
        <Modal
          title={`新增行程項目・${itemModalDay}`}
          onClose={() => {
            setItemModalDay(null);
            setItemForm(EMPTY_ITEM_FORM);
          }}
        >
          <form className="modal-body" onSubmit={handleAddItem}>
            <div className="form-field">
              <label htmlFor="item-title">名稱</label>
              <input
                id="item-title"
                placeholder="例如：清水寺"
                value={itemForm.title}
                onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })}
                required
              />
            </div>

            <div className="form-field">
              <label htmlFor="item-category">類別</label>
              <select
                id="item-category"
                value={itemForm.category}
                onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
              >
                {Object.entries(CATEGORY_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="item-start">開始時間</label>
                <input
                  id="item-start"
                  type="time"
                  value={itemForm.startTime}
                  onChange={(e) => setItemForm({ ...itemForm, startTime: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="item-end">結束時間</label>
                <input
                  id="item-end"
                  type="time"
                  value={itemForm.endTime}
                  onChange={(e) => setItemForm({ ...itemForm, endTime: e.target.value })}
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="item-cost">花費 (¥)</label>
              <input
                id="item-cost"
                type="number"
                min="0"
                placeholder="0"
                value={itemForm.cost}
                onChange={(e) => setItemForm({ ...itemForm, cost: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label htmlFor="item-note">備註</label>
              <input
                id="item-note"
                placeholder="訂位電話、注意事項..."
                value={itemForm.note}
                onChange={(e) => setItemForm({ ...itemForm, note: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? "新增中..." : "新增"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default TripDetailPage;

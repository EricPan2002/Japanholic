import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, CalendarBlank, Trash, Notebook } from "@phosphor-icons/react";
import { api } from "../api";
import Modal from "../components/Modal";
import ImageDropField from "../components/ImageDropField";

const EMPTY_FORM = { title: "", startDate: "", endDate: "", coverImage: "" };

function TripListPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTrips();
  }, []);

  function loadTrips() {
    setLoading(true);
    api
      .getTrips()
      .then(setTrips)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title || !form.startDate || !form.endDate) return;

    setSubmitting(true);
    try {
      await api.createTrip(form);
      setForm(EMPTY_FORM);
      setModalOpen(false);
      loadTrips();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(e, id) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("確定要刪除這個行程嗎？底下的行程項目也會一起被刪除。")) return;
    try {
      await api.deleteTrip(id);
      loadTrips();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="trip-toolbar">
        <h1>我的行程</h1>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && <p className="muted">載入中...</p>}

      {!loading && trips.length === 0 && (
        <div className="empty-state">
          <Notebook size={40} />
          <p>還沒有行程，按右下角的「＋」新增一個吧！</p>
        </div>
      )}

      <div className="trip-grid">
        {trips.map((trip) => (
          <Link key={trip.id} to={`/trips/${trip.id}`} className="trip-card">
            <button
              type="button"
              className="icon-button trip-card-delete"
              onClick={(e) => handleDelete(e, trip.id)}
              aria-label="刪除行程"
            >
              <Trash size={16} weight="bold" />
            </button>

            {trip.coverImage ? (
              <img src={trip.coverImage} alt="" className="trip-card-image" />
            ) : (
              <div className="trip-card-image-placeholder">
                <CalendarBlank size={32} />
              </div>
            )}

            <div className="trip-card-body">
              <strong>{trip.title}</strong>
              <span className="trip-card-dates">
                <CalendarBlank size={14} />
                {trip.startDate.slice(0, 10)} ～ {trip.endDate.slice(0, 10)}
              </span>
              <div className="trip-card-meta">
                <span>{trip._count.items} 個行程項目</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <button
        type="button"
        className="fab"
        onClick={() => setModalOpen(true)}
        aria-label="新增行程"
      >
        <Plus size={26} weight="bold" />
      </button>

      {modalOpen && (
        <Modal title="新增行程" onClose={() => setModalOpen(false)}>
          <form className="modal-body" onSubmit={handleCreate}>
            <ImageDropField
              value={form.coverImage}
              onChange={(coverImage) => setForm({ ...form, coverImage })}
            />

            <div className="form-field">
              <label htmlFor="trip-title">行程名稱</label>
              <input
                id="trip-title"
                placeholder="例如：東京五日遊"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="trip-start">出發日</label>
                <input
                  id="trip-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor="trip-end">回程日</label>
                <input
                  id="trip-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? "建立中..." : "建立行程"}
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default TripListPage;

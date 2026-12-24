// 把所有 fetch API 呼叫集中在這裡的理由：
// 1. base URL 用環境變數設定，不寫死在每個元件裡（開發/正式環境可以指到不同後端）
// 2. 錯誤處理（例如 res.ok 檢查）只需要寫一次
// 3. 之後如果要加共用的 header（例如 token），只要改這裡

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `API 錯誤 (${res.status})`);
  }

  // 204 No Content 沒有 body 可以解析
  if (res.status === 204) return null;

  return res.json();
}

export const api = {
  // ---- Place ----
  getPlaces: (city) =>
    request(city ? `/api/places?city=${encodeURIComponent(city)}` : "/api/places"),

  // ---- Trip ----
  getTrips: () => request("/api/trips"),
  getTrip: (id) => request(`/api/trips/${id}`),
  createTrip: (data) =>
    request("/api/trips", { method: "POST", body: JSON.stringify(data) }),
  deleteTrip: (id) => request(`/api/trips/${id}`, { method: "DELETE" }),

  // ---- ItineraryItem ----
  createItem: (tripId, data) =>
    request(`/api/trips/${tripId}/items`, {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateItem: (id, data) =>
    request(`/api/items/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteItem: (id) => request(`/api/items/${id}`, { method: "DELETE" }),
};

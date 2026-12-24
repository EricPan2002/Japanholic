// 行程(Trip)與行程項目(ItineraryItem)的路由
// 拆成獨立檔案而不是全部塞在 app.js，是為了讓 app.js 只負責「組裝」
// (掛 middleware、掛 router)，實際的商業邏輯放在這裡，方便之後測試/維護。

import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

// ---------- Trip ----------

// GET /api/trips - 取得所有行程(列表頁用，不需要帶出每個 item 的細節)
router.get("/trips", async (req, res) => {
  try {
    const trips = await prisma.trip.findMany({
      orderBy: { startDate: "asc" },
      include: {
        _count: { select: { items: true } }, // 只帶項目數量，列表頁夠用就好
      },
    });
    res.json(trips);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch trips." });
  }
});

// POST /api/trips - 建立新行程
router.post("/trips", async (req, res) => {
  try {
    const { title, startDate, endDate, coverImage } = req.body;

    if (!title || !startDate || !endDate) {
      return res
        .status(400)
        .json({ message: "title, startDate, endDate 為必填。" });
    }

    const trip = await prisma.trip.create({
      data: {
        title,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        coverImage: coverImage || null,
      },
    });

    res.status(201).json(trip);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create trip." });
  }
});

// GET /api/trips/:id - 取得單一行程「連同底下所有行程項目」
// 這支是行程規劃頁的主要資料來源，一次把整個行程撈回來，
// 分天分組、算花費都交給前端做（資料量小，不值得為此多開後端 API）。
router.get("/trips/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    const trip = await prisma.trip.findUnique({
      where: { id },
      include: {
        items: {
          orderBy: [{ date: "asc" }, { order: "asc" }],
        },
      },
    });

    if (!trip) {
      return res.status(404).json({ message: "Trip not found." });
    }

    res.json(trip);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch trip." });
  }
});

// DELETE /api/trips/:id - 刪除行程(schema 設定 onDelete: Cascade，底下項目會一起刪除)
router.delete("/trips/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.trip.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete trip." });
  }
});

// ---------- ItineraryItem ----------

// POST /api/trips/:id/items - 在某個行程底下新增一個行程項目
// 新增一定要知道「掛在哪個 trip 底下」，所以路徑上帶 tripId。
router.post("/trips/:id/items", async (req, res) => {
  try {
    const tripId = Number(req.params.id);
    const {
      date,
      order,
      title,
      category,
      startTime,
      endTime,
      cost,
      note,
      bookingStatus,
      bookingNote,
    } = req.body;

    if (!date || !title || !category) {
      return res
        .status(400)
        .json({ message: "date, title, category 為必填。" });
    }

    const item = await prisma.itineraryItem.create({
      data: {
        tripId,
        date: new Date(date),
        order: order ?? 0,
        title,
        category,
        startTime,
        endTime,
        cost: cost ?? 0,
        note,
        bookingStatus: bookingStatus ?? "NOT_NEEDED",
        bookingNote,
      },
    });

    res.status(201).json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create itinerary item." });
  }
});

// PUT /api/items/:id - 更新行程項目(例如把預約狀態從 PENDING 改成 CONFIRMED)
// item 已經有自己的 id，更新/刪除就不需要再多帶 tripId 了。
router.put("/items/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const {
      date,
      order,
      title,
      category,
      startTime,
      endTime,
      cost,
      note,
      bookingStatus,
      bookingNote,
    } = req.body;

    const item = await prisma.itineraryItem.update({
      where: { id },
      data: {
        ...(date !== undefined && { date: new Date(date) }),
        ...(order !== undefined && { order }),
        ...(title !== undefined && { title }),
        ...(category !== undefined && { category }),
        ...(startTime !== undefined && { startTime }),
        ...(endTime !== undefined && { endTime }),
        ...(cost !== undefined && { cost }),
        ...(note !== undefined && { note }),
        ...(bookingStatus !== undefined && { bookingStatus }),
        ...(bookingNote !== undefined && { bookingNote }),
      },
    });

    res.json(item);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update itinerary item." });
  }
});

// DELETE /api/items/:id - 刪除單一行程項目
router.delete("/items/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.itineraryItem.delete({ where: { id } });
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete itinerary item." });
  }
});

export default router;

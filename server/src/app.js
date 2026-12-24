// 用於建立Express和設定Middleware、Routes
// 即Express本身

import express from "express";
import prisma from "./lib/prisma.js";
import cors from "cors";
import tripsRouter from "./routes/trips.js";

const app = express();

app.use(cors());        //所有API都允許跨來源存取
app.use(express.json());

// 測試首頁
app.get("/", (req, res) => {
  res.send("Hello Express!");
});

// 測試 API
app.get("/api/test", (req, res) => {
  res.json({
    message: "Server Connected!"
  });
});

// ?city= 讓「探索」頁可以用地區名稱搜尋（不分大小寫、部分比對）
app.get("/api/places", async (req, res) => {
  try {
    const { city } = req.query;

    const places = await prisma.place.findMany({
      where: city ? { city: { contains: city, mode: "insensitive" } } : undefined,
    });

    res.json(places);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch places."
    });
  }
});

app.use("/api", tripsRouter);

export default app;
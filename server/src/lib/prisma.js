import { PrismaClient } from "../generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma 7 的 "prisma-client" generator 是 Rust-free 架構，
// 不再內建原生的資料庫連線引擎，所以要自己傳一個 driver adapter
// 告訴 Prisma「實際連線交給哪個 JS driver 處理」。
// 這裡用 @prisma/adapter-pg 包住 node-postgres (pg)，對應 datasource 是 postgresql。
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

const prisma = new PrismaClient({ adapter });

export default prisma;
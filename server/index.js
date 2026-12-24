// 一定要放在最上面：這行要在 import app.js（它會連帶載入 prisma.js）之前執行，
// 否則 prisma.js 裡讀 process.env.DATABASE_URL 時會拿到 undefined。
import "dotenv/config";
import app from "./src/app.js";
     
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
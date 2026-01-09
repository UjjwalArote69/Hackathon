import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

const start = async () => {
  await connectDB();
  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(
      `Disaster backend running on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
  });
};

start().catch((err) => {
  console.error("Server start error:", err);
  process.exit(1);
});

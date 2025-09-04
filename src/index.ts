import { config } from "dotenv";
import app from "./app";
import { createServer } from "http";
import { SocketService } from "./websockets";
config();
const init = async () => {
  try {
    // await initializeRedis();
    console.log("App services initialized");
    const server = createServer(app);
    const PORT = 5000;
    new SocketService(server).registerEvents();
    server.listen(PORT, () => console.log("Server open at PORT", PORT));
  } catch (error) {
    console.log(error);
    throw error;
  }
};
init().catch((err) => {
  process.exit(1);
});

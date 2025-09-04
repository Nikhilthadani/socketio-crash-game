import express, { Request, Response } from "express";

import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import cors from "cors";
import pinoHttp from "pino-http";

const app = express();
const APP_VERSION = "v1";
const basePath = "/api/" + APP_VERSION + "/aggregator";
const PUBLIC_PATH = path.join(process.cwd(), "public");

// app.use(helmet()); --- TODO: Enable on PROD MACHINE
app.use(cors({ origin: "*" }));
app.options("*", cors());
app.use(express.static(PUBLIC_PATH || "public"));
app.use(express.json());

app.use(morgan("combined"));

//@ts-ignore
//@ts-ignore
app.use("*", (req: Request, res: Response) => {
  return res.status(404).json({ message: "Notfonund" });
});
//@ts-ignore
app.use((err, req, res, next) => {
  console.log(err);
  req;
  res;
  next;
  return res.send("Error");
});
export default app;

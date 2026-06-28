import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import hpp from "hpp";


export const securityMiddleware = [
  helmet(),

  cors({
    origin: [
      "http://localhost:5173",
      "https://bank.azsa.com",
    ],
    credentials: true,
  }),

  compression(),

  hpp(),

  
];
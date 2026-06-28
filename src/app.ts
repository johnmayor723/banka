import express from "express";
import { securityMiddleware } from "./middleware/security.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";



const app = express();

app.use(express.json());



securityMiddleware.forEach((middleware) => {
  app.use(middleware);
});

app.use("/api/v1/auth", authRoutes);

export default app;

/**
 * import express from "express";

import { securityMiddleware } from "./middleware/security.middleware.js";
import { requestIdMiddleware } from "./middleware/request-id.middleware.js";
import { authMiddleware } from "./middleware/auth.middleware.js";
import { idempotencyMiddleware } from "./middleware/idempotency.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";
import transferRoutes from "./modules/transfers/transfer.routes.js";
import withdrawalRoutes from "./modules/withdrawals/withdrawal.routes.js";

const app = express();

// Parse JSON
app.use(express.json());

// Request ID
app.use(requestIdMiddleware);

// Security middleware
securityMiddleware.forEach((middleware) => {
  app.use(middleware);
});

// Public routes
app.use("/api/v1/auth", authRoutes);

// Protected routes
app.use(
  "/api/v1/transfers",
  authMiddleware,
  idempotencyMiddleware,
  transferRoutes
);

app.use(
  "/api/v1/withdrawals",
  authMiddleware,
  idempotencyMiddleware,
  withdrawalRoutes
);

export default app;
 */
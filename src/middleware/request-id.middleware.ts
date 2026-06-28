import { v4 as uuid } from "uuid";

export const requestIdMiddleware = (
  req: any,
  res: any,
  next: any
) => {
  const requestId = uuid();

  req.requestId = requestId;

  res.setHeader(
    "x-request-id",
    requestId
  );

  next();
};
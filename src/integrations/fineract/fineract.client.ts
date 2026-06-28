import axios from "axios";

export const fineractClient = axios.create({
  baseURL: process.env.FINERACT_BASE_URL,
  timeout: 30000,
  headers: {
    "Fineract-Platform-TenantId":
      process.env.FINERACT_TENANT,
  },
});
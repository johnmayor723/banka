import { authenticateFineract } from "./fineract.auth.js";
import { fineractClient } from "./fineract.client.js";

export async function getClient(
  clientId: number
) {
  const token =
    await authenticateFineract();

  const response =
    await fineractClient.get(
      `/clients/${clientId}`,
      {
        headers: {
          Authorization: `Basic ${token}`,
        },
      }
    );

  return response.data;
}
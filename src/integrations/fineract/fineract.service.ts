import { fineractClient } from "./fineract.client.js";

let authToken: string | null = null;

export async function authenticateFineract() {
  if (authToken) {
    return authToken;
  }

  const response = await fineractClient.post(
    "/authentication",
    {},
    {
      params: {
        username: process.env.FINERACT_USERNAME,
        password: process.env.FINERACT_PASSWORD,
      },
    }
  );

  authToken =
    response.data.base64EncodedAuthenticationKey;

  return authToken;
}
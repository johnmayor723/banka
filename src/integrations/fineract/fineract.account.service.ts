import { authenticateFineract } from "./fineract.service.js";
import { fineractClient } from "./fineract.client.js";

export async function findSavingsAccount(
  accountNumber: string
) {
  const token =
    await authenticateFineract();

  const response =
    await fineractClient.get(
      "/savingsaccounts",
      {
        params: {
          accountNo: accountNumber,
        },
        headers: {
          Authorization: `Basic ${token}`,
        },
      }
    );

  const accounts =
    response.data.pageItems || [];

  return accounts[0] || null;
}
export async function getClientFromAccount(
  accountNumber: string
) {
  const account =
    await findSavingsAccount(
      accountNumber
    );

  if (!account) {
    return null;
  }

  const token =
    await authenticateFineract();

  const response =
    await fineractClient.get(
      `/clients/${account.clientId}`,
      {
        headers: {
          Authorization: `Basic ${token}`,
        },
      }
    );

  return {
    client: response.data,
    account,
  };
}
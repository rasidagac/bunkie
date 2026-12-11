import { revalidatePath } from "next/cache";

export function revalidateHouse(groupId: string, expenseId?: string) {
  const house = `/groups/${groupId}`;
  revalidatePath(house);
  revalidatePath(`${house}/expenses`);
  if (expenseId) revalidatePath(`${house}/expenses/${expenseId}`);
}

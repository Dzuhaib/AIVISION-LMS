import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { HeaderClient } from "./header-client";

export async function SiteHeader() {
  const user = await getSessionUser();
  let unread = 0;
  if (user) {
    const row = getDb()
      .prepare("SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND read = 0")
      .get(user.id) as { count: number };
    unread = row.count;
  }
  return <HeaderClient user={user} initialUnread={unread} />;
}

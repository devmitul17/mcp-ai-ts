import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";
import { users } from "./users.schema";
import { chats } from "./chats.schema";

export const messages = pgTable("messages", {
  id: uuid().primaryKey().notNull(),
  chatId: uuid("chat_id")
    .notNull()
    .references(() => chats.id),
  role: text().notNull(),
  content: text().notNull(),
  createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
});

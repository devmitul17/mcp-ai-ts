import { pgTable, text, uuid, timestamp, integer } from "drizzle-orm/pg-core";
import { users } from "./users.schema";

export const chats = pgTable("chats", {
  id: uuid().primaryKey().notNull(),
  title: text().notNull(),
  createdAt: timestamp("created_at", { mode: "string" }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { mode: "string" }).defaultNow().notNull(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
});

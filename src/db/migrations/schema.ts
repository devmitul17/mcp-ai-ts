import { pgTable, integer, varchar } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const users = pgTable("users", {
	id: integer().notNull(),
	firstName: varchar("first_name", { length: 255 }),
	lastName: varchar("last_name"),
	email: varchar(),
	age: integer(),
	city: varchar(),
});

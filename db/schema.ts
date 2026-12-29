import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const submissions = sqliteTable("submissions", {
  id: text("id").primaryKey(),
  author: text("author").notNull(),
  created: integer("created").notNull(),
  status: text("status").notNull().default("pending"),
  board: text("board").notNull(),
});

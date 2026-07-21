import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const guideUsage = sqliteTable("guide_usage", {
  key: text("key").primaryKey(),
  day: text("day").notNull(),
  count: integer("count").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
});

import { pgTable, uuid, jsonb, timestamp } from "drizzle-orm/pg-core";
export const planners = pgTable("planners", {
  id: uuid().primaryKey(),
  data: jsonb().notNull(),
  updated: timestamp().defaultNow().notNull(),
});

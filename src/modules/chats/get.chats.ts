import { z } from "zod";
import { describeRoute } from "hono-openapi";
import { resolver } from "hono-openapi/zod";
import { createFactory } from "hono/factory";
import db from "../../db";
import { chats } from "../../db/schema/chats.schema";
import { desc, eq } from "drizzle-orm";
const factory = createFactory();

const responseSchema = z.string().openapi({ example: "Hello Steven!" });

const dr = describeRoute({
  tags: ["Chats"],
  summary: "Get chats",
  description: "Say hello to the user",
  responses: {
    200: {
      description: "Successful greeting response",
      content: {
        "text/plain": {
          schema: resolver(responseSchema),
        },
      },
    },
  },
});

const getAllChats = factory.createHandlers(dr, async (c) => {
  try {
    const userId = 1;
    const userChats = await db
      .select()
      .from(chats)
      .where(eq(chats.userId, userId))
      .orderBy(desc(chats.createdAt));

    if (!userChats.length) {
      return c.json({ data: null, status: "ok" });
    }

    return c.json({ data: userChats, status: "ok" });
  } catch (error) {
    c.status(500);
    return c.json({ status: "failed" });
  }
});

export default getAllChats;

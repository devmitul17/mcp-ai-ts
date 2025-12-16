import { Hono } from "hono";
import { logger } from "hono/logger";
import routes from "./modules";
import { openAPISpecs } from "hono-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import "zod-openapi/extend";
import { requestId } from "hono/request-id";
import { cors } from "hono/cors";
// import mcpHttp from "./modules/mcp-http";
import { PrismaClient } from "../generated/prisma";

const app = new Hono();
app.use(logger());
app.use("*", requestId());
app.use("/api/*", cors());

app.route("/", routes);
// app.route("/mcp", mcpHttp);

app.get("/test", async (c) => {
  const prisma = new PrismaClient();
  try {
    const userInfo = await prisma.employees.findFirst({
      where: { FirstName: "Sahil" },
    });
    console.log(userInfo);
    return c.json({ test: "ok", userInfo });
  } catch (error) {
    return c.json({ test: "fail" });
  } finally {
    await prisma.$disconnect();
  }
});

app.get(
  "/openapi",
  openAPISpecs(app, {
    documentation: {
      info: {
        title: "MCP Demo",
        version: "1.0.0",
        description: "API for greeting users",
      },
      servers: [
        {
          url: "http://localhost:5001",
          description: "Local server",
        },
      ],
    },
  })
);
app.get("/", Scalar({ url: "/openapi" }));

export default {
  fetch: app.fetch,
  port: 5001,
};

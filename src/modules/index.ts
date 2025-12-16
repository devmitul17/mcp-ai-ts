import { Hono } from "hono";
import toolsCalling from "./tools";
import chatsRoute from "./chats";
import streaming from "./streaming";

const routes = new Hono().basePath("/api/v1");

routes.route("/tools", toolsCalling);
routes.route("/streaming", streaming);
// routes.route("/chats", chatsRoute);

export default routes;

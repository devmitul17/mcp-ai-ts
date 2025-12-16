import { Hono } from "hono";
import getAllChats from "./get.chats";
import newChat from "./post.chats";

const chatsRoute = new Hono();

chatsRoute.get("/", ...getAllChats);
chatsRoute.post("/", ...newChat);

export default chatsRoute;

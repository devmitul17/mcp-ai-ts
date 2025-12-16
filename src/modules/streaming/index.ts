import { Hono } from "hono";
import demoStreaming from "./post";

const streaming = new Hono();
streaming.post("/", ...demoStreaming);
export default streaming;

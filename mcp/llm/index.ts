import "dotenv/config";
import { ChatOllama } from "@langchain/ollama";

const llmModel = (model: "qwen3:0.6b" | "qwen3:1.7b" = "qwen3:1.7b") =>
  new ChatOllama({
    model,
    temperature: 0,
    maxRetries: 2,
    baseUrl: process.env.OLLAMA_BASEURL,
  });

export default llmModel;

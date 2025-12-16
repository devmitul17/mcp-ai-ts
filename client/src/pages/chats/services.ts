import Axios, { baseURL } from "@/lib/axios-instance";

type initChatResponse = {
  chatId: string;
  status: string;
  title: string;
};

export async function initChat(
  data: { message: string },
  mcp: boolean = false
) {
  return await fetch(baseURL + "/chats?mcp=" + mcp, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function chat(id: string, data: { message: string }) {
  return await Axios.post<initChatResponse>("/chats/" + id, {
    ...data,
  });
}

export async function streamChat(
  id: string,
  data: { message: string },
  mcp: boolean = false
) {
  const response = await fetch(
    baseURL + "/chats/" + id + "/stream?mcp=" + mcp,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }
  );
  return response;
}

export async function fetchMessage(id: string) {
  const options = {
    method: "GET",
    url: `chats/${id}`,
  };
  return await Axios.request(options);
}

export async function processLlmContent(content: string) {
  const thinkingRegex = /<think>([\s\S]*?)<\/think>/g;

  let thinkingParts = [];
  let match;

  // Extract all <think>...</think> blocks
  while ((match = thinkingRegex.exec(content)) !== null) {
    thinkingParts.push(match[1].trim());
  }

  // Remove all <think> blocks to isolate the final answer
  const answer = content.replace(thinkingRegex, "").trim();

  return {
    thinking: thinkingParts.join("\n\n"),
    answer: answer,
  };
}

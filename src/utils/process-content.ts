async function processLlmContent(content: string) {
  const thinkRegex = /<think>[\s\S]*?<\/think>/;
  const thinkMatch = content.match(thinkRegex);

  let thinking = "";
  let answer = content;

  if (thinkMatch) {
    thinking = thinkMatch[0]; // including the <think> tags
    // Remove the <think> block from the answer part and trim whitespace
    answer = content.replace(thinkRegex, "").trim();
  }

  return {
    thinking,
    answer,
  };
}

export default processLlmContent;

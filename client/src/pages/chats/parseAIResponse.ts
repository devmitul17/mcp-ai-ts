export async function processStream(
  reader: any,
  writeResponse: (value: string) => void,
  writeThought: (value: string) => void,
  toggleThinking: (value: boolean) => void
) {
  const decoder = new TextDecoder();
  let buffer = "";
  let inThink = false; // Track if we're inside a <think> block

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    let markerPos, segment;
    // Keep processing complete tags/text in the buffer
    while (true) {
      if (!inThink && (markerPos = buffer.indexOf("<think>")) !== -1) {
        // Emit any text before <think> as answer
        segment = buffer.slice(0, markerPos);
        if (segment) writeResponse(segment);
        buffer = buffer.slice(markerPos + "<think>".length);
        inThink = true;
        toggleThinking(true);
        continue;
      }

      if (inThink && (markerPos = buffer.indexOf("</think>")) !== -1) {
        // Emit thought content before </think>
        segment = buffer.slice(0, markerPos);
        if (segment) writeThought(segment);
        buffer = buffer.slice(markerPos + "</think>".length);
        inThink = false;
        toggleThinking(false);
        continue;
      }

      // No more full segments in buffer
      break;
    }

    // Emit partial content if tag boundaries aren't found
    if (inThink && buffer) {
      writeThought(buffer);
      buffer = "";
    } else if (!inThink && buffer) {
      writeResponse(buffer);
      buffer = "";
    }
  }
}

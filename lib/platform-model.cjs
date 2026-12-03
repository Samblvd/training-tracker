"use strict";

// Server-only example. Do not import into browser components.
async function completeLessonMessages(runtimeServices, messages, options = {}) {
  const { maxTokens, timeoutMs, signal } = options;
  const result = await runtimeServices.chatCompletion({
    messages,
    maxTokens,
    timeoutMs,
    signal,
  });
  return result.content;
}

module.exports = { completeLessonMessages };

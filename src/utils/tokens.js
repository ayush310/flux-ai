export function estimateTokens(messages) {
  const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
  return Math.ceil(totalChars / 4);
}

export function contextPercent(messages, limit = 100000) {
  return Math.min((estimateTokens(messages) / limit) * 100, 100).toFixed(1);
}

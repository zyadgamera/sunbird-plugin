// Sunbird plugin: Triple Tap Delete
// Triple-tap one of your own messages within 650ms to delete it.
// Requires Sunbird's Phoenix plugin API.

const TAP_WINDOW_MS = 650;
const taps = new Map();

phoenix.ui.patchProps(
  { prefix: "message.content:" },
  { addOn: ["rowPressRelease"] },
  { target: "list" }
);

phoenix.ui.onEvent("rowPressRelease", async (ev) => {
  const message = ev?.message;
  const messageId = ev?.messageId ?? message?.id;
  const channelId = ev?.channelId;
  const currentUserId = ev?.currentUserId;

  if (!messageId || !channelId || !currentUserId) return;

  // Never attempt to delete another user's message.
  const authorId = message?.author?.id ?? message?.authorId;
  if (!authorId || authorId !== currentUserId) return;

  const key = String(messageId);
  const now = Date.now();
  const previous = taps.get(key);

  if (previous && now - previous.lastTap <= TAP_WINDOW_MS) {
    previous.count += 1;
    previous.lastTap = now;
  } else {
    taps.set(key, { count: 1, lastTap: now });
  }

  const state = taps.get(key);
  if (state.count >= 3) {
    taps.delete(key);
    try {
      await phoenix.discord.delete(
        `/channels/${channelId}/messages/${messageId}`
      );
      phoenix.ui.showToast?.("Message deleted");
    } catch (error) {
      phoenix.ui.showToast?.("Couldn't delete message");
    }
  }
});

// Clear stale tap sequences so old taps cannot combine with new ones.
const cleanup = setInterval(() => {
  const now = Date.now();
  for (const [key, state] of taps) {
    if (now - state.lastTap > TAP_WINDOW_MS) taps.delete(key);
  }
}, TAP_WINDOW_MS);

phoenix.onUnload?.(() => {
  clearInterval(cleanup);
  taps.clear();
});

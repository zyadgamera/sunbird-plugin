// @name triple-tap-delete
// @description Triple-tap your own message to delete it
// @version 1.1.0
// @permissions hooks, discord

const TAP_WINDOW_MS = 700;
const tapCounts = new Map();

// hooks permission exposes the mobile view-tree API, including patchProps.
phoenix.ui.patchProps(
  { prefix: "message.content:" },
  { addOn: ["rowPressRelease"] },
  { target: "list" }
);

phoenix.ui.onEvent("rowPressRelease", async (ev) => {
  const message = ev.message;
  const messageId = ev.messageId ?? message?.id;
  const channelId = ev.channelId;
  const currentUserId = ev.currentUserId;
  const authorId = message?.author?.id;

  // Only ever delete a message authored by the signed-in user.
  if (!messageId || !channelId || !currentUserId || authorId !== currentUserId) {
    return;
  }

  const key = String(messageId);
  const now = Date.now();
  const previous = tapCounts.get(key);

  if (!previous || now - previous.lastTap > TAP_WINDOW_MS) {
    tapCounts.set(key, { count: 1, lastTap: now });
    return;
  }

  previous.count += 1;
  previous.lastTap = now;

  if (previous.count < 3) return;

  tapCounts.delete(key);
  try {
    const response = await phoenix.discord.delete(
      `/channels/${channelId}/messages/${messageId}`
    );
    if (response.ok) {
      phoenix.ui.toast("Your message was deleted");
    } else {
      phoenix.ui.toast(`Couldn't delete message (HTTP ${response.status})`);
    }
  } catch (error) {
    phoenix.ui.toast("Couldn't delete message");
    console.error("[triple-tap-delete]", error);
  }
});

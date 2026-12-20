// @name triple-tap-delete
// @description Triple-tap your own message to delete it
// @version 1.2.0
// @permissions hooks discord

const TAP_WINDOW_MS = 700;
const tapCounts = new Map();

if (
  typeof phoenix.ui?.patchProps !== "function" ||
  typeof phoenix.ui?.onEvent !== "function"
) {
  phoenix.ui?.toast?.("Triple-tap delete needs the hooks permission. Uninstall it, then reinstall this URL and approve hooks.");
} else {
  // Add the release event to message rows so the handler can count taps.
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

    // Never delete messages written by anyone else.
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

      if (response?.ok) {
        phoenix.ui.toast("Your message was deleted");
      } else {
        phoenix.ui.toast(`Couldn't delete message (HTTP ${response?.status ?? "unknown"})`);
      }
    } catch (error) {
      phoenix.ui.toast("Couldn't delete message");
      phoenix.log?.error?.("[triple-tap-delete]", error);
    }
  });
}

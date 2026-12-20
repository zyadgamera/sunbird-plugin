// @name quick-delete-own-messages
// @description Adds a one-tap Delete action to the long-press menu on your own messages
// @version 2.0.0
// @permissions discord-write

const removeAction = phoenix.ui.addMessageAction({
  label: "Delete message",
  icon: "message.actions.delete",
  danger: true,
  priority: 1000,

  visible(ctx) {
    const authorId = ctx.message?.author?.id;
    return Boolean(
      ctx.messageId &&
      ctx.channelId &&
      ctx.currentUserId &&
      authorId === ctx.currentUserId
    );
  },

  async onPress(ctx) {
    const authorId = ctx.message?.author?.id;

    // Re-check ownership at the moment of deletion.
    if (
      !ctx.messageId ||
      !ctx.channelId ||
      !ctx.currentUserId ||
      authorId !== ctx.currentUserId
    ) {
      phoenix.ui.toast("Delete unavailable for this message");
      return;
    }

    try {
      const response = await phoenix.discord.delete(
        `/channels/${ctx.channelId}/messages/${ctx.messageId}`
      );

      if (response?.ok) {
        phoenix.ui.toast("Message deleted");
      } else {
        phoenix.ui.toast(`Couldn't delete message (HTTP ${response?.status ?? "unknown"})`);
      }
    } catch (error) {
      phoenix.log?.error?.("[quick-delete-own-messages]", error);
      phoenix.ui.toast("Couldn't delete message");
    }
  }
});

phoenix.log?.info?.("[quick-delete-own-messages] loaded");

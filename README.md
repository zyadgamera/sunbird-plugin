# Quick Delete Own Messages

Adds a one-tap **Delete message** action to the long-press menu for your own messages on Sunbird mobile.

## Install

1. Download the direct JavaScript file: [triple-tap-delete.js](https://raw.githubusercontent.com/zyadgamera/sunbird-plugin/main/triple-tap-delete.js).
2. In Sunbird, open **Settings → Sunbird → Plugins**.
3. Import the JavaScript file, or replace the old plugin's source with this file.
4. Approve the `discord-write` permission.

## Use

1. Long-press one of your own messages.
2. Tap **Delete message** (trash icon).
3. It deletes immediately, without a confirmation prompt.

The action is hidden on messages written by other people and checks ownership again before sending the delete request.

Note: Sunbird's mobile plugin API exposes message accessories as non-interactive. This version therefore uses the message long-press menu, not an inline icon beside each message.

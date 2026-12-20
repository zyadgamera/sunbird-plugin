# Sunbird Triple Tap Delete

A Sunbird mobile plugin that attempts to delete one of your own messages when you triple-tap it.

## Install

1. Open the repository's **Releases** or download the source file `triple-tap-delete.js`.
2. In Sunbird, open **Settings → Sunbird → Plugins**.
3. Import the JavaScript file if your Sunbird build supports local plugin imports.
4. Keep the official **taptap** plugin enabled for its existing double-tap reply/edit behavior.

## Use

Triple-tap one of your own messages within the tap window.

## Compatibility note

This plugin uses Sunbird's Phoenix mobile plugin API and the `rowPressRelease` event. Event payload fields can vary by Sunbird build. It has not been verified on every Sunbird version. If your build does not expose message context on this event, the plugin will safely do nothing.

The plugin checks the message author against the current user before sending a delete request. It does not delete messages authored by other users.

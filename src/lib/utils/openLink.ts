/**
 * Opens a web address in the person's browser. Cove never visits it itself.
 * In the app this uses Tauri's opener; in a plain browser (during development) it opens a tab.
 */
export async function openLink(url: string): Promise<void> {
  if (!/^https?:\/\//i.test(url)) return;
  if ('__TAURI_INTERNALS__' in window) {
    const { openUrl } = await import('@tauri-apps/plugin-opener');
    await openUrl(url);
  } else {
    window.open(url, '_blank', 'noopener');
  }
}

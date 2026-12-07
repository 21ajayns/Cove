/**
 * Makes the phone's back button (or back gesture) close the page or sheet that is open,
 * instead of leaving the app.
 *
 * Opening something calls `registerBack` with a function that closes it. That adds one
 * history entry, and pressing back removes it and runs the function. When the page is closed
 * some other way (a Cancel button, say), call the function `registerBack` returned and the
 * extra history entry is taken away again.
 */
const stack: { close: () => void }[] = [];
let skip = 0;

window.addEventListener('popstate', () => {
  // A popstate we caused ourselves by giving an entry back.
  if (skip > 0) {
    skip--;
    return;
  }
  stack.pop()?.close();
});

export function registerBack(close: () => void): () => void {
  const entry = { close };
  stack.push(entry);
  history.pushState(null, '');

  return () => {
    const index = stack.indexOf(entry);
    // Already taken off the stack by the back button.
    if (index === -1) return;
    stack.splice(index, 1);
    skip++;
    history.back();
  };
}

// Runs in the message being written, after units.js. Reads only the user's own
// text: quoted and forwarded messages and the signature are left alone.
globalThis.WorkshopUnitsWriter = (() => {
  const SKIP = "blockquote, .moz-signature, .moz-forward-container, .moz-email-headers-table, .moz-cite-prefix, a, code, pre.moz-quote-pre, style, script";

  function* textNodes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest(SKIP) && !node.data.startsWith(">")) yield node;
    }
  }

  /** Measurements that do not have their conversion in brackets yet. */
  function list(comma) {
    const found = [];
    for (const node of textNodes()) {
      for (const item of WorkshopUnits.find(node.data, { comma })) {
        if (/^\s*\(/.test(node.data.slice(item.end)) || /\(\s*$/.test(node.data.slice(0, item.index))) continue;
        found.push({ node, ...item });
      }
    }
    return found;
  }

  // execCommand keeps the undo history of the editor: Ctrl+Z takes it back.
  function insertAt(node, offset, text) {
    const selection = document.getSelection();
    selection.collapse(node, offset);
    document.execCommand("insertText", false, text);
  }

  function add(position, comma) {
    const found = list(comma);
    const chosen = position === null ? found : found.slice(position, position + 1);
    for (const item of chosen.reverse()) insertAt(item.node, item.end, ` (${item.result})`);
    return chosen.length;
  }

  return {
    list: (comma) => list(comma).map(({ source, result }) => ({ source, result })),
    add,
    type: (text) => document.execCommand("insertText", false, text),
  };
})();

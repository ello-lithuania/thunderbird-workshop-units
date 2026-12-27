const byId = (id) => document.getElementById(id);
const t = (key, ...values) => messenger.i18n.getMessage(key, values);
const writing = new URLSearchParams(location.search).get("in") !== "message";
// 19.05 or 19,05: as in the language of Thunderbird.
const comma = (1.5).toLocaleString(messenger.i18n.getUILanguage()).includes(",");

const [{ id: tabId }] = await messenger.tabs.query({ active: true, currentWindow: true });

/** Calls a function of writer.js in the message being written. */
async function inMessage(name, ...values) {
  const [answer] = await messenger.scripting.executeScript({
    target: { tabId },
    func: (method, parameters) => globalThis.WorkshopUnitsWriter[method](...parameters),
    args: [name, values],
  });
  return answer?.result;
}

/** The text of the message that is being read, without the quoted part. */
async function readText() {
  const shown = await messenger.messageDisplay.getDisplayedMessages(tabId);
  const messages = shown.messages ?? shown;
  if (messages.length !== 1) return "";
  const parts = await messenger.messages.listInlineTextParts(messages[0].id);
  const part = parts.find(({ contentType }) => contentType === "text/plain") ?? parts[0];
  if (!part) return "";
  const text = part.contentType === "text/html"
    ? await messenger.messengerUtilities.convertToPlainText(part.content)
    : part.content;
  return text.split("\n").filter((line) => !line.startsWith(">")).join("\n");
}

function readMeasurements(text) {
  const seen = new Set();
  return WorkshopUnits.find(text, { comma }).filter(({ source }) => !seen.has(source) && seen.add(source));
}

function row({ source, result }, position) {
  const item = document.createElement("li");
  for (const [name, text] of [["source", source], ["result", result]]) {
    const cell = document.createElement("span");
    cell.className = name;
    cell.textContent = text;
    item.append(cell);
  }
  if (writing) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = t("add");
    button.setAttribute("aria-label", t("addOne", source, result));
    button.addEventListener("click", async () => {
      await inMessage("add", position, comma);
      await refresh();
    });
    item.append(button);
  }
  return item;
}

async function refresh() {
  const found = writing ? await inMessage("list", comma) : readMeasurements(await readText());
  byId("list").replaceChildren(...found.map(row));
  byId("empty").hidden = found.length > 0;
  byId("all").hidden = !writing || found.length < 2;
}

function answer() {
  const text = byId("quick").value;
  const [item] = WorkshopUnits.find(text, { comma });
  byId("answer").hidden = !item;
  byId("answer-text").textContent = item?.result ?? "";
}

byId("quick-label").textContent = t("quick");
byId("quick").placeholder = t("example");
byId("answer-use").textContent = t(writing ? "insert" : "copy");
byId("title").textContent = t(writing ? "inYourMessage" : "inThisMessage");
byId("empty").textContent = t(writing ? "nothingToAdd" : "nothingFound");
byId("all").textContent = t("addAll");

byId("quick").addEventListener("input", answer);
byId("quick").addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !byId("answer").hidden) byId("answer-use").click();
});
byId("answer-use").addEventListener("click", async () => {
  const text = byId("answer-text").textContent;
  if (writing) {
    await inMessage("type", text);
    await refresh();
  } else {
    await navigator.clipboard.writeText(text);
    byId("answer-use").textContent = t("copied");
  }
});
byId("all").addEventListener("click", async () => {
  await inMessage("add", null, comma);
  await refresh();
});

if (writing) {
  await messenger.scripting.executeScript({ target: { tabId }, files: ["units.js", "writer.js"] });
}
await refresh();
document.body.dataset.ready = "yes";
byId("quick").focus();

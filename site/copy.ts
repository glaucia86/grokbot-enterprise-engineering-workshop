const { copyLabel, copiedLabel, selectedLabel } = document.documentElement.dataset;

if (copyLabel && copiedLabel && selectedLabel) {
  for (const block of document.querySelectorAll("pre")) {
    const code = block.querySelector("code");
    if (!code) continue;

    const actions = document.createElement("div");
    actions.className = "copy-actions";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = copyLabel;
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    actions.append(button, status);
    block.before(actions);

    button.addEventListener("click", async () => {
      status.textContent = "";
      try {
        await navigator.clipboard.writeText(code.textContent?.trim() ?? "");
        status.textContent = copiedLabel;
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection?.removeAllRanges();
        selection?.addRange(range);
        status.textContent = selectedLabel;
      }
    });
  }
}

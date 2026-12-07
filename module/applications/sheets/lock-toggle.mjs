/**
 * @description Renders the lock toggle of a sheet in its window header, as a slide switch : on = unlocked sheet (edition)
 * The state is the SheetUnlocked flag of the document ; the switch is removed when the sheet is not editable
 * @param {DocumentSheetV2} sheet The actor or item sheet
 */
export default function renderLockToggle(sheet) {
  const header = sheet.element.querySelector(".window-header")
  if (!header) return
  let toggle = header.querySelector(".mode-slider")
  if (!sheet.isEditable) return toggle?.remove()
  if (!toggle) {
    toggle = document.createElement("input")
    toggle.type = "checkbox"
    toggle.classList.add("mode-slider")
    toggle.setAttribute("role", "switch")
    toggle.dataset.tooltip = "CLEENMAIN.label.unlockSheet"
    toggle.setAttribute("aria-label", game.i18n.localize("CLEENMAIN.label.unlockSheet"))
    toggle.addEventListener("change", () => setLock(sheet.document, toggle.checked))
    // The header drags and maximizes the window : the switch keeps its clicks
    toggle.addEventListener("dblclick", (event) => event.stopPropagation())
    toggle.addEventListener("pointerdown", (event) => event.stopPropagation())
    header.prepend(toggle)
  }
  toggle.checked = sheet.document.isUnlocked
}

/**
 * @description Locks or unlocks the sheet of a document, as shown by the switch : the update renders the sheet again
 * The wanted state is applied rather than toggled, so that two quick clicks don't read a flag still being updated
 * Locking stores false instead of removing the flag : an unlinked token would otherwise get back the flag of its base actor
 * @param {ClientDocument} document
 * @param {boolean} unlocked
 */
async function setLock(document, unlocked) {
  if (unlocked === document.isUnlocked) return
  await document.setFlag(game.system.id, "SheetUnlocked", unlocked)
}

const { api, sheets } = foundry.applications
import { CLEENMAIN } from "../../common/config.js"
import renderLockToggle from "./lock-toggle.mjs"

export default class CemItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  //gerer le dragdrop?
  //anciennement   dragDrop: [{ dragSelector: ".item-list .item", dropSelector: null }]
  static DEFAULT_OPTIONS = {
    classes: ["cleenmain", "cleenmain-scrollable", "item", "sheet", "app", "window-app"],
    form: {
      submitOnChange: true,
    },
    position: {
      width: 530,
      height: 340,
    },
    tag: "form",
    window: {
      resizable: true,
    },
  }

  get title() {
    return this.item.name
  }

  async _prepareContext(options) {
    const context = await super._prepareContext(options)
    context.document = this.document
    context.item = this.item
    context.system = this.item.system
    context.fields = this.document.schema.fields
    context.systemFields = this.document.system.schema.fields
    context.id = this.item.id
    context.editable = this.isEditable
    context.config = CLEENMAIN
    context.hasNpcOwner = this.item.parent?.type === "npc"
    context.unlocked = this.item.isUnlocked
    context.locked = !this.item.isUnlocked
    if (this.item.parent?.type !== "skill") {
      context.descriptionhtml = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.item.system.description, {
        relativeTo: this.item,
        secrets: this.item.isOwner,
      })
    }
    return context
  }

  /* -------------------------------------------------- */
  /*   Actions                                          */
  /* -------------------------------------------------- */

  /** @inheritDoc */
  async _onRender(context, options) {
    await super._onRender(context, options)
    renderLockToggle(this)
  }
}

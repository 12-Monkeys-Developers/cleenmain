import { LOG_HEAD } from "./constants.js"
import { Rolls } from "./rolls.js"
import { CLEENMAIN } from "./config.js"
import onHotbarDrop from "./macros.js"

export default function registerHooks() {
  Hooks.once("ready", () => {
    _showUserGuide()
    // Requests of the players handled by the GM
    game.socket.on(`system.${game.system.id}`, (data) => {
      if (data.action === "updateRerolledMessage") Rolls.onRerollRequest(data)
    })
  })

  // Base skills and prototype token of a new actor: see CemBaseActor._preCreate

  // A weapon dropped on the hotbar creates a macro to use it
  Hooks.on("hotbarDrop", onHotbarDrop)

  Hooks.on("renderChatMessageHTML", (message, html) => {
    const actionButtons = html.querySelectorAll(".reroll")
    for (const actionButton of actionButtons) {
      actionButton.addEventListener("click", async (ev) => {
        Rolls.reroll(ev, message)
      })
    }
  })

  /**
   * @description Imports the system guide of a new version, then shows it to the GM
   * The guide of the world is the journal flagged with its version (cleenmain.ver) : a journal of the GM with the same name is never touched
   * The guide keeps the id of the compendium journal, so that the links to it work from one version to the next
   * The old guide is deleted only once the new one is loaded from the compendium ; if the creation fails, the old guide is created again
   */
  async function _showUserGuide() {
    if (!game.users.activeGM?.isSelf) return
    const newVer = game.system.version
    const userGuideJournalName = "Présentation du Système Clé en main"
    const userGuideCompendiumLabel = "systemuserguidefr"

    const oldUserGuide = game.journal.find((j) => j.getFlag("cleenmain", "ver") !== undefined)
    // Up to date
    if (oldUserGuide?.getFlag("cleenmain", "ver") === newVer) return

    const newReleasePack = game.packs.find((p) => p.metadata.name === userGuideCompendiumLabel)
    if (!newReleasePack) return console.warn(LOG_HEAD + "No compendium found for the system guide")
    await newReleasePack.getIndex()
    const newUserGuide = newReleasePack.index.find((j) => j.name === userGuideJournalName)
    if (!newUserGuide) return console.warn(LOG_HEAD + "No system guide found in the compendium")

    // The new guide is loaded before anything is deleted
    const source = await newReleasePack.getDocument(newUserGuide._id)
    if (!source) return console.warn(LOG_HEAD + "The system guide of the compendium can't be loaded")
    const data = game.journal.fromCompendium(source, { keepId: true })
    data.folder = oldUserGuide?.folder?.id ?? null
    foundry.utils.setProperty(data, "flags.cleenmain.ver", newVer)

    let newReleaseJournal
    if (oldUserGuide?.id === data._id) {
      // Same id : the old guide has to be deleted first, and is restored if the creation fails
      const backup = oldUserGuide.toObject()
      await oldUserGuide.delete()
      try {
        newReleaseJournal = await JournalEntry.implementation.create(data, { keepId: true })
      } catch (error) {
        console.error(LOG_HEAD + "The system guide can't be updated, the previous one is restored", error)
        await JournalEntry.implementation.create(backup, { keepId: true })
        return
      }
    } else {
      // Guide imported by an older version, with another id : deleted once the new one exists
      newReleaseJournal = await JournalEntry.implementation.create(data, { keepId: true })
      if (!newReleaseJournal) return
      await oldUserGuide?.delete()
    }

    // Show journal
    await newReleaseJournal?.sheet.render(true, { sheetMode: "text" })
  }
}

Hooks.once("i18nInit", function () {
  // Prélocalisation des objets de configuration
  preLocalizeConfig()
})

function preLocalizeConfig() {
  const localizeConfigObject = (obj, keys) => {
    for (let o of Object.values(obj)) {
      for (let k of keys) {
        o[k] = game.i18n.localize(o[k])
      }
    }
  }

  localizeConfigObject(CLEENMAIN.armor.category, ["label"])
  localizeConfigObject(CLEENMAIN.weapon.category, ["label"])
  localizeConfigObject(CLEENMAIN.weapon.type, ["label"])
  localizeConfigObject(CLEENMAIN.npcCategory, ["label"])
}

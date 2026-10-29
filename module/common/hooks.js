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

  async function _showUserGuide() {
    if (game.user.isGM) {
      const newVer = game.system.version
      const userGuideJournalName = "Présentation du Système Clé en main"
      const userGuideCompendiumLabel = "systemuserguidefr"

      let currentVer = "0"
      let oldUserGuide = game.journal.getName(userGuideJournalName)
      if (oldUserGuide !== undefined && oldUserGuide !== null && oldUserGuide.getFlag("cleenmain", "ver") !== undefined) {
        currentVer = oldUserGuide.getFlag("cleenmain", "ver")
      }
      if (newVer === currentVer) {
        // Up to date
        return
      }

      let newReleasePack = game.packs.find((p) => p.metadata.name === userGuideCompendiumLabel)
      if (newReleasePack === null || newReleasePack === undefined) {
        console.log("No conpendium found for the system guide")
        return
      }
      await newReleasePack.getIndex()

      let newUserGuide = newReleasePack.index.find((j) => j.name === userGuideJournalName)
      if (newUserGuide === undefined || newUserGuide === null) {
        console.log("No system guide found in the compendium")
        return
      }

      // Don't delete until we have new release Pack
      if (oldUserGuide !== null && oldUserGuide !== undefined) {
        await oldUserGuide.delete()
      }

      await game.journal.importFromCompendium(newReleasePack, newUserGuide._id)
      let newReleaseJournal = game.journal.getName(newUserGuide.name)

      await newReleaseJournal.setFlag("cleenmain", "ver", newVer)

      // Show journal
      await newReleaseJournal.sheet.render(true, { sheetMode: "text" })
    }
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

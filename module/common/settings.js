export default function registerSystemSettings() {
  const debouncedReload = foundry.utils.debounce(() => window.location.reload(), 100)

  /**
   * @description The number of players changes the max heroism of the players and the max health of the npcs
   * Each client prepares again the data of its actors ; a single GM sets the health of the npcs to their new max, in one request
   */
  async function onNumberOfPlayersChange() {
    const syntheticActors = game.scenes.viewed?.tokens.filter((t) => t.actor && !t.actorLink).map((t) => t.actor) ?? []
    for (const actor of [...game.actors, ...syntheticActors]) {
      actor.reset()
      actor.render(false)
    }
    if (!game.users.activeGM?.isSelf) return
    const updates = game.actors
      .filter((actor) => actor.isNpc() && actor.system.health.value !== actor.healthMax())
      .map((actor) => ({ _id: actor.id, "system.health.value": actor.healthMax() }))
    if (updates.length) await Actor.implementation.updateDocuments(updates)
  }

  game.settings.register("cleenmain", "numberOfPlayers", {
    name: "CLEENMAIN.options.numberofplayers.name",
    hint: "CLEENMAIN.options.numberofplayers.hint",
    scope: "world",
    config: true,
    default: "two",
    type: String,
    choices: {
      two: "CLEENMAIN.options.numberofplayers.two",
      three: "CLEENMAIN.options.numberofplayers.three",
      four: "CLEENMAIN.options.numberofplayers.four",
      five: "CLEENMAIN.options.numberofplayers.five",
    },
    onChange: () => onNumberOfPlayersChange(),
  })

  game.settings.register("cleenmain", "advancedRules", {
    name: "CLEENMAIN.options.advancedrules.name",
    hint: "CLEENMAIN.options.advancedrules.hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => debouncedReload(),
  })

  game.settings.register("cleenmain", "pointsbiotech", {
    name: "CLEENMAIN.options.pointsbiotech.name",
    hint: "CLEENMAIN.options.pointsbiotech.hint",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  })

  game.settings.register("cleenmain", "experiencePoints", {
    name: "CLEENMAIN.options.experiencepoints.name",
    hint: "CLEENMAIN.options.experiencepoints.hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
    onChange: () => debouncedReload(),
  })

  game.settings.register("cleenmain", "worldKey", {
    name: "Unique world key",
    scope: "world",
    config: false,
    type: String,
    default: "",
  })

  // The token turn marker is disabled once in each world : without initiative, there is no combatant whose turn it is
  game.settings.register("cleenmain", "turnMarkerDisabled", {
    name: "Turn marker disabled in this world",
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  })

  game.settings.register("cleenmain", "visibiliteJetsPNJ", {
    name: "CLEENMAIN.options.npcrollvisibility.name",
    hint: "CLEENMAIN.options.npcrollvisibility.hint",
    scope: "world",
    config: true,
    type: String,
    choices: {
      private: "CLEENMAIN.options.npcrollvisibility.private",
      public: "CLEENMAIN.options.npcrollvisibility.public",
      depends: "CLEENMAIN.options.npcrollvisibility.depends",
    },
    default: "private",
  })
}

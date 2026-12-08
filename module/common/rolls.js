import CemBaseItem from "../item/base-item.js"
import { CemChat } from "./chat.js"
import { CLEENMAIN } from "./config.js"
import { ROLL_TYPE } from "./constants.js"

export class Rolls {
  static TOOLTIP_DAMAGE_TEMPLATE = "systems/cleenmain/templates/dice/damage-tooltip.html"

  /**
   * Rolls dices
   * @param actor The actor which performs the action
   * @param item  The purpose of the action, that is the item, the attribute
   * @param rollType  The type of roll
   * @param data  The action data : ll specific data used to display the roll <br>
   * messageMode
   * formula :
   * formulaColor : formula with colored dices
   * targetDifficulty
   * To calculate weapon damage :
   *      boolean : useHeroism
   *      int : lethalattack (boon), minorinjury (penalty), multipleattacks (boon)
   *      ? : badShapeDamageBonus
   * For display : introText, actingChar (object with name and image)
   * applyModifiers : Array[String] all modifiers' description
   * Type of roll (boolean) : skillRoll, attackRoll, damageRoll
   * options.bonuses : {value, tooltip}
   */
  static async check(actor, item, rollType, data) {
    let skillRoll = false
    let attackRoll = false
    let damageRoll = false

    let titleDialog = ""
    let introText
    let rollFormulaDisplay
    let rollFormula
    let formulaTooltip = ""
    let heroismBonus1d6 = item.system.heroismBonus1d6
    let skillBonus1d6 = false

    // Si messageMode n'est pas défini, on prend celui par défaut (celui du chat)
    let visibilityMode = data.messageMode ?? game.settings.get("core", "messageMode")

    // Visibilité des jet des PNJs en fonction de l'option choisie
    if (actor.type === "npc" && game.user.isGM) {
      let visibilityChoice = game.settings.get("cleenmain", "visibiliteJetsPNJ")
      if (visibilityChoice === "public") visibilityMode = "public"
      else if (visibilityChoice === "private") visibilityMode = "gm"
      else if (visibilityChoice === "depends") visibilityMode = game.settings.get("core", "messageMode")
    }

    data.messageMode = visibilityMode

    // Skill Roll
    if (rollType === ROLL_TYPE.SKILL) {
      skillRoll = true
      const roll = this._skillRoll(actor, item, data)
      titleDialog = roll.titleDialog
      introText = roll.introText
      rollFormulaDisplay = roll.rollFormulaDisplay
      rollFormula = roll.rollFormula
      formulaTooltip = roll.formulaTooltip
      skillBonus1d6 = roll.skillBonus1d6
    }

    // Attack roll
    if (rollType === ROLL_TYPE.ATTACK) {
      // A player's weapon needs a linked skill
      if (actor.isPlayer() && !item.weaponSkill(actor)) return ui.notifications.warn("CLEENMAIN.notification.weaponNoSkill", { localize: true })
      attackRoll = true
      const roll = this._attackRoll(actor, item, data)
      titleDialog = roll.titleDialog
      introText = roll.introText
      rollFormulaDisplay = roll.rollFormulaDisplay
      rollFormula = roll.rollFormula
      formulaTooltip = roll.formulaTooltip
    }

    // Damage roll
    if (rollType === ROLL_TYPE.DAMAGE) {
      if (actor.type == "npc") return
      damageRoll = true

      const roll = this._damageRoll(actor, item, data)
      titleDialog = roll.titleDialog
      introText = roll.introText
      rollFormulaDisplay = roll.rollFormulaDisplay
      rollFormula = roll.rollFormula
    }

    // Create the dialog panel to display.
    const html = await foundry.applications.handlebars.renderTemplate("systems/cleenmain/templates/chat/roll-dialog.hbs", {
      actor: actor,
      item: item,
      type: rollType,
      action: data,
      introText: introText,
      actingCharImg: data.actingChar.img,
      actingCharName: data.actingChar.name,
      isPlayer: actor.isPlayer(),
      hasHeroism: actor.hasHeroismPoints(),
      hasBiotech: game.settings.get("cleenmain", "pointsbiotech"),
      advancedRules: game.settings.get("cleenmain", "advancedRules"),
      rollFormula: rollFormulaDisplay,
      rollFormulaColor: rollFormula,
      formulaTooltip: formulaTooltip,
      skillRoll: skillRoll,
      attackRoll: attackRoll,
      damageRoll: damageRoll,
      heroismBonus1d6: heroismBonus1d6,
    })

    // App V2
    new foundry.applications.api.DialogV2({
      window: { title: titleDialog },
      position: {
        width: 400,
      },
      content: html,
      buttons: [
        { action: "apply", icon: "fas fa-check", label: game.i18n.localize("CLEENMAIN.dialog.button.roll"), type: "submit", default: true },
        { action: "cancel", icon: "fas fa-times", label: game.i18n.localize("CLEENMAIN.dialog.button.cancel"), type: "cancel" },
      ],
      submit: async (result, dialog) => {
        if (result !== "apply") return

        data.skillRoll = skillRoll
        data.attackRoll = attackRoll
        data.damageRoll = damageRoll

        data.introText = introText

        data.applyModifiers = []

        // The optional modifier
        const modifierInput = dialog.element.querySelectorAll(".modifierChange")
        for (const input of modifierInput) {
          const newValue = input.valueAsNumber
          if (newValue) {
            data.modifier = newValue
          }
        }
        // The optional damage bonus
        if (!skillRoll) {
          const damageBonusSelect = dialog.element.querySelectorAll('select[class="damageBonus"]')
          for (const select of damageBonusSelect) {
            data.damageBonus = parseInt(select.value)
          }
        }

        data.formula = rollFormulaDisplay
        data.formulaColor = rollFormula
        data.formulaTooltip = formulaTooltip

        if (data.modifier) {
          data.formula = data.formula.concat(" + ", data.modifier.toString())
          data.formulaColor = data.formulaColor.concat(" + ", data.modifier.toString())
          data.applyModifiers.push(game.i18n.format("CLEENMAIN.chatmessage.custommodifier", { rollModifier: data.modifier }))
        }
        // The optional heroism use
        data.useHeroism = false

        const heroismInput = dialog.element.querySelectorAll(".heroism")
        for (const input of heroismInput) {
          const newValue = input.checked
          if (newValue) {
            // The heroism dice is added only if the point is spent : no roll otherwise, the notification explains why
            if (!(await actor.useHeroism(1))) return
            data.useHeroism = true
            let dice = item.system.heroismBonus1d6 ? "2" : "1"
            data.formula += " + " + dice + "d6"
            data.formulaColor += " + " + dice + "d6[bronze]"
            data.applyModifiers.push(game.i18n.format("CLEENMAIN.chatmessage.heroismmodifier", { dice: dice }))
          }
        }
        if (attackRoll) {
          let behaviourModifier = 0
          // Boons
          const lethalattackInput = dialog.element.querySelectorAll(".lethalattack")
          for (const input of lethalattackInput) {
            data.lethalattack = input.valueAsNumber ?? 0
            if (data.lethalattack > 0) data.applyModifiers.push(game.i18n.format("CLEENMAIN.bonus.lethalattack.chatmessage", data))
          }
          const multipleattacksInput = dialog.element.querySelectorAll(".multipleattacks")
          for (const input of multipleattacksInput) {
            data.multipleattacks = input.valueAsNumber ?? 0
            if (data.multipleattacks > 0) data.applyModifiers.push(game.i18n.localize("CLEENMAIN.bonus.multipleattacks.chatmessage"))
          }
          const efficiencyInput = dialog.element.querySelectorAll(".efficiency")
          for (const input of efficiencyInput) {
            data.efficiency = input.valueAsNumber ?? 0
            if (data.efficiency > 0) {
              data.formula = data.formula.concat(" + ").concat((data.efficiency * 2).toString())
              data.formulaColor = data.formulaColor.concat(" + ").concat((data.efficiency * 2).toString())
              data.applyModifiers.push(game.i18n.format("CLEENMAIN.bonus.efficiency.chatmessage", data))
            }
          }
          const cautionInput = dialog.element.querySelectorAll(".caution")
          for (const input of cautionInput) {
            data.caution = input.valueAsNumber ?? 0
            if (data.caution > 0) {
              data.applyModifiers.push(game.i18n.format("CLEENMAIN.bonus.caution.chatmessage", data))
              behaviourModifier += data.caution
            }
          }
          if (game.settings.get("cleenmain", "advancedRules")) {
            const quickInput = dialog.element.querySelectorAll(".quick")
            for (const input of quickInput) {
              data.quick = input.valueAsNumber ?? 0
              if (data.quick > 0) data.applyModifiers.push(game.i18n.format("CLEENMAIN.bonus.quick.chatmessage"))
            }
          }
          // Penalties
          const minorinjuryInput = dialog.element.querySelectorAll(".minorinjury")
          for (const input of minorinjuryInput) {
            data.minorinjury = input.valueAsNumber ?? 0
            if (data.minorinjury > 0) data.applyModifiers.push(game.i18n.format("CLEENMAIN.penalty.minorinjury.chatmessage"))
          }
          const dangerInput = dialog.element.querySelectorAll(".danger")
          for (const input of dangerInput) {
            data.danger = input.valueAsNumber ?? 0
            if (data.danger > 0) {
              data.applyModifiers.push(game.i18n.format("CLEENMAIN.penalty.danger.chatmessage", data))
              behaviourModifier -= data.danger
            }
          }
          const difficultyInput = dialog.element.querySelectorAll(".difficulty")
          for (const input of difficultyInput) {
            data.difficulty = input.valueAsNumber ?? 0
            if (data.difficulty > 0) {
              data.formula = data.formula.concat(" - ").concat((data.difficulty * 2).toString())
              data.formulaColor = data.formulaColor.concat(" - ").concat((data.difficulty * 2).toString())
              data.applyModifiers.push(game.i18n.format("CLEENMAIN.penalty.difficulty.chatmessage", data))
            }
          }
          const riskInput = dialog.element.querySelectorAll(".risk")
          for (const input of riskInput) {
            data.risk = input.valueAsNumber ?? 0
            if (data.risk > 0) data.applyModifiers.push(game.i18n.format("CLEENMAIN.penalty.risk.chatmessage", data))
          }
          if (game.settings.get("cleenmain", "advancedRules")) {
            const slownessInput = dialog.element.querySelectorAll(".slowness")
            for (const input of slownessInput) {
              data.slowness = input.valueAsNumber ?? 0
              if (data.slowness > 0) data.applyModifiers.push(game.i18n.localize("CLEENMAIN.penalty.slowness.chatmessage"))
            }
          }
          if (behaviourModifier != 0) {
            await actor.addBehaviourModifier(behaviourModifier)
          }
        }

        // Reroll if it's not an attack
        if (!attackRoll) {
          const nbRerollInput = dialog.element.querySelectorAll(".nbReroll")
          for (const input of nbRerollInput) {
            data.nbReroll = input.valueAsNumber ?? 0
          }
        }
        // Remove one bonus or malus for a defence roll
        if (skillRoll) {
          if (item.system.reference === "defence") {
            await actor.useBehaviourModifier()
          }
        }

        // Status
        if (actor.isInBadShape()) {
          data.applyModifiers.push(game.i18n.localize("CLEENMAIN.health.status.badshape"))
          data.badShapeDamageBonus = actor.system.health.badShapeDamageBonus ?? 0
        }

        // Calculate the final difficulty
        // data.targetDifficulty = parseInt(data.difficulty) + (isNaN(modifier) ? 0 : modifier) + (skipWoundModifier ? 0 : woundModifier) + additionalKa + approche;

        // Process to the roll
        await Rolls.displayRoll(actor, item, data)
      },
    }).render(true)
  }

  /**
   *
   * @param {*} actor
   * @param {*} item
   * @param {*} data
   * @returns titleDialog, introText, rollFormulaDisplay, rollFormula, formulaTooltip, skillBonus1d6
   */
  static _skillRoll(actor, item, data) {
    let titleDialog = game.i18n.format("CLEENMAIN.dialog.titleskill", { itemName: item.name })
    let introText = game.i18n.format("CLEENMAIN.dialog.introskill", { actingCharName: data.actingChar.name, itemName: item.name })

    let rollFormulaDisplay
    let rollFormula
    let skillBonus1d6 = false

    let value = actor.getSkillValue(item).toString()
    // rollBonus : +fixed value to roll, from boon
    let rollBonus = item.system.rollBonus
    if (rollBonus) value += " + " + rollBonus.toString()

    // rollBonus1d6 : +1d6 to roll, from boon
    if (item.system.rollBonus1d6) {
      rollFormulaDisplay = "4d6 + " + value
      rollFormula = "1d6[red] + 2d6[white] + 1d6[green] + " + value
      skillBonus1d6 = true
    } else {
      rollFormulaDisplay = "3d6 + " + value
      rollFormula = "1d6[red] + 2d6[white] + " + value
    }

    let formulaTooltip = game.i18n.format("CLEENMAIN.tooltip.skill") + value

    // heroismBonus1d6 : +1d6 when using heroism, from boon
    let heroismBonus1d6 = item.system.heroismBonus1d6 ? true : false

    // Check armors training
    if (item.system.physical) {
      const armorMalus = actor.getArmorMalus()
      if (armorMalus > 0) {
        rollFormulaDisplay = rollFormulaDisplay.concat(" - ", armorMalus)
        rollFormula = rollFormula.concat(" - ", armorMalus)
        formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.armormalus"), "-", armorMalus)
      }
    }

    // Bonuses
    if (data.options?.bonuses) {
      for (let bonus of data.options.bonuses) {
        rollFormulaDisplay = rollFormulaDisplay.concat(" + ", bonus.value)
        rollFormula = rollFormula.concat(bonus.value)
        formulaTooltip = formulaTooltip.concat(", ", bonus.tooltip)
      }
    }

    // Bad Shape for player and boss
    if (actor.isInBadShape() && !data.options?.badShapeRoll) {
      let modValue = actor.system.health.badShapeSkillBonus ? " + " + actor.system.health.badShapeSkillBonus.toString() : " - 2"
      let tooltipModValue = actor.system.health.badShapeSkillBonus ? "+" + actor.system.health.badShapeSkillBonus.toString() : "-2"
      rollFormulaDisplay = rollFormulaDisplay.concat(modValue)
      rollFormula = rollFormula.concat(modValue)
      formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.badshape"), tooltipModValue)
    }

    // Defence check : bonus or malus from boon or penality
    if (CLEENMAIN.skillsModifiedBehaviour.includes(item.system.reference)) {
      const mod = actor.getBehaviourValue()
      if (mod) {
        if (mod > 0) {
          rollFormulaDisplay = rollFormulaDisplay.concat(" + ").concat(mod * 2)
          rollFormula = rollFormula.concat(" + ", (mod * 2).toString())
          formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.bonus.caution.label"), " + ", mod * 2)
        } else if (mod < 0) {
          rollFormulaDisplay = rollFormulaDisplay.concat(" - ").concat(Math.abs(mod * 2))
          rollFormula = rollFormula.concat(" - ", Math.abs(mod * 2).toString())
          formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.penalty.danger.label"), ": ", mod * 2)
        }
      }
    }

    return { titleDialog, introText, rollFormulaDisplay, rollFormula, formulaTooltip, skillBonus1d6 }
  }

  /**
   *
   * @param {*} actor
   * @param {*} item
   * @param {*} data
   * @returns titleDialog, introText, rollFormulaDisplay, rollFormula, formulaTooltip, skillBonus1d6
   */
  static _attackRoll(actor, item, data) {
    let titleDialog = game.i18n.format("CLEENMAIN.dialog.titleweapon", { itemName: item.name })
    let introText = game.i18n.format("CLEENMAIN.dialog.introweapon", { actingCharName: data.actingChar.name, itemName: item.name })

    let rollFormulaDisplay = "3d6" + this._getTerm(item.weaponSkillValue(actor)) + this._getTerm(item.system.skillBonus)
    let rollFormula = "1d6[red] + 2d6[white] " + this._getTerm(item.weaponSkillValue(actor)) + this._getTerm(item.system.skillBonus)

    // rollBonus : +fixed value to roll, from boon
    if (actor.isPlayer()) {
      let skill = item.weaponSkill(actor)
      let rollBonus = skill.system.rollBonus
      if (rollBonus) {
        rollFormulaDisplay += " + " + rollBonus.toString()
        rollFormula += " + " + rollBonus.toString()
      }
    }
    let formulaTooltip =
      game.i18n.format("CLEENMAIN.tooltip.skill") +
      item.weaponSkillValue(actor) +
      (item.system.skillBonus ? ", " + game.i18n.format("CLEENMAIN.tooltip.weaponbonus") + item.system.skillBonus.toString() : "")

    if (actor.isPlayer()) {
      // Check weapons trainings
      if (item.system.category === "war") {
        if (!actor.system.trainings.weapons.war) {
          data.difficulty = 1
          data.risk = 1
          formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.untrained"))
        }
      }
      if (item.system.category === "heavy") {
        if (!actor.system.trainings.weapons.war && !actor.system.trainings.weapons.heavy) {
          data.difficulty = 2
          data.risk = 1
          formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.untrained"))
        }
        if (actor.system.trainings.weapons.war && !actor.system.trainings.weapons.heavy) {
          data.difficulty = 1
          data.risk = 1
          formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.untrained"))
        }
      }
    }
    // Bad Shape for player and boss
    if (actor.isInBadShape()) {
      let modValue = actor.system.health.badShapeSkillBonus ? " + " + actor.system.health.badShapeSkillBonus.toString() : " - 2"
      let tooltipModValue = actor.system.health.badShapeSkillBonus ? "+" + actor.system.health.badShapeSkillBonus.toString() : "-2"
      rollFormulaDisplay = rollFormulaDisplay.concat(modValue)
      rollFormula = rollFormula.concat(modValue)
      formulaTooltip = formulaTooltip.concat(", ", game.i18n.format("CLEENMAIN.tooltip.badshape"), tooltipModValue)
    }

    return { titleDialog, introText, rollFormulaDisplay, rollFormula, formulaTooltip }
  }

  /**
   *
   * @param {*} actor
   * @param {*} item
   * @param {*} data
   * @returns titleDialog, introText, rollFormulaDisplay, rollFormula, formulaTooltip, skillBonus1d6
   */
  static _damageRoll(actor, item, data) {
    let titleDialog = game.i18n.format("CLEENMAIN.dialog.titledamage", { itemName: item.name })
    let introText = game.i18n.format("CLEENMAIN.dialog.introdamage", { actingCharName: data.actingChar.name, itemName: item.name })

    let rollFormulaDisplay = item.weaponDamage(actor)
    let rollFormula = rollFormulaDisplay

    return { titleDialog, introText, rollFormulaDisplay, rollFormula }
  }

  /**
   * Transforme l'élément en fonction du type
   * @param {string|number} element
   * @returns "" ou + element
   */
  static _getTerm(element) {
    if (element && element != 0) {
      if (typeof element === "string") return " + ".concat(element)
      else if (typeof element === "number") return " + ".concat(element.toString())
    }
    return ""
  }

  /**
   * This method is used to display a roll result.
   * @param {CemBaseActor} actor   The actor which performs the action
   * @param {CemBaseItem} item     The purpose of the action, that is the item, the attribute
   * @param {Object} data
   */
  static async displayRoll(actor, item, data) {
    // Roll the dice
    const result = await Rolls.getRollResult(actor, typeof data.formulaColor !== "undefined" ? data.formulaColor : data.formula, data.targetDifficulty)

    // Rolls is an array of roll
    let rolls = [result.roll]

    // Reroll
    let reRollNb = 0
    let reRollDone = 0
    let reRollDices = []

    // Skill or damage reroll
    if (data.skillRoll || data.damageRoll) {
      reRollNb = data.nbReroll
    }
    if (result.rollbiotech) data.formula = data.formula + " (+1d6 bonus)"
    // Calculate damages
    let attackDamage = null
    if (data.attackRoll && item.type === "weapon") {
      attackDamage = await item.calculateWeaponDamage(
        actor,
        result.dices,
        data.useHeroism,
        data.lethalattack,
        data.minorinjury,
        data.multipleattacks,
        data.badShapeDamageBonus,
        data.damageBonus,
        result.rollbiotech,
      )
      attackDamage.rolls.forEach((r) => {
        rolls.push(r)
      })
      reRollNb = item.system.diceRerollNb
    }

    // Display the roll action
    let chatData = {
      actorId: actor.id,
      actorUuid: actor.uuid,
      itemId: item.id,
      item: item,
      useHeroism: data.useHeroism,
      lethalattack: data.lethalattack,
      minorinjury: data.minorinjury,
      multipleattacks: data.multipleattacks,
      badShapeDamageBonus: data.badShapeDamageBonus,
      damageBonus: data.damageBonus,
      difficulty: data.targetDifficulty,
      introText: data.introText,
      actingCharImg: data.actingChar.img,
      formula: data.formula,
      formulaTooltip: data.formulaTooltip,
      applyModifiers: data.applyModifiers,
      result: result,
      damage: attackDamage?.damage,
      damageFormula: attackDamage?.damageFormula,
      damageToolTip: attackDamage !== null ? await Rolls.getDamageTooltip(attackDamage.damageToolTipInfos) : null,
      skillRoll: data.skillRoll,
      attackRoll: data.attackRoll,
      damageRoll: data.damageRoll,
      rolls: rolls,
      messageMode: data.messageMode,
      reRollNb: reRollNb,
      reRollDices: reRollDices,
      reRollDone: reRollDone,
    }

    let flagCanReRoll = false
    let flagReRoll = {}

    // If Reroll available, put the roll in actor's flags
    if (reRollNb > 0) {
      flagCanReRoll = true
      flagReRoll = chatData

      chatData.reRollDices = Rolls._reRollDices(result.roll)
    }

    let chat = await new CemChat(actor)
      .withTemplate("systems/cleenmain/templates/chat/roll-result.hbs")
      .withData(chatData)
      .withFlags(
        flagCanReRoll
          ? {
              world: {
                canReRoll: true,
                reRoll: flagReRoll,
              },
            }
          : {},
      )
      .withRolls(rolls)
      .create()

    await chat.display()
  }

  /**
   * @description Rolls dices, calculates the automatic success or failure and returns the result.
   * @param {*} speaker
   * @param {*} formula
   * @param {*} targetDifficulty //TO DO : NOT USED RIGHT NOW
   * @returns the roll result
   */
  static async getRollResult(actor, formula, targetDifficulty) {
    const roll = await new Roll(formula, {}).roll()
    return Rolls.getResult(actor, roll, targetDifficulty)
  }

  /**
   * @param {*} roll The roll value is several d6
   * @param {*} targetDifficulty The difficulty to succeed //TO DO : NOT USED RIGHT NOW
   * @return the roll result with autoFailure, autoSuccess, total, tooltip, dices, roll
   */
  static async getResult(actor, roll, targetDifficulty) {
    let rollbiotech
    if (game.settings.get("cleenmain", "pointsbiotech")) {
      // The biotech dice of a previous evaluation (reroll) is kept while the bronze dice still calls for it
      const { terms, biotech } = Rolls._splitBiotech(roll)
      const bronze = terms.find((t) => t.flavor === "bronze")
      if (bronze && (bronze.results[0]?.result < 4 || actor.system.always2dice)) {
        const biotechDie = biotech ?? (await new Roll("1d6[yellow]", {}).roll()).terms[0]
        terms.push(new foundry.dice.terms.OperatorTerm({ operator: "+" }), biotechDie)
        rollbiotech = Roll.fromTerms([biotechDie])
      }
      // Formula and total are computed by the core from the terms
      roll = Roll.fromTerms(terms, roll.options)
    }
    // Rules, sheet 2 : the action automatically fails if all the dices show 1, automatically succeeds if three dices show 6
    const autoFailure = Rolls._isTriple(roll, 1)
    const autoSuccess = Rolls._isTriple(roll, 6)
    let toolTip = new Handlebars.SafeString(await roll.getTooltip())

    let dices = []
    for (let index = 0; index < roll.dice.length; index++) {
      const dice = roll.dice[index]
      dices.push(...dice.results)
    }
    return {
      autoFailure: autoFailure,
      autoSuccess: autoSuccess,
      rollbiotech: rollbiotech,
      total: roll.total,
      tooltip: toolTip,
      dices: dices,
      roll: roll,
    }
  }

  /**
   * @description Same value for the 3 base dices of the test : the red and the 2 white ones
   * The heroism (bronze), boon (green) and biotech dices are not taken into account
   * @param {*} roll
   * @param {*} value
   * @returns true if the 3 base dices have the same value
   */
  static _isTriple(roll, value) {
    const faces = roll.dice.filter((d) => ["red", "white"].includes(d.flavor)).flatMap((d) => d.results.filter((r) => r.active).map((r) => r.result))
    return faces.length === 3 && faces.every((f) => f === value)
  }

  /**
   * Render the tooltip HTML for a Roll instance
   * @return {Promise<string>}      The rendered HTML tooltip as a string
   */
  static async getDamageTooltip(damageToolTipInfos) {
    const parts = damageToolTipInfos.map((d) => {
      return {
        source: d.source,
        total: d.total,
        dices: d.dices,
      }
    })
    return foundry.applications.handlebars.renderTemplate(Rolls.TOOLTIP_DAMAGE_TEMPLATE, { parts })
  }

  /**
   * @name createDamageToolTip
   * @description Create a new entry for a Tool Type
   * @param {*} source
   * @param {*} nbDamageDices Number of dices used for damage, must be equal or less than the total of dices
   * @param {*} dices Array of dice result {result: x, active: true, explosive: true}
   * @returns
   */
  static createDamageToolTip(source, nbDamageDices, dices) {
    let damageToolTipInfos = []
    let damageToolTipInfosDetails = {}
    damageToolTipInfosDetails.source = game.i18n.format("CLEENMAIN.chatmessage." + source, { nbDices: nbDamageDices })
    damageToolTipInfosDetails.dices = []

    let totalAttack = 0

    if (source == "weapon") {
      // First dice
      if (nbDamageDices == 1) {
        damageToolTipInfosDetails.dices[0] = dices[0].result
        totalAttack += dices[0].result
      }
      // Second and third dices
      else if (nbDamageDices == 2) {
        damageToolTipInfosDetails.dices[0] = dices[1].result
        damageToolTipInfosDetails.dices[1] = dices[2].result
        totalAttack += dices[1].result + dices[2].result
      }
      // All three dices
      else if (nbDamageDices == 3) {
        damageToolTipInfosDetails.dices[0] = dices[0].result
        damageToolTipInfosDetails.dices[1] = dices[1].result
        damageToolTipInfosDetails.dices[2] = dices[2].result
        totalAttack += dices[0].result + dices[1].result + dices[2].result
      }
    } else {
      for (let index = 0; index < dices.length; index++) {
        damageToolTipInfosDetails.dices[index] = dices[index].result
        totalAttack += dices[index].result
      }
    }

    damageToolTipInfosDetails.total = totalAttack.toString()
    damageToolTipInfos.push(damageToolTipInfosDetails)

    return damageToolTipInfos
  }

  /** Colors of the reroll buttons, by color of the dice */
  static REROLL_COLORS = { red: "#ff0000", white: "#ffffff", green: "#2e8b57", bronze: "#cd7f32", yellow: "#ffd700" }

  /**
   * @description The reroll buttons of a roll : one by dice, in the order of the dices of the roll (that of _rerolledResult)
   * The color is that of the dice ; a dice without color (damage roll) is red, then white, then bronze by position
   * @param {Roll} roll
   * @returns {{nb: string, color: string}[]} nb : face of the dice, for the fa-dice-<nb> icon
   */
  static _reRollDices(roll) {
    const faces = ["one", "two", "three", "four", "five", "six"]
    const byPosition = (index) => (index === 0 ? "#ff0000" : index < 3 ? "#ffffff" : "#cd7f32")
    return roll.dice
      .flatMap((term) => term.results.map((result) => ({ term, result })))
      .map(({ term, result }, index) => ({ nb: faces[result.result - 1], color: Rolls.REROLL_COLORS[term.flavor] ?? byPosition(index) }))
  }

  /**
   * @description The dice result at a position, in the order of the dices of the roll (that of the reroll buttons)
   * @param {Roll} roll
   * @param {int} position Starts at 0
   * @returns {{term: DiceTerm, result: Object}|undefined}
   */
  static _rerolledResult(roll, position) {
    return roll.dice.flatMap((term) => term.results.map((result) => ({ term, result })))[position]
  }

  /**
   * @description Separates the biotech dice from the other terms of a roll
   * The biotech dice is yellow, after a + operator ; in older messages it has no color and no operator before it
   * @param {Roll} roll
   * @returns {{terms: RollTerm[], biotech: DiceTerm|null}} The terms without the biotech dice, and the biotech dice
   */
  static _splitBiotech(roll) {
    const { DiceTerm, OperatorTerm } = foundry.dice.terms
    const terms = [...roll.terms]
    for (let i = terms.length - 1; i > 0; i--) {
      const term = terms[i]
      if (!(term instanceof DiceTerm)) continue
      const afterOperator = terms[i - 1] instanceof OperatorTerm
      if (term.flavor === "yellow" && afterOperator) return { terms: terms.toSpliced(i - 1, 2), biotech: term }
      if (!term.flavor && !afterOperator) {
        term.options.flavor = "yellow"
        return { terms: terms.toSpliced(i, 1), biotech: term }
      }
    }
    return { terms, biotech: null }
  }

  /**
   * @description Rebuilds a roll from its terms after a dice face has changed : formula and total follow the new face
   * @param {Roll} roll
   * @returns {Roll}
   */
  static _rebuild(roll) {
    const { terms, biotech } = Rolls._splitBiotech(roll)
    if (biotech) terms.push(new foundry.dice.terms.OperatorTerm({ operator: "+" }), biotech)
    return Roll.fromTerms(terms, roll.options)
  }

  /**
   * @description Handles the reroll button in the chat message
   * @param {*} event
   * @param {*} message
   */
  static async reroll(event, message) {
    // Get the actor who has sent the chat message : by its uuid, which leads to the actor of an unlinked token
    // Older messages only have the id of the actor
    const card = event.currentTarget.closest(".chatroll")
    const actor = (card.dataset.actorUuid && fromUuidSync(card.dataset.actorUuid)) || game.actors.get(card.dataset.actorId)
    if (!actor) return

    // Get the message
    const messageId = message._id
    const newMessage = game.messages.get(messageId)

    // Only the GM and the owners of the actor can reroll
    if (!actor.isOwner) return

    const canReroll = newMessage.getFlag("world", "canReRoll")
    if (!canReroll) return
    // The message of another user is updated by the active GM
    if (!newMessage.isOwner && !game.users.activeGM) return ui.notifications.warn("CLEENMAIN.notification.rerollNoGM", { localize: true })

    // Get the dice which is rerolled (start at 0)
    const dice = Number(event.currentTarget.dataset.diceNb)

    // Take the existing roll
    let roll = newMessage.rolls[0]

    // rolls[0].terms[0].rolls : simple jet 1 seul Roll, sinon plusieurs Roll, le premier est le jet, les autres les bonus à conserver

    // Get the chat data stored in the message's flag
    let chatData = newMessage.getFlag("world", "reRoll")

    // The rerolled dice, found by its position among the dices of the first roll
    const mainRoll = roll.terms[0].rolls?.[0] ?? roll
    const rerolled = Rolls._rerolledResult(mainRoll, dice)
    if (!rerolled) return

    // Roll 1d6 of the same color
    const newDice = await new Roll("1d6[" + (rerolled.term.flavor ?? "white") + "]", {}).roll()

    // display the roll in Dice So Nice if the module is active
    if (game.modules.get("dice-so-nice")?.active) {
      let synchro = actor.type === "player" || !game.user.isGM
      game.dice3d.showForRoll(newDice, game.user, synchro)
    }

    // The message holds one Roll made of a pool : the attack (or skill, damage) roll first, then the additional damage rolls to keep
    const otherRolls = (roll.terms[0].rolls ?? []).slice(1)
    rerolled.result.result = newDice.total

    // Generate the new result, on the rebuilt roll
    chatData.result = await this.getResult(actor, Rolls._rebuild(mainRoll), null)
    const attackRoll = chatData.result.roll
    let newRolls = [attackRoll, ...otherRolls]

    // Update the reroll number
    chatData.reRollNb = chatData.reRollNb - 1
    chatData.reRollDone = chatData.reRollDone + 1

    // Calculate damage if it's a weapon
    if (chatData.attackRoll && chatData.item.type == "weapon") {
      const item = actor.items.get(chatData.itemId)
      let attackDamage = await item?.calculateRerolleWeaponDamage(
        actor,
        chatData.result.dices,
        newRolls,
        chatData.useHeroism,
        chatData.lethalattack,
        chatData.minorinjury,
        chatData.multipleattacks,
        chatData.badShapeDamageBonus,
        chatData.damageBonus,
        chatData.result.rollbiotech,
      )

      // Kept additional rolls, with the explosive dices rolled again if the number of 6 has changed
      if (attackDamage) newRolls = [attackRoll, ...attackDamage.rolls]

      chatData.damage = attackDamage?.damage
      chatData.damageFormula = attackDamage?.damageFormula
      chatData.damageToolTip = attackDamage ? await Rolls.getDamageTooltip(attackDamage.damageToolTipInfos) : null
    }
    chatData.rolls = newRolls
    roll = Roll.fromTerms([foundry.dice.terms.PoolTerm.fromRolls(newRolls)])

    // If Reroll available, the dices of the new roll
    if (chatData.reRollNb > 0) chatData.reRollDices = Rolls._reRollDices(chatData.result.roll)

    // Create the chat message
    let newChatMessage = await new CemChat(actor).withTemplate("systems/cleenmain/templates/chat/roll-result.hbs").withData(chatData).withRolls(chatData.rolls).create()

    // Update the chat message content, rolls and reroll data
    const changes = {
      content: newChatMessage.content,
      rolls: [JSON.stringify(roll)],
      reRoll: chatData.reRollNb > 0 ? JSON.parse(JSON.stringify(chatData)) : null,
    }
    if (newMessage.isOwner) return Rolls.updateRerolledMessage(newMessage, changes)
    // Only its author and the GM can update a message : the active GM updates it for the owner of the actor
    game.socket.emit(`system.${game.system.id}`, { action: "updateRerolledMessage", messageId, userId: game.user.id, changes })
  }

  /**
   * @description Updates a rerolled message : content, rolls, and reroll data while rerolls remain
   * @param {ChatMessage} message
   * @param {{content: string, rolls: string[], reRoll: Object|null}} changes
   */
  static async updateRerolledMessage(message, { content, rolls, reRoll }) {
    return message.update({ content, rolls, flags: { world: { canReRoll: !!reRoll, reRoll: reRoll ?? _del } } })
  }

  /**
   * @description Socket request of a player to update a rerolled message whose author is another user
   * Handled by the active GM, if the player owns the actor of the message
   * @param {{messageId: string, userId: string, changes: Object}} request
   */
  static async onRerollRequest({ messageId, userId, changes }) {
    if (!game.users.activeGM?.isSelf) return
    const message = game.messages.get(messageId)
    const user = game.users.get(userId)
    if (!message?.getFlag("world", "canReRoll") || !user) return
    const actor = ChatMessage.implementation.getSpeakerActor(message.speaker)
    if (!actor?.testUserPermission(user, "OWNER")) return
    return Rolls.updateRerolledMessage(message, changes)
  }

  /**
   *
   * @param {*} actor
   * @param {*} rollType
   * @param {*} data
   */
  static async simpleDamage(actor, rollType, data) {
    const damageRoll = await new Roll(data.formula, {}).roll()

    let introText
    switch (rollType) {
      case "vehicle-collision":
        introText = game.i18n.localize("CLEENMAIN.chatmessage.damageVehicleCollision")
        break

      case "vehicle-distance":
        introText = game.i18n.localize("CLEENMAIN.chatmessage.damageVehicleDistance")
        break

      default:
        break
    }

    let chatData = {
      owner: data.owner,
      introText: introText,
      actingCharName: data.actingChar.name,
      actingCharImg: data.actingChar.img,
      rolls: [],
      formula: data.formula,
      result: damageRoll.total,
      tooltip: new Handlebars.SafeString(await damageRoll.getTooltip()),
    }

    chatData.rolls[0] = damageRoll

    let newChatMessage = await new CemChat(actor).withTemplate("systems/cleenmain/templates/chat/damage-roll-result.hbs").withData(chatData).withRolls(chatData.rolls).create()
    newChatMessage.display()
  }
}

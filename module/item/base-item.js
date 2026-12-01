import { Rolls } from "../common/rolls.js"
import { DAMAGE_TOOLTIP_SOURCE } from "../common/constants.js"
export default class CemBaseItem extends Item {
  getSystemData(field) {
    return foundry.utils.getProperty(this.system, field)
  }

  get isUnlocked() {
    if (this.getFlag(game.system.id, "SheetUnlocked")) return true
    return false
  }

  /**
   * @description An armor which is not a shield : the protections of armors don't add up (rules, sheet 5), a single one can be active
   * @returns {boolean}
   */
  get isBodyArmor() {
    return this.type === "armor" && this.system.category !== "shield"
  }

  /**
   * @description The other active armor of the actor, which prevents this armor from being active
   * @param {string} category The category this armor will have
   * @returns {Item|undefined}
   */
  _otherActiveArmor(category) {
    if (this.type !== "armor" || category === "shield") return
    // An actor being created (import, duplicate) keeps its armors as they are : it is not yet in its collection
    const actor = this.parent
    if (!(actor?.isToken || actor?.collection?.has(actor.id))) return
    return actor.items.find((i) => i.id !== this.id && i.isBodyArmor && i.system.state === "active")
  }

  /**
   * @inheritDoc
   * A new armor of an actor which already wears an armor is put in the bag instead of being active
   */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false
    if (this.system.state !== "active") return
    const other = this._otherActiveArmor(this.system.category)
    if (!other) return
    this.updateSource({ "system.state": "equipped" })
    ui.notifications.info("CLEENMAIN.notification.armorAddedInBag", { format: { name: this.name, other: other.name } })
  }

  /**
   * @inheritDoc
   * An armor can't become active while the actor already wears another one
   */
  async _preUpdate(changes, options, user) {
    if ((await super._preUpdate(changes, options, user)) === false) return false
    const state = foundry.utils.getProperty(changes, "system.state") ?? this.system.state
    const category = foundry.utils.getProperty(changes, "system.category") ?? this.system.category
    const wasBodyArmorActive = this.isBodyArmor && this.system.state === "active"
    if (state !== "active" || wasBodyArmorActive) return
    const other = this._otherActiveArmor(category)
    if (!other) return
    ui.notifications.warn("CLEENMAIN.notification.armorAlreadyActive", { format: { name: this.name, other: other.name } })
    return false
  }

  /**
   * @name weaponSkillName
   * @description For weapon Item, get the Name
   * @param {*} actor
   * @returns The name of the skill used
   */
  weaponSkillName(actor) {
    if (this.type !== "weapon") return

    const skillId = this.getSystemData("skillId")
    if (!skillId) return
    const skill = actor.items.get(skillId)
    if (skill === undefined || skill.type !== "skill") return
    const skillName = skill.name
    return skillName
  }

  checkNoWeaponSkill(actor) {
    if (this.type !== "weapon") return

    const skillId = this.getSystemData("skillId")
    return skillId ? false : true
  }

  /**
   * @name weaponSkillValue
   * @description For weapon Item, calculates the walue of the skill by using the linked skill
   * @param {*} actor
   * @returns The value of the skill
   */
  weaponSkillValue(actor) {
    if (this.type !== "weapon") return

    if (actor.type === "player") {
      const skill = this.weaponSkill(actor)
      if (skill === undefined || skill.type !== "skill") return
      const skillValue = actor.getSkillValue(skill)
      return skillValue
    }
    if (actor.type === "npc") {
      if (game.settings.get("cleenmain", "advancedRules") && actor.system.elite) return this.getSystemData("skillValueNpcElite")
      return this.getSystemData("skillValue")
    }
  }

  weaponSkill(actor) {
    const skillId = this.getSystemData("skillId")
    if (!skillId) return
    const skill = actor.items.get(skillId)
    return skill
  }

  /**
   * @name weaponDamage
   * @description For weapon Item, calculates the value of the damage
   *  damage = damageBase + melee/range bonus
   * @param {*} actor
   */
  weaponDamage(actor) {
    if (this.type !== "weapon") return

    let damage = this.getSystemData("damageBase")

    if (this.getSystemData("type") === "ranged") {
      damage += " + " + actor.rangedBonus().toString()
    } else if (this.getSystemData("type") === "melee") {
      damage += " + " + actor.meleeBonus().toString()
    }
    return damage
  }

  /**
   * @name calculateWeaponDamage
   * @description For weapon Item, calculates the value of the damage depending of the damageBase and the results of the dices
   *  For a player : damage = damageBase + melee/range bonus
   *  For a npc : damage = damageBase
   * @param {*} actor
   * @param {*} dices The dices results of a roll
   * @param {boolean} useHeroism
   * @param {int} lethalattack Number of Letah Attack boon
   * @param {int} minorinjury  Number of Minor Injury penalty
   * @param {int} multipleattacks Number of Multiple Attacks boon
   * @param {*} badShapeDamageBonus
   * @param {String} damageBonus 0, +1 , +2, +3 D6 added to damage
   * @param {*} rollbiotech 2nd bonus dice for biotech
   * @returns {damage, damageFormula, damageToolTipInfos, rolls} rolls : the additional damage rolls
   */
  async calculateWeaponDamage(actor, dices, useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech) {
    if (this.type !== "weapon") return
    return this._weaponDamage(actor, dices, { useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech }, {})
  }

  /**
   * @description Reads a weapon damage : "2d6+2", "1d6 - 1", "4d6", or a single value "+2"
   * @param {string} formula
   * @returns {{nbDices: int, bonus: int}}
   */
  static parseDamage(formula) {
    const f = (formula ?? "").replace(/\s+/g, "")
    const dices = f.match(/^(\d+)d6([+-]\d+)?$/i)
    if (dices) return { nbDices: parseInt(dices[1]), bonus: dices[2] ? parseInt(dices[2]) : 0 }
    const value = Number(f)
    return { nbDices: 0, bonus: f !== "" && Number.isFinite(value) ? value : 0 }
  }

  /**
   * @name calculateRerolleWeaponDamage
   * @description For weapon Item, calculates the value of the damage WHEN there is a reroll of the attack dices
   * The additional damage rolls of the first attack are kept, except the explosive dices which are rolled again if the number of 6 has changed
   * @param {*} actor
   * @param {*} dices The dices results of the attack roll, after the reroll
   * @param {Roll[]} rolls The rolls of the message : the attack roll, then the additional damage rolls
   * @param {boolean} useHeroism
   * @param {int} lethalattack Number of Letah Attack boon
   * @param {int} minorinjury  Number of Minor Injury penalty
   * @param {int} multipleattacks Number of Multiple Attacks boon
   * @param {*} badShapeDamageBonus
   * @param {String} damageBonus 0, +1 , +2, +3 D6 added to damage
   * @param {*} rollbiotech 2nd bonus dice for biotech
   * @returns {damage, damageFormula, damageToolTipInfos, rolls} rolls : the additional damage rolls, kept or new
   */
  async calculateRerolleWeaponDamage(actor, dices, rolls, useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech) {
    if (this.type !== "weapon") return
    const options = { useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech }
    const previousRolls = CemBaseItem._identifyDamageRolls(rolls?.slice(1) ?? [], options)
    return this._weaponDamage(actor, dices, options, previousRolls)
  }

  /**
   * @description Finds the source of each additional damage roll of a message
   * The rolls are tagged with their source (options.source) ; older messages are read in the order of their creation :
   * damage bonus, explosive, lethal attack, bad shape
   * @param {Roll[]} rolls The additional damage rolls
   * @param {*} options The options of the attack
   * @returns {Object} Roll by DAMAGE_TOOLTIP_SOURCE
   * @private
   */
  static _identifyDamageRolls(rolls, { lethalattack, badShapeDamageBonus, damageBonus }) {
    const previousRolls = {}
    if (rolls.every((r) => r.options?.source)) {
      for (const r of rolls) previousRolls[r.options.source] = r
      return previousRolls
    }
    const queue = [...rolls]
    if (damageBonus > 0) previousRolls[DAMAGE_TOOLTIP_SOURCE.DAMAGE_BONUS] = queue.shift()
    if (queue[0]?.dice[0]?.flavor === "inspired") previousRolls[DAMAGE_TOOLTIP_SOURCE.EXPLOSIVE] = queue.shift()
    if (lethalattack > 0) previousRolls[DAMAGE_TOOLTIP_SOURCE.LETHAL_ATTACK] = queue.shift()
    if (badShapeDamageBonus) previousRolls[DAMAGE_TOOLTIP_SOURCE.BAD_SHAPE] = queue.shift()
    return previousRolls
  }

  /**
   * @description Common damage calculation of the first attack and of the reroll
   *  For a player : damage = damageBase + melee/range bonus
   *  For a npc : damage = damageBase
   * @param {*} actor
   * @param {*} dices The dices results of the attack roll
   * @param {*} options useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech
   * @param {Object} previousRolls Additional damage rolls to keep, by DAMAGE_TOOLTIP_SOURCE
   * @returns {damage, damageFormula, damageToolTipInfos, rolls}
   * @private
   */
  async _weaponDamage(actor, dices, { useHeroism, lethalattack, minorinjury, multipleattacks, badShapeDamageBonus, damageBonus, rollbiotech }, previousRolls) {
    const { nbDices, bonus: baseBonusDamage } = CemBaseItem.parseDamage(this.getSystemData("damageBase"))
    // The attack dices give at most 3 damage dices (rules, sheet 3)
    const nbDamageDices = Math.min(nbDices, 3)
    const sixPlus = this.getSystemData("sixPlus")
    let damageFormula = null
    let damage = 0
    let nbSix = 0
    let rolls = []

    // Kept roll of the first attack, or a new one tagged with its source
    const getRoll = async (source, formula) => {
      const roll = previousRolls[source] ?? (await new Roll(formula, {}, { source }).roll())
      rolls.push(roll)
      return roll
    }
    // Adds an additional damage roll to the damage and the tooltip
    const addRoll = (source, roll) => {
      const rollDices = roll.dice.flatMap((d) => d.results)
      damageToolTipInfos.push(...Rolls.createDamageToolTip(source, roll.dice[0]?.results.length ?? 0, rollDices))
      damage += roll.total
    }

    // Damage ToolTip creation
    let damageToolTipInfos = Rolls.createDamageToolTip(DAMAGE_TOOLTIP_SOURCE.WEAPON, nbDamageDices, dices)

    switch (nbDamageDices) {
      case 1:
        damage += dices[0].result
        if (dices[0].result == 6) nbSix++
        break

      case 2:
        damage += dices[1].result + dices[2].result
        if (dices[1].result == 6) nbSix++
        if (dices[2].result == 6) nbSix++
        break
      case 3:
        damage += dices[0].result + dices[1].result + dices[2].result
        if (dices[0].result == 6) nbSix++
        if (dices[1].result == 6) nbSix++
        if (dices[2].result == 6) nbSix++
        break
      default:
        break
    }

    // Fixed bonus or malus of the weapon : 2d6 + 2, 1d6 - 1, or a single value
    damageFormula = this.getSystemData("damageBase")
    damage += baseBonusDamage

    // Damage bonus for player
    if (actor.type === "player") {
      if (this.getSystemData("type") === "ranged") {
        damageFormula += " + " + actor.rangedBonus().toString()
        damage += actor.rangedBonus()
      } else {
        damageFormula += " + " + actor.meleeBonus().toString()
        damage += actor.meleeBonus()
      }

      // Heroism is the 4th dice
      if (useHeroism) {
        damageFormula += " + 1d6"
        damage += dices[3].result
        if (rollbiotech) {
          damageFormula += " (+1d6 bonus)"
          damage += rollbiotech.total
        }
        damageToolTipInfos.push(...Rolls.createDamageToolTip(DAMAGE_TOOLTIP_SOURCE.HEROISM, 1, dices.slice(3)))
      }
    }

    // More than 3 damage dices : the extra dices are rolled and added (rules, sheet 3)
    if (nbDices > 3) {
      const nbExtra = nbDices - 3
      addRoll(DAMAGE_TOOLTIP_SOURCE.EXTRA_DICES, await getRoll(DAMAGE_TOOLTIP_SOURCE.EXTRA_DICES, nbExtra + (sixPlus ? "d6x" : "d6") + "[black]"))
    }

    // Damage bonus 1, 2 or 3 d6
    if (damageBonus > 0) {
      damageFormula += " + " + damageBonus + "d6"
      addRoll(DAMAGE_TOOLTIP_SOURCE.DAMAGE_BONUS, await getRoll(DAMAGE_TOOLTIP_SOURCE.DAMAGE_BONUS, damageBonus + "d6[black]"))
    }

    // Explosive weapon (6+) : the kept explosive dices are valid only for the same number of 6
    if (sixPlus && nbSix > 0) {
      const previousExplosive = previousRolls[DAMAGE_TOOLTIP_SOURCE.EXPLOSIVE]
      if (previousExplosive && previousExplosive.dice[0]?.number !== nbSix) delete previousRolls[DAMAGE_TOOLTIP_SOURCE.EXPLOSIVE]
      addRoll(DAMAGE_TOOLTIP_SOURCE.EXPLOSIVE, await getRoll(DAMAGE_TOOLTIP_SOURCE.EXPLOSIVE, nbSix + "d6x[inspired]"))
    }

    // Lethal attack boon
    if (lethalattack > 0) {
      let lethalFormula = lethalattack + "d6[black]"
      if (sixPlus) {
        damageFormula += " + " + lethalattack + "d6x"
        lethalFormula = lethalattack + "d6x[black]"
      } else {
        damageFormula += " + " + lethalattack + "d6"
      }
      addRoll(DAMAGE_TOOLTIP_SOURCE.LETHAL_ATTACK, await getRoll(DAMAGE_TOOLTIP_SOURCE.LETHAL_ATTACK, lethalFormula))
    }

    // Bad shape damage bonus from boon
    if (badShapeDamageBonus) {
      let badShapeFormula = badShapeDamageBonus + "[black]"
      if (sixPlus) {
        damageFormula += " + " + badShapeDamageBonus + "x"
        badShapeFormula = badShapeDamageBonus + "x[black]"
      } else {
        damageFormula += " + " + badShapeDamageBonus
      }
      addRoll(DAMAGE_TOOLTIP_SOURCE.BAD_SHAPE, await getRoll(DAMAGE_TOOLTIP_SOURCE.BAD_SHAPE, badShapeFormula))
    }

    // Minor injury penalty
    if (minorinjury > 0) {
      damage = Math.ceil(damage / 2)
    }

    // Multiple attacks
    if (multipleattacks > 0) {
      damage = Math.ceil(damage / 2)
    }

    return {
      damage: damage,
      damageFormula: damageFormula,
      damageToolTipInfos: damageToolTipInfos,
      rolls: rolls,
    }
  }

  getArmorMalus(actor) {
    if (this.type != "armor") return null
    let malus = 0
    if (this.system.category === "war") {
      if (!actor.isTrainedWithWarArmor() && !actor.isTrainedWithHeavyArmor()) malus += 2
    } else if (this.system.category === "heavy") {
      if (!actor.isTrainedWithHeavyArmor()) {
        if (actor.isTrainedWithWarArmor()) {
          malus += 2
        } else malus += 4
      }
    }
    return malus
  }
}

export default function registerHandlebarsHelpers() {
  Handlebars.registerHelper("isSettingEnabled", function (configKey) {
    return game.settings.get("cleenmain", configKey)
  })

  Handlebars.registerHelper("getWeaponSkillName", function (actor, item) {
    const it = actor.items.get(item._id)
    return it.weaponSkillName(actor)
  })

  Handlebars.registerHelper("checkNoWeaponSkill", function (actor, item) {
    const it = actor.items.get(item._id)
    return it.checkNoWeaponSkill(actor)
  })

  Handlebars.registerHelper("getWeaponSkill", function (actor, item) {
    const it = actor.items.get(item._id)
    return it.weaponSkillValue(actor)
  })

  Handlebars.registerHelper("getWeaponDamage", function (actor, item) {
    const it = actor.items.get(item._id)
    return it.weaponDamage(actor)
  })

  Handlebars.registerHelper("getDefenceValue", function (actor) {
    return actor.defence
  })

  Handlebars.registerHelper("getSkillValue", function (actor, item) {
    const skillValue = actor.getSkillValue(item)
    return skillValue
  })

  Handlebars.registerHelper("getArmorMalus", function (actor, item) {
    const it = actor.items.get(item._id)
    return it.getArmorMalus(actor)
  })
}

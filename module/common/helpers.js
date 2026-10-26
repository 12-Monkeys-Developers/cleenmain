export default function registerHandlebarsHelpers() {

    // if not
    Handlebars.registerHelper('ifn', function (v1, options) {
        if (!v1) return options.fn(this);
        else return options.inverse(this);
    });

    // if equal
    Handlebars.registerHelper('ife', function (v1, v2, options) {
        if (v1 === v2) return options.fn(this);
        else return options.inverse(this);
    });

    Handlebars.registerHelper('isSettingEnabled', function(configKey) {
		return game.settings.get('cleenmain', configKey);
	});    

    Handlebars.registerHelper('getCategoryLabel', function(type, category) {
        if (type === "armor") {
            return game.i18n.localize("CLEENMAIN.armor.category."+category);
        }
        else if (type === "weapon") {
            return game.i18n.localize("CLEENMAIN.weapon.category."+category);
        }        
    });

    Handlebars.registerHelper('getCheckboxIcon', function (value) {
        if (value) return "fas fa-square";
        return "far fa-square";
    });

    Handlebars.registerHelper('getWeaponSkillName', function (actor, item) {
       const it = actor.items.get(item._id);
       return it.weaponSkillName(actor);
    });

    Handlebars.registerHelper('checkNoWeaponSkill', function (actor, item) {
       const it = actor.items.get(item._id);
       return it.checkNoWeaponSkill(actor);
    });

    Handlebars.registerHelper('getWeaponSkill', function (actor, item) {
        const it = actor.items.get(item._id);
        return it.weaponSkillValue(actor);
    });

    Handlebars.registerHelper('getWeaponDamage', function (actor, item) {
       const it = actor.items.get(item._id);       
       return it.weaponDamage(actor);
    });

    Handlebars.registerHelper('getDefenceValue', function (actor) {
       return actor.defence;
    });

    Handlebars.registerHelper('getSkillValue', function (actor, item) {
        const skillValue = actor.getSkillValue(item);
       return skillValue;
    });

    Handlebars.registerHelper('isNotEmptyString', function (value) {
        if (value === null ) return false;
        if (value === "") return false;
        return true;
    });

    Handlebars.registerHelper('getArmorMalus', function (actor, item) {
        const it = actor.items.get(item._id);
        return it.getArmorMalus(actor);
    });
}

import { ROLL_TYPE } from "./constants.js";

/**
 * @description Hook hotbarDrop : dropping a weapon of an actor on the hotbar creates a macro to use it
 *  Click : attack roll ; SHIFT + Click : damage roll (player) ; CTRL + Click : open the weapon sheet
 * Other documents (actor, journal...) are left to the core, which creates a macro toggling their sheet
 * @param {Hotbar} bar
 * @param {object} data The drag data
 * @param {number} slot The hotbar slot
 * @returns {false|undefined} false when the system handles the drop
 */
export default function onHotbarDrop(bar, data, slot) {
  if (data.type !== "Item") return;
  // A weapon of a compendium actor is not loaded : left to the core
  const item = fromUuidSync(data.uuid, { strict: false });
  if (item?.type !== "weapon" || !item.actor) return;
  createWeaponMacro(item, slot);
  return false;
}

/**
 * @description Uses a weapon from a hotbar macro, according to the modifier key held down
 * @param {string} uuid The weapon uuid
 */
export async function useWeapon(uuid) {
  const item = await fromUuid(uuid);
  if (!item?.actor?.isOwner) return ui.notifications.warn("CLEENMAIN.notification.macroWeaponUnavailable", { localize: true });
  if (game.keyboard.isModifierActive("CONTROL")) return item.sheet.render(true);
  if (game.keyboard.isModifierActive("SHIFT") && item.actor.isPlayer()) return item.actor.check(item.id, ROLL_TYPE.DAMAGE);
  return item.actor.check(item.id, ROLL_TYPE.ATTACK);
}

/**
 * @description Creates the macro of a weapon, or reuses the existing one, and assigns it to the slot
 *  All macros are flaged with a cleenmain.macro flag at true
 * @param {Item} item The weapon
 * @param {number} slot
 */
async function createWeaponMacro(item, slot) {
  const command = `await game.cleenmain.macros.useWeapon("${item.uuid}");`;
  let macro = game.macros.find((m) => m.command === command);
  macro ??= await Macro.implementation.create(
    {
      name: `${item.name} (${item.actor.name})`,
      type: CONST.MACRO_TYPES.SCRIPT,
      img: item.img,
      command,
      flags: { cleenmain: { macro: true } },
    },
    { renderSheet: false }
  );
  return game.user.assignHotbarMacro(macro, slot);
}

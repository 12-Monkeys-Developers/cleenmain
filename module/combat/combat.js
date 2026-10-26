/** Order of the combatants by actor type : players, then npcs, then vehicles */
const TYPE_ORDER = { player: 0, npc: 1, vehicle: 2 };

export default class CemCombat extends Combat {

    /**
     * @description Sort the combatants
     * First : combatant which have not acted
     * Second : combat which have already acted
     * In each group, it's player, then npc, then vehicle
     * For the same type it's ordered by name
     * @param {*} a Combatant
     * @param {*} b Combatabt
     * @returns -1 if a is before b, elsewhere 1
     * @override
     */
    _sortCombatants(a, b) {

        const hasActedA = a.getFlag("world", "hasActed") ?? false;
        const hasActedB = b.getFlag("world", "hasActed") ?? false;
        if (hasActedA !== hasActedB) return hasActedA ? 1 : -1;

        // A combatant whose actor was deleted has no type
        const rankA = TYPE_ORDER[a.actor?.type] ?? 3;
        const rankB = TYPE_ORDER[b.actor?.type] ?? 3;
        if (rankA !== rankB) return rankA - rankB;

        return (a.name ?? "").localeCompare(b.name ?? "");
    }

    /**
     * @description Reset the hasActed flag to false to all combattants, then start the next round
     * @override
     */
    async nextRound() {
        await this.updateEmbeddedDocuments("Combatant", this.combatants.map((c) => ({ _id: c.id, "flags.world.hasActed": false })));
        return super.nextRound();
    }

}

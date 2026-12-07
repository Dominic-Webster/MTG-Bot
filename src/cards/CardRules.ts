const copyLimits = new Map<string, number>([
    ["Relentless Rats", Infinity],
    ["Rat Colony", Infinity],
    ["Shadowborn Apostle", Infinity],
    ["Persistent Petitioners", Infinity],
    ["Dragon's Approach", Infinity],
    ["Seven Dwarves", 7],
    ["Nazgûl", 9]
]);

export function getCopyLimit(name: string): number {
    return copyLimits.get(name) ?? 1;
}
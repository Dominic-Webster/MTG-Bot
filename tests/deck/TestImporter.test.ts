import { describe, it, expect } from "vitest";
import { TextImporter } from "../../src/deck/imports/TextImporter.js";
import { CardDatabase } from "../../src/cards/CardDatabase.js";
import { DeckValidator } from "../../src/deck/DeckValidator.js";
import { vi } from "vitest";
import type { Card } from "../../src/cards/Card.js";


function createTestCard(name: string): Card {
    return {
        id: name,
        name,
        manaCost: "",
        manaValue: 0,
        types: ["Creature"],
        supertypes: name === "Elder Owyn Lyons" ? ["Legendary"] : [],
        subtypes: [],
        colors: [],
        colorIdentity: [],
        oracleText: "",
        copyLimit: 1,
        partnerAbilities: [],
        canBeCommander: false
    };
}

function createTestImporter(): TextImporter {
    const database = new CardDatabase();

    vi.spyOn(database, "fetchCardByName").mockImplementation(
        async (name) => createTestCard(name)
    );

    return new TextImporter(database);
}

describe("TextImporter", () => {
    it("imports an Archidekt decklist", async () => {
        const importer = createTestImporter();

        const decklist = `
1x Elder Owyn Lyons (pip) 103 [Commander{top}]
9x Island (mdd) 294 [Land]
13x Plains (mdd) 292 [Land]
1x Sol Ring (trc) 499 [Ramp]
1x Ponder (trc) 440 [Draw]
`;

        const deck = await importer.importDeck(decklist);

        expect(deck.getCommanderCount()).toBe(1);
        expect(deck.getCommanders()[0]?.name).toBe("Elder Owyn Lyons");

        expect(deck.getCardCount()).toBe(25);
        expect(deck.getCardCopies(deck.getCards()[0]!)).toBe(1);

        const validator = new DeckValidator();
        expect(validator.validateDeck(deck).isValid).toBe(false);
    });

    it("imports multiple copies of the same card", async () => {
        const importer = createTestImporter();

        const decklist = `
1x Elder Owyn Lyons (pip) 103 [Commander{top}]
4x Island (mdd) 294 [Land]
`;

        const deck = await importer.importDeck(decklist);

        const island = deck.getCards().find(
            card => card.name === "Island"
        );

        expect(island).toBeDefined();
        expect(deck.getCardCopies(island!)).toBe(4);
    });

    it("imports multiple commanders", async () => {
        const importer = createTestImporter();

        const decklist = `
1x Tymna the Weaver (cmr) 295 [Commander{top}]
1x Thrasios, Triton Hero (c16) 46 [Commander{top}]
1x Sol Ring (trc) 499 [Ramp]
`;

        const deck = await importer.importDeck(decklist);

        expect(deck.getCommanderCount()).toBe(2);

        const commanders = deck.getCommanders();

        expect(commanders.map(card => card.name)).toContain("Tymna the Weaver");
        expect(commanders.map(card => card.name)).toContain("Thrasios, Triton Hero");

        expect(deck.getCardCount()).toBe(3);
    });

    it("rejects malformed decklist lines", async () => {
        const importer = createTestImporter();

        const decklist = `
1x Elder Owyn Lyons (pip) 103 [Commander{top}]
Invalid Card Entry
`;

        await expect(importer.importDeck(decklist)).rejects.toThrow(
            "Invalid decklist line"
        );
    });

    it("handles Windows-style line endings", async () => {
        const importer = createTestImporter();

        const decklist =
"1x Elder Owyn Lyons (pip) 103 [Commander{top}]\r\n" +
"4x Island (mdd) 294 [Land]\r\n" +
"1x Sol Ring (trc) 499 [Ramp]";

        const deck = await importer.importDeck(decklist);

        expect(deck.getCommanderCount()).toBe(1);
        expect(deck.getCardCount()).toBe(6);
    });
});
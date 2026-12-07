import { describe, it, expect, vi, afterEach } from "vitest";
import { CardDatabase } from "../../src/cards/CardDatabase.js";

describe("CardDatabase", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("does not fetch the same card twice", async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({
                id: "test-id",
                name: "Sol Ring",
                mana_cost: "{1}",
                cmc: 1,
                type_line: "Artifact",
                colors: [],
                color_identity: [],
                oracle_text: ""
            })
        });

        vi.stubGlobal("fetch", fetchMock);

        const database = new CardDatabase();

        const firstCard = await database.fetchCardByName("Sol Ring");
        const secondCard = await database.fetchCardByName("Sol Ring");

        expect(firstCard).toBe(secondCard);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("does not fetch the same card twice simultaneously", async () => {
        const fetchMock = vi.fn().mockImplementation(async () => {
            await new Promise(resolve => setTimeout(resolve, 100));

            return {
                ok: true,
                json: async () => ({
                    id: "test-id",
                    name: "Sol Ring",
                    mana_cost: "{1}",
                    cmc: 1,
                    type_line: "Artifact",
                    colors: [],
                    color_identity: [],
                    oracle_text: ""
                })
            };
        });

        vi.stubGlobal("fetch", fetchMock);

        const database = new CardDatabase();

        await Promise.all([
            database.fetchCardByName("Sol Ring"),
            database.fetchCardByName("Sol Ring")
        ]);

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("allows retrying a failed request", async () => {
        const fetchMock = vi.fn()
            .mockResolvedValueOnce({
                ok: false,
                status: 404,
                text: async () => "Card not found"
            })
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({
                    id: "test-id",
                    name: "Sol Ring",
                    mana_cost: "{1}",
                    cmc: 1,
                    type_line: "Artifact",
                    colors: [],
                    color_identity: [],
                    oracle_text: ""
                })
            });

        vi.stubGlobal("fetch", fetchMock);

        const database = new CardDatabase();

        await expect(
            database.fetchCardByName("Sol Ring")
        ).rejects.toThrow("Failed to fetch card");

        const card = await database.fetchCardByName("Sol Ring");

        expect(card.name).toBe("Sol Ring");
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it("fetches different cards independently", async () => {
        const fetchMock = vi.fn().mockImplementation(async (url: string) => {
            const isSolRing = url.includes("Sol%20Ring");

            return {
                ok: true,
                json: async () => ({
                    id: isSolRing ? "sol-ring-id" : "ponder-id",
                    name: isSolRing ? "Sol Ring" : "Ponder",
                    mana_cost: isSolRing ? "{1}" : "{U}",
                    cmc: 1,
                    type_line: isSolRing ? "Artifact" : "Sorcery",
                    colors: isSolRing ? [] : ["U"],
                    color_identity: isSolRing ? [] : ["U"],
                    oracle_text: ""
                })
            };
        });

        vi.stubGlobal("fetch", fetchMock);

        const database = new CardDatabase();

        const [solRing, ponder] = await Promise.all([
            database.fetchCardByName("Sol Ring"),
            database.fetchCardByName("Ponder")
        ]);

        expect(solRing.name).toBe("Sol Ring");
        expect(ponder.name).toBe("Ponder");
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });
});
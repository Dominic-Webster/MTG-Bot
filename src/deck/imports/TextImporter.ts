import type { DeckImporter } from "./DeckImporter.js";
import { Deck } from "../Deck.js";
import type { CardDatabase } from "../../cards/CardDatabase.js";

interface ImportedCard {
    name: string;
    quantity: number;
    categories: string[];
    isCommander: boolean;
}

export class TextImporter implements DeckImporter {
    constructor(private cardDatabase: CardDatabase) {}

    public async importDeck(input: string): Promise<Deck> {
        const deck = new Deck("Imported Deck");
        const lines = input.split("\n");

        for (const line of lines) {
            const trimmedLine = line.trim();

            if (trimmedLine === "") continue;

            const importedCard = this.parseLine(line);

            const card = await this.cardDatabase.fetchCardByName(
                importedCard.name
            );

            if (importedCard.isCommander) {
                deck.addCommander(card);
            } else {
                for (let i = 0; i < importedCard.quantity; i++) {
                    deck.addCard(card);
                }
            }
        }

        return deck;
    }

    private parseLine(line: string): ImportedCard {
        const match = line.match(/^(\d+)x\s+(.+?)\s+\([^)]+\)\s+\S+\s+\[([^\]]+)\]/);

        if (!match) {
            throw new Error(`Invalid decklist line: ${line}`);
        }

        const quantity = Number(match[1]);
        const name = match[2]!;
        const categoryText = match[3]!;

        const categories = categoryText
            .split(",")
            .map(category => category.replace(/\{.*\}/, "").trim());

        const isCommander = categories.includes("Commander");

        return {
            name,
            quantity,
            categories,
            isCommander
        };
    }
}
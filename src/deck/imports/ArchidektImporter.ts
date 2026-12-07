import type { DeckImporter } from "./DeckImporter.js";
import type { Deck } from "../Deck.js";
import type { CardDatabase } from "../../cards/CardDatabase.js";

export class ArchidektImporter implements DeckImporter {
    constructor(private cardDatabase: CardDatabase) {}

    public async importDeck(input: string): Promise<Deck> {
        // Import implementation
        throw new Error("Not Implemented");
    }
}
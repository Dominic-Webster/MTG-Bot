import type { Deck } from "../Deck.js"


export interface DeckImporter {
    importDeck(input: string): Promise<Deck>;
}
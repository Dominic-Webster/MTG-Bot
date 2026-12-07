
import { CardDatabase } from "./cards/CardDatabase.js";
import { Deck } from "./deck/Deck.js";
import { DeckValidator } from "./deck/DeckValidator.js";
import { CommanderValidator } from "./deck/CommanderValidator.js";

const database = new CardDatabase();
const deckValidator = new DeckValidator();
const commanderValidator = new CommanderValidator();

async function main() {
    // Fetch cards
    const solRing = await database.fetchCardByName("Sol Ring");
    const tymna = await database.fetchCardByName("Tymna The Weaver");
    const swamp = await database.fetchCardByName("Swamp");
    // const leo = await database.fetchCardByName("Leonardo, the Balance");
    const rats = await database.fetchCardByName("Relentless Rats");
    // const commodor  = await database.fetchCardByName("Commodore Guff");

    // Create test deck
    const deck = new Deck("Test Commander Deck");

    console.log(tymna)

    // // Add commander
    deck.setCommanders([tymna]);

    deck.addCard(rats);
    deck.addCard(rats);
    deck.addCard(rats);


    // Add multiple basic lands
    for (let i = 0; i < 96; i++) {
        deck.addCard(swamp);
    }

    // Run validation
    console.log("Deck:", deck.name);
    console.log("Card count:", deck.getCardCount());

    console.log("Valid: ", deckValidator.validateDeck(deck));
}

main();

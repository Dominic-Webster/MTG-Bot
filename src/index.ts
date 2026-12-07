
import { CardDatabase } from "./cards/CardDatabase.js";
import { Deck } from "./deck/Deck.js";
import { DeckValidator } from "./deck/DeckValidator.js";
import { CommanderValidator } from "./deck/CommanderValidator.js";

const database = new CardDatabase();
const deckValidator = new DeckValidator();
const commanderValidator = new CommanderValidator();

async function main() {
    // Fetch cards
    const elder = await database.fetchCardByName("Elder Owyn Lyons");
    const ponder = await database.fetchCardByName("Ponder");
    const island = await database.fetchCardByName("Island");
    // const leo = await database.fetchCardByName("Leonardo, the Balance");
    const rats = await database.fetchCardByName("Relentless Rats");
    // const commodor  = await database.fetchCardByName("Commodore Guff");

    // Create test deck
    const deck = new Deck("Test Commander Deck");

    console.log(elder)

    // // Add commander
    deck.setCommanders([elder]);

    deck.addCard(ponder);


    // Add multiple basic lands
    for (let i = 0; i < 98; i++) {
        deck.addCard(island);
    }

    // Run validation
    console.log("Deck:", deck.name);
    console.log("Card count:", deck.getCardCount());

    console.log("Valid: ", deckValidator.validateDeck(deck));
}

main();

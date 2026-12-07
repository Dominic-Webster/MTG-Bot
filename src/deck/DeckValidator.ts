import type { Deck } from "./Deck.js"
import type { Card } from "../cards/Card.js"
import { CommanderValidator } from "./CommanderValidator.js";


export interface DeckValidationResult {
    isValid: boolean;
    errors: string[];
}


export class DeckValidator {
    public validateDeck(deck: Deck): DeckValidationResult {
        const errors: string[] = [];
        const commanderValidator = new CommanderValidator();

        if (!this.validateDeckSize(deck)) {
            errors.push("Invalid deck size.");
        }

        const copy = this.validateSingleton(deck);

        if (copy) {
            errors.push(`${copy.name} has too many copies.`);
        }
        
        if (!commanderValidator.validateCommanderCount(deck)) {
            errors.push("Ineligible amount of commanders.");
        }
        
        if (!commanderValidator.validateCommanderEligibility(deck)) {
            errors.push("Ineligible commander.");
        }
        
        if (!commanderValidator.validateCommanderPairing(deck)) {
            errors.push("Invalid commander pairing.");
        }

        if (!this.validateColorIdentity(deck)) {
            errors.push("Color identity not followed.");
        }
        
        return {
            isValid: errors.length === 0,
            errors
        };
    }

    public validateDeckSize(deck: Deck): boolean {
        return deck.getCardCount() === deck.getMaxSize();
    }

    public validateSingleton(deck: Deck): Card | undefined {
        for (const card of deck.getCards()) {
            if (card.supertypes.includes("Basic")) {
                continue;
            }
            
            if (deck.getCardCopies(card) > card.copyLimit) {
                return card;
            }
        }

        return undefined;
    }

    public validateColorIdentity(deck: Deck): boolean {
        const commanders = deck.getCommanders()

        if (commanders.length === 0){
            return false;
        }

        const commanderColors = new Set(
            commanders.flatMap(commander => commander.colorIdentity)
        );

        for (const card of deck.getCards()) {
            const isLegal = card.colorIdentity.every(color =>
                commanderColors.has(color)
            );

            if (!isLegal) {
                return false;
            }
        }

        return true;
    }
}
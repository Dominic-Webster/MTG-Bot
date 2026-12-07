import type { Deck } from "./Deck.js"
import type { PartnerAbility } from "../cards/Card.js";

export class CommanderValidator {
    public validateCommanderEligibility(deck: Deck): boolean {
        const commanders = deck.getCommanders();

        if (commanders.length === 0) {
            return false;
        }

        for (const commander of commanders) {
            const isLegendaryCreature =
                commander.supertypes.includes("Legendary") &&
                commander.types.includes("Creature");

            const isLegendaryBackground =
                commander.supertypes.includes("Legendary") &&
                commander.types.includes("Enchantment") &&
                commander.subtypes.includes("Background");

            const isBackgroundPair =
                commanders.length === 2 &&
                isLegendaryBackground &&
                commanders.some(card =>
                    card.partnerAbilities.includes("Choose a Background")
                );

            if (!isLegendaryCreature && !isBackgroundPair && !commander.canBeCommander) {
                return false;
            }
        }

        return true;
    }

    public validateCommanderCount(deck: Deck): boolean {
        const count = deck.getCommanderCount();
        return count >= 1 && count <= 2;
    }

    public validateCommanderPairing(deck: Deck): boolean {
        const commanders = deck.getCommanders();

        if (commanders.length === 0 || commanders.length > 2) {
            return false;
        }

        if (commanders.length === 1) {
            return true;
        }

        const [first, second] = commanders;

        if (!first || !second) {
            return false;
        }

        // Choose a Background
        const firstChoosesBackground =
            first.partnerAbilities.includes("Choose a Background");

        const secondChoosesBackground =
            second.partnerAbilities.includes("Choose a Background");

        const firstIsBackground =
            first.supertypes.includes("Legendary") &&
            first.types.includes("Enchantment") &&
            first.subtypes.includes("Background");

        const secondIsBackground =
            second.supertypes.includes("Legendary") &&
            second.types.includes("Enchantment") &&
            second.subtypes.includes("Background");

        if (
            (firstChoosesBackground && secondIsBackground) ||
            (secondChoosesBackground && firstIsBackground)
        ) {
            return true;
        }

        // Doctor's companion
        const firstIsDoctorsCompanion =
            first.partnerAbilities.includes("Doctor's companion");

        const secondIsDoctorsCompanion =
            second.partnerAbilities.includes("Doctor's companion");

        const firstIsDoctor =
            first.supertypes.includes("Legendary") &&
            first.types.includes("Creature") &&
            first.subtypes.includes("Time") &&
            first.subtypes.includes("Lord") &&
            first.subtypes.includes("Doctor");

        const secondIsDoctor =
            second.supertypes.includes("Legendary") &&
            second.types.includes("Creature") &&
            second.subtypes.includes("Time") &&
            second.subtypes.includes("Lord") &&
            second.subtypes.includes("Doctor");

        if (
            (firstIsDoctorsCompanion && secondIsDoctor) ||
            (secondIsDoctorsCompanion && firstIsDoctor)
        ) {
            return true;
        }

        // Regular Partner
        if (
            first.partnerAbilities.includes("Partner") &&
            second.partnerAbilities.includes("Partner")
        ) {
            return true;
        }

        // Partner variants
        const partnerVariants = [
            "Partner—Survivors",
            "Partner—Friends forever",
            "Partner—Father & son",
            "Partner—Character select"
        ];

        for (const ability of partnerVariants) {
            if (
                first.partnerAbilities.includes(ability as PartnerAbility) &&
                second.partnerAbilities.includes(ability as PartnerAbility)
            ) {
                return true;
            }
        }

        // Friends forever (older card wording)
        if (
            first.partnerAbilities.includes("Friends forever") &&
            second.partnerAbilities.includes("Friends forever")
        ) {
            return true;
        }

        // Partner With: both cards must name each other
        if (
            first.partnerAbilities.includes("Partner With") &&
            second.partnerAbilities.includes("Partner With") &&
            first.partnerWith?.toLowerCase() === second.name.toLowerCase() &&
            second.partnerWith?.toLowerCase() === first.name.toLowerCase()
        ) {
            return true;
        }

        return false;
    }
}

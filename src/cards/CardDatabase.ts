import type { Card, Color, CardType, PartnerAbility } from "./Card.js";
import type { ScryfallCard } from "./ScryfallCard.js";
import { getCopyLimit } from "./CardRules.js";


export class CardDatabase {
    private cards: Map<string, Card> = new Map();
    private pendingRequests: Map<string, Promise<Card>> = new Map();

    public addCard(card: Card): void {
        this.cards.set(card.id, card);
    }

    public getCardByID(id : string): Card | undefined {
        return this.cards.get(id);
    }

    // Get card data from Scryfall
    public async fetchCardByName(name: string): Promise<Card> {
        const cacheKey = name.trim().toLowerCase();

        // Check completed cards
        const existingCard = Array.from(this.cards.values()).find(
            card => card.name.toLowerCase() === cacheKey
        );

        if (existingCard) {
            return existingCard;
        }

        // Check requests currently in progress
        const pendingRequest = this.pendingRequests.get(cacheKey);

        if (pendingRequest) {
            return pendingRequest;
        }

        // Start a new request and store its promise
        const request = this.fetchAndCacheCard(name);
        this.pendingRequests.set(cacheKey, request);

        try {
            return await request;
        } finally {
            // Remove the pending request once it finishes
            this.pendingRequests.delete(cacheKey);
        }
    }

    private async fetchAndCacheCard(name: string): Promise<Card> {
        const url = `https://api.scryfall.com/cards/named?exact=${encodeURIComponent(name)}`;

        const response = await fetch(url, {
            headers: {
                "User-Agent": "MTG-Bot/1.0",
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            const errorBody = await response.text();

            throw new Error(
                `Failed to fetch card: ${name}. Status: ${response.status}. Response: ${errorBody}`
            );
        }

        const data: ScryfallCard = await response.json();
        const card = this.convertCard(data);

        this.addCard(card);

        return card;
    }

    // Convert Scryfall JSON into our Card interface
    private convertCard(data: ScryfallCard): Card {
        const card: Card = {
            id: data.id,
            name: data.name,

            manaCost: data.mana_cost,
            manaValue: data.cmc,

            ...this.convertTypeLine(data.type_line),

            colors: this.convertColors(data.colors),
            colorIdentity: this.convertColors(data.color_identity),

            oracleText: data.oracle_text,
            copyLimit: getCopyLimit(data.name),
            partnerAbilities: this.convertPartnerAbilities(data.oracle_text),

            canBeCommander: this.convertCommanderEligibility(data.name, data.oracle_text)
        };

        const partnerWith = this.convertPartnerWith(data.oracle_text);

        if (partnerWith !== undefined) {
            card.partnerWith = partnerWith;
        }

        if (data.power !== undefined) {
            card.power = data.power;
        }

        if (data.toughness !== undefined) {
            card.toughness = data.toughness;
        }

        if (data.loyalty !== undefined) {
            card.loyalty = data.loyalty;
        }

        return card;
    }

    // Convert Scryfall color abbreviations into our Color type
    private convertColors(colors: string[]): Color[] {
        return colors.map(color => {
            switch (color) {
                case "W": return "White";
                case "U": return "Blue";
                case "B": return "Black";
                case "R": return "Red";
                case "G": return "Green";
                default: throw new Error(`Unknown color: ${color}`);
            }
        });
    }

    private convertTypeLine(typeLine: string): {
        types: CardType[];
        supertypes: string[];
        subtypes: string[];
    } {
        // Separate the main types from the subtypes
        const [mainPart = "", subtypePart] = typeLine.split("—").map(part => part.trim());

        const words = mainPart.split(" ");

        const supertypes = ["Basic", "Legendary", "Snow", "World", "Ongoing"];

        return {
            supertypes: words.filter(word => supertypes.includes(word)),
            types: words.filter(word => !supertypes.includes(word)) as CardType[],
            subtypes: subtypePart ? subtypePart.split(" ") : []
        };
    }

    private convertCommanderEligibility(name: string, oracleText: string): boolean {
        return oracleText.toLowerCase().includes(
            `${name.toLowerCase()} can be your commander`
        );
    }

    private convertPartnerAbilities(oracleText: string): PartnerAbility[] {
        const abilities: PartnerAbility[] = [];

        const text = oracleText.toLowerCase();

        if (/^partner\s*\(/im.test(text)) {
            abilities.push("Partner");
        }

        const partnerVariants = [
            "Survivors",
            "Friends forever",
            "Father & son",
            "Character select"
        ] as const;

        for (const variant of partnerVariants) {
            if (text.includes(`partner—${variant.toLowerCase()}`)) {
                abilities.push(`Partner—${variant}`);
            }
        }

        if (/^partner with\s/im.test(text)) {
            abilities.push("Partner With");
        }

        if (/^friends forever/im.test(text)) {
            abilities.push("Friends forever");
        }

        if (/^choose a background/im.test(text)) {
            abilities.push("Choose a Background");
        }

        if (/^doctor's companion/im.test(text)) {
            abilities.push("Doctor's companion");
        }

        return abilities;
    }

    private convertPartnerWith(oracleText: string): string | undefined {
        const match = oracleText.match(
            /^Partner with\s+(.+?)(?:\s*\(.*\))?$/im
        );

        return match?.[1]?.trim();
    }

}
export type Color =
    | "White"
    | "Blue"
    | "Black"
    | "Red"
    | "Green";

export type CardType =
    | "Creature"
    | "Instant"
    | "Sorcery"
    | "Artifact"
    | "Enchantment"
    | "Planeswalker"
    | "Land";

export type PartnerAbility =
    | "Partner"
    | "Partner With"
    | "Partner—Survivors"
    | "Partner—Friends forever"
    | "Partner—Father & son"
    | "Partner—Character select"
    | "Friends forever"
    | "Choose a Background"
    | "Doctor's companion";


export interface Card {
    id: string;
    name: string;

    manaCost: string;
    manaValue: number;

    types: CardType[];
    supertypes: string[];
    subtypes: string[];

    colors: Color[];
    colorIdentity: Color[];

    oracleText: string;
    
    copyLimit: number;
    partnerAbilities: PartnerAbility[];
    partnerWith?: string;
    canBeCommander: boolean;

    power?: string;
    toughness?: string;
    loyalty?: string;
}

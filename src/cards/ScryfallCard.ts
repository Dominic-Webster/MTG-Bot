export interface ScryfallCard {
    id: string;
    name: string;

    mana_cost: string;
    cmc: number;

    type_line: string;

    colors: string[];
    color_identity: string[];

    oracle_text: string;

    power?: string;
    toughness?: string;
    loyalty?: string;
}
import type { Card, CardType } from "../cards/Card.js";
import { CardDatabase } from "../cards/CardDatabase.js";

export class Deck {
    public name: string = "";
    private commanders: Card[] = [];
    private cards: Card[] = [];
    private maxSize: number = 100;

    constructor(name: string) {
        this.name = name;
    }

    public addCommander(card: Card): void {
        this.commanders.push(card);
    }

    public setCommanders(cards: Card[]): void {
        this.commanders = cards;
    }

    public getCommanders(): Card[] {
        return [...this.commanders];
    }

    public getCommanderCount(): number {
        return this.commanders.length;
    }

    public setMaxSize(size: number): void {
        if (size > 0){
            this.maxSize = size;
        }
    }

    public getMaxSize(): number {
        return this.maxSize;
    }

    public addCard(card: Card): void {
        this.cards.push(card);
    }

    public getCards(): Card[] {
        return [...this.commanders, ...this.cards];
    }

    public removeCard(card: Card): boolean {
        const cardIndex = this.cards.findIndex(
            existingCard => existingCard.id === card.id
        );

        if (cardIndex === -1) {
            return false;
        }

        this.cards.splice(cardIndex, 1);
        return true;
    }

    public getCardCount(): number {
        return this.cards.length + this.commanders.length;
    }
    
    public getCardCopies(card: Card): number {
        let count = 0;

        this.commanders.forEach(existingCommander => {
            if (existingCommander.name === card.name) {
                count++;
            }
        });

        this.cards.forEach(existingCard => {
            if (existingCard.name === card.name) {
                count++;
            }
        });

        return count;
    }

    public getCardsByType(type: CardType): Card[] {
        return this.cards.filter(card => card.types.includes(type));
    }

    public getCardsByManaValue(manaValue: number): Card[] {
        return this.cards.filter(card => card.manaValue === manaValue);
    }

    public getManaCurve(): Map<number, number> {
        const manaCurve = new Map<number, number>();

        for (const card of this.cards) {
            if (card.types.includes("Land")) {
                continue;
            }

            const currentCount = manaCurve.get(card.manaValue) ?? 0;
            manaCurve.set(card.manaValue, currentCount + 1);
        }

        return manaCurve;
    }

    public getAverageManaValue(): number {
        let totalMana = 0;
        let count = 0;

        for (const card of this.cards) {
            if (card.types.includes("Land")) {
                continue;
            }

            totalMana += card.manaValue;
            count += 1;
        }

        if (count === 0){
            return 0;
        }

        return totalMana / count;
    }
}
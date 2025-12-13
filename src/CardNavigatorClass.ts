import type {
  Card,
  ListNode,
  CardNavigatorOptions,
  OnEndCallback,
  CardEventListener,
  CardEvent,
} from './types.js';

export class CardNavigator {
  private head: ListNode<Card> | null = null;
  private currentNode: ListNode<Card> | null = null;
  private size: number = 0;
  private onEndCallback: OnEndCallback | undefined;
  private eventListener: CardEventListener | undefined;

  constructor(cards: Card[], options?: CardNavigatorOptions) {
    if (cards.length === 0) {
      return;
    }

    this.onEndCallback = options?.onEnd;
    this.eventListener = options?.onEvent;

    let prevNode: ListNode<Card> | null = null;

    for (const card of cards) {
      const node: ListNode<Card> = {
        data: card,
        next: null,
        prev: prevNode,
      };

      if (prevNode) {
        prevNode.next = node;
      } else {
        this.head = node;
      }

      prevNode = node;
      this.size++;
    }

    this.currentNode = this.head;
  }

  public next(): Card | null {
    if (!this.currentNode) {
      return null;
    }

    if (!this.currentNode.next) {
      this.onEndCallback?.();
      this.emitEvent({ type: 'end' });
      return null;
    }

    this.currentNode = this.currentNode.next;
    this.emitEvent({ type: 'next', card: this.currentNode.data });
    return this.currentNode.data;
  }

  public previous(): Card | null {
    if (!this.currentNode) {
      return null;
    }

    if (!this.currentNode.prev) {
      return null;
    }

    this.currentNode = this.currentNode.prev;
    this.emitEvent({ type: 'previous', card: this.currentNode.data });
    return this.currentNode.data;
  }

  public dismiss(): Card | null {
    if (!this.currentNode) {
      return null;
    }

    const dismissedCard = this.currentNode.data;
    this.emitEvent({ type: 'dismiss', card: dismissedCard });

    this.removeCurrentNode();
    this.moveToNextAfterRemoval();

    return this.getCurrentCard();
  }

  public addToCart(): Card | null {
    if (!this.currentNode) {
      return null;
    }

    const addedCard = this.currentNode.data;
    this.emitEvent({ type: 'addToCart', card: addedCard });

    this.removeCurrentNode();
    this.moveToNextAfterRemoval();

    return this.getCurrentCard();
  }

  public getCurrentCard(): Card | null {
    return this.currentNode?.data ?? null;
  }

  public hasNext(): boolean {
    return this.currentNode?.next !== null && this.currentNode?.next !== undefined;
  }

  public hasPrevious(): boolean {
    return this.currentNode?.prev !== null && this.currentNode?.prev !== undefined;
  }

  public getSize(): number {
    return this.size;
  }

  public isEmpty(): boolean {
    return this.size === 0;
  }

  public reset(): void {
    this.currentNode = this.head;
  }

  public toArray(): Card[] {
    const cards: Card[] = [];
    let node = this.head;

    while (node) {
      cards.push(node.data);
      node = node.next;
    }

    return cards;
  }

  private removeCurrentNode(): void {
    if (!this.currentNode) {
      return;
    }

    const prevNode = this.currentNode.prev;
    const nextNode = this.currentNode.next;

    if (prevNode) {
      prevNode.next = nextNode;
    } else {
      this.head = nextNode;
    }

    if (nextNode) {
      nextNode.prev = prevNode;
    }

    this.size--;
  }

  private moveToNextAfterRemoval(): void {
    if (this.currentNode?.next) {
      this.currentNode = this.currentNode.next;
    } else if (this.currentNode?.prev) {
      this.currentNode = this.currentNode.prev;
    } else {
      this.currentNode = null;
    }
  }

  private emitEvent(event: CardEvent): void {
    this.eventListener?.(event);
  }
}

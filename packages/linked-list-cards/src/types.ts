export interface Card {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  description?: string;
  category?: string;
  inStock?: boolean;
}

export interface ListNode<T> {
  data: T;
  next: ListNode<T> | null;
  prev: ListNode<T> | null;
}

export type OnEndCallback = () => void;

export type CardEvent =
  | { type: 'next'; card: Card }
  | { type: 'previous'; card: Card }
  | { type: 'dismiss'; card: Card }
  | { type: 'addToCart'; card: Card }
  | { type: 'end' };

export type CardEventListener = (event: CardEvent) => void;

export interface CardNavigatorOptions {
  onEnd?: OnEndCallback;
  onEvent?: CardEventListener;
}

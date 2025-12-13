import { Data, Effect, Option, pipe, Schema } from "effect"

export class Card extends Schema.Class<Card>("Card")({
  id: Schema.String,
  name: Schema.String,
  price: Schema.Number,
  imageUrl: Schema.String,
  description: Schema.optional(Schema.String),
  category: Schema.optional(Schema.String),
  inStock: Schema.optional(Schema.Boolean),
}) {}

class ListNode<A> {
  constructor(
    public data: A,
    public next: Option.Option<ListNode<A>> = Option.none(),
    public prev: Option.Option<ListNode<A>> = Option.none()
  ) {}
}

export type OnEndCallback = () => void
export type CardEventListener = (event: CardEvent) => void

export type CardEvent =
  | { readonly _tag: "next"; readonly card: Card }
  | { readonly _tag: "previous"; readonly card: Card }
  | { readonly _tag: "dismiss"; readonly card: Card }
  | { readonly _tag: "addToCart"; readonly card: Card }
  | { readonly _tag: "end" }

export class NavigatorState extends Data.Class<{
  readonly head: Option.Option<ListNode<Card>>
  readonly currentNode: Option.Option<ListNode<Card>>
  readonly size: number
  readonly onEndCallback: Option.Option<OnEndCallback>
  readonly eventListener: Option.Option<CardEventListener>
}> {}

export interface CardNavigatorOptions {
  readonly onEnd?: OnEndCallback
  readonly onEvent?: CardEventListener
}

const buildList = (cards: ReadonlyArray<Card>): Option.Option<ListNode<Card>> => {
  if (cards.length === 0) return Option.none()

  let prevNode: Option.Option<ListNode<Card>> = Option.none()
  let head: Option.Option<ListNode<Card>> = Option.none()

  for (const card of cards) {
    const node = new ListNode(card, Option.none(), prevNode)

    pipe(
      prevNode,
      Option.match({
        onNone: () => {
          head = Option.some(node)
        },
        onSome: (prev) => {
          prev.next = Option.some(node)
        },
      })
    )

    prevNode = Option.some(node)
  }

  return head
}

const emitEvent = (
  state: NavigatorState,
  event: CardEvent
): Effect.Effect<void> =>
  pipe(
    state.eventListener,
    Option.match({
      onNone: () => Effect.void,
      onSome: (listener) => Effect.sync(() => listener(event)),
    })
  )

export const make = (
  cards: ReadonlyArray<Card>,
  options?: CardNavigatorOptions
): NavigatorState => {
  const head = buildList(cards)

  return new NavigatorState({
    head,
    currentNode: head,
    size: cards.length,
    onEndCallback: Option.fromNullable(options?.onEnd),
    eventListener: Option.fromNullable(options?.onEvent),
  })
}

export const next = (state: NavigatorState): Effect.Effect<NavigatorState> =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => Effect.succeed(state),
      onSome: (current) =>
        pipe(
          current.next,
          Option.match({
            onNone: () =>
              pipe(
                Effect.all([
                  pipe(
                    state.onEndCallback,
                    Option.match({
                      onNone: () => Effect.void,
                      onSome: (callback) => Effect.sync(() => callback()),
                    })
                  ),
                  emitEvent(state, { _tag: "end" }),
                ]),
                Effect.as(state)
              ),
            onSome: (nextNode) => {
              const newState = new NavigatorState({
                ...state,
                currentNode: Option.some(nextNode),
              })
              return pipe(
                emitEvent(state, { _tag: "next", card: nextNode.data }),
                Effect.as(newState)
              )
            },
          })
        ),
    })
  )

export const previous = (state: NavigatorState): Effect.Effect<NavigatorState> =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => Effect.succeed(state),
      onSome: (current) =>
        pipe(
          current.prev,
          Option.match({
            onNone: () => Effect.succeed(state),
            onSome: (prevNode) => {
              const newState = new NavigatorState({
                ...state,
                currentNode: Option.some(prevNode),
              })
              return pipe(
                emitEvent(state, { _tag: "previous", card: prevNode.data }),
                Effect.as(newState)
              )
            },
          })
        ),
    })
  )

const removeCurrentNode = (state: NavigatorState): NavigatorState =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => state,
      onSome: (current) => {
        const prevNode = current.prev
        const nextNode = current.next

        pipe(
          prevNode,
          Option.match({
            onNone: () => {},
            onSome: (prev) => {
              prev.next = nextNode
            },
          })
        )

        pipe(
          nextNode,
          Option.match({
            onNone: () => {},
            onSome: (next) => {
              next.prev = prevNode
            },
          })
        )

        const newHead = Option.isNone(prevNode) ? nextNode : state.head

        return new NavigatorState({
          ...state,
          head: newHead,
          size: state.size - 1,
        })
      },
    })
  )

const moveToNextAfterRemoval = (state: NavigatorState): NavigatorState =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => state,
      onSome: (current) =>
        pipe(
          current.next,
          Option.match({
            onNone: () =>
              pipe(
                current.prev,
                Option.match({
                  onNone: () =>
                    new NavigatorState({
                      ...state,
                      currentNode: Option.none(),
                    }),
                  onSome: (prev) =>
                    new NavigatorState({
                      ...state,
                      currentNode: Option.some(prev),
                    }),
                })
              ),
            onSome: (next) =>
              new NavigatorState({
                ...state,
                currentNode: Option.some(next),
              }),
          })
        ),
    })
  )

export const dismiss = (state: NavigatorState): Effect.Effect<NavigatorState> =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => Effect.succeed(state),
      onSome: (current) => {
        const removedState = removeCurrentNode(state)
        const finalState = moveToNextAfterRemoval(removedState)
        return pipe(
          emitEvent(state, { _tag: "dismiss", card: current.data }),
          Effect.as(finalState)
        )
      },
    })
  )

export const addToCart = (state: NavigatorState): Effect.Effect<NavigatorState> =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => Effect.succeed(state),
      onSome: (current) => {
        const removedState = removeCurrentNode(state)
        const finalState = moveToNextAfterRemoval(removedState)
        return pipe(
          emitEvent(state, { _tag: "addToCart", card: current.data }),
          Effect.as(finalState)
        )
      },
    })
  )

export const getCurrentCard = (state: NavigatorState): Option.Option<Card> =>
  pipe(
    state.currentNode,
    Option.map((node) => node.data)
  )

export const hasNext = (state: NavigatorState): boolean =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => false,
      onSome: (node) => Option.isSome(node.next),
    })
  )

export const hasPrevious = (state: NavigatorState): boolean =>
  pipe(
    state.currentNode,
    Option.match({
      onNone: () => false,
      onSome: (node) => Option.isSome(node.prev),
    })
  )

export const getSize = (state: NavigatorState): number => state.size

export const isEmpty = (state: NavigatorState): boolean => state.size === 0

export const reset = (state: NavigatorState): NavigatorState =>
  new NavigatorState({
    ...state,
    currentNode: state.head,
  })

export const toArray = (state: NavigatorState): ReadonlyArray<Card> => {
  const cards: Card[] = []
  let node = state.head

  while (Option.isSome(node)) {
    cards.push(node.value.data)
    node = node.value.next
  }

  return cards
}

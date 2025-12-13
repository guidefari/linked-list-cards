# Linked List Cards Monorepo

A Bun monorepo containing the linked-list-cards library and React demo applications.

## 📦 Packages

- **`packages/linked-list-cards`** - Core library with Effect and class-based card navigators
- **`packages/react-card-deck`** - React demo using the class-based navigator
- **`packages/react-card-deck-effect`** - React demo using the Effect-based navigator

## 🚀 Getting Started

```bash
# Install all dependencies
bun install

# Build all packages
bun run build

# Run tests
bun test

# Run React demos
bun run dev
```

## 📁 Package Scripts

### Root Scripts
- `bun run build` - Build all packages
- `bun run dev` - Start React demos
- `bun test` - Run all tests
- `bun run type-check` - Type check all packages

### Package-Specific Scripts

#### linked-list-cards
```bash
cd packages/linked-list-cards
bun run build      # Build the library
bun run test       # Run tests
bun run dev        # Run Effect demo
bun run dev:class  # Run class demo
```

#### React Demos
```bash
cd packages/react-card-deck        # or react-card-deck-effect
bun run dev        # Start development server
bun run build      # Build for production
```

## 🏗️ Monorepo Structure

```
linked-list-cards-monorepo/
├── packages/
│   ├── linked-list-cards/         # Core library
│   │   ├── src/
│   │   ├── test/
│   │   ├── dist/                  # Built output
│   │   └── package.json
│   ├── react-card-deck/           # Class-based demo
│   │   ├── src/
│   │   └── package.json
│   └── react-card-deck-effect/    # Effect-based demo
│       ├── src/
│       └── package.json
├── package.json                   # Root monorepo config
├── bun.lock                       # Workspace lockfile
└── README.md
```

## 🔗 Workspace Dependencies

Packages use `workspace:*` protocol for internal dependencies:

```json
{
  "dependencies": {
    "linked-list-cards": "workspace:*"
  }
}
```

## 🎯 Features

- **Effect-based Navigator**: Functional programming with composable effects
- **Class-based Navigator**: Traditional OOP approach
- **React Demos**: Drag-and-drop card swiping with keyboard support
- **TypeScript**: Full type safety across all packages
- **Bun**: Fast package manager and runtime

## 📖 Usage

See individual package READMEs for detailed usage instructions.

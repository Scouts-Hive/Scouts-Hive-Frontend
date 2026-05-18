# Scouts Hive

🌐 The official user interface for Scouts Hive — a decentralized talent scouting platform built on Stellar & Soroban. Connects sports aspirants with verified scouts through on-chain profiles, video highlights, and cryptographic contact handshakes.

## Overview

Scouts Hive is a hybrid Web3 platform where athletes publish verifiable profiles and video highlights on-chain, and professional scouts discover and engage talent through a privacy-preserving, fee-gated interaction layer. Player profile data lives on Soroban smart contracts; heavy media is stored on IPFS with only content hashes recorded on-chain.

## Features

- **On-Chain Player Profiles**: Sport, position, age, and IPFS video hash stored in a Soroban contract
- **Scout Verification Layer**: Scout Pass issued as a Soulbound Token (SBT) or native Stellar asset to gate access
- **Incognito Browsing**: Scouts can browse and watch player videos without triggering any on-chain interaction
- **Cryptographic Contact Handshake**: `initiate_contact` records a mutual on-chain handshake between scout and player wallets
- **Micropayment Support**: Pay-per-contact or subscription fees settled in USDC or native HIVE token
- **Premium Spotlights**: Players can pay to feature their profile at the top of sport-specific feeds
- **Freighter Wallet Auth**: Browser-extension wallet login — no passwords, no custodians
- **Low-Cost Profile Updates**: Stellar's sub-cent fees mean players are never priced out of editing their resume

---

## Architecture

```mermaid
graph TB
    subgraph Users
        A[Aspirant / Player]
        S[Scout]
        ADM[Admin]
    end

    subgraph Frontend["Frontend (Next.js / TypeScript)"]
        UI[Player Dashboard]
        SF[Scout Feed]
        WA[Wallet Auth — Freighter]
    end

    subgraph Storage["Off-Chain Media"]
        IPFS[IPFS / Pinata]
        CDN[CDN — optional]
    end

    subgraph Contract["Smart Contracts (Soroban / Rust)"]
        REG[player_registry.rs]
        SCOUT[scout_verification.rs]
        CONTACT[contact_handshake.rs]
        PAY[payments.rs]
    end

    subgraph Stellar["Stellar Network"]
        LEDGER[Ledger]
        USDC[USDC Token]
        HIVE[HIVE Token]
    end

    A -->|connect wallet + submit profile| WA
    WA --> REG
    REG -->|store IPFS hash| LEDGER
    A -->|upload video| IPFS
    IPFS -->|content hash| REG

    S -->|browse feed incognito| SF
    S -->|initiate_contact| CONTACT
    CONTACT -->|handshake event| LEDGER
    CONTACT -->|fee transfer| USDC

    ADM -->|issue Scout Pass SBT| SCOUT
    SCOUT --> LEDGER

    Frontend --> IPFS
    Frontend --> CDN
```

### Core Components

- **player_registry.rs**: Stores and updates `AspirantProfile` structs on-chain
- **scout_verification.rs**: Issues and validates Scout Pass tokens
- **contact_handshake.rs**: Records cryptographic scout ↔ player interactions
- **payments.rs**: Handles USDC/HIVE subscription and pay-per-contact flows

### On-Chain Data Model

```rust
#[contracttype]
pub struct AspirantProfile {
    pub player_address: Address,
    pub sport: Symbol,
    pub position: Symbol,
    pub age: u32,
    pub video_ipfs_hash: String, // Pointer to decentralized video storage
}
```

### Storage Model

- **Instance Storage**: Admin, HIVE token address, fee config, Scout Pass asset
- **Persistent Storage**: Individual player profiles, scout registrations, contact records

---

## Organisation Repos

| Repo | Purpose | Primary Language |
|---|---|---|
| `Scouts-Hive-Frontend` | Next.js player & scout dashboards | TypeScript / React |
| `Scouts-Hive-Backend` | API server, event indexer, off-chain services | TypeScript / Node.js |
| `Scouts-Hive-Contract` | Soroban smart contracts on Stellar | Rust |
| `Scouts-Hive-Docs` | Architecture docs, ADRs, API specs | Markdown |

### Repo Dependency Graph

```
Scouts-Hive-Contract
        │
        │  stellar contract bindings ts
        ▼
Scouts-Hive-Frontend ◄──── REST / WebSocket ────► Scouts-Hive-Backend
        │                                                   │
        │                                                   │ Stellar SDK
        └──────────────────────────────────────────────────►│
                                                    Stellar / Soroban RPC
```

- **Frontend** calls the contract directly via Soroban RPC for read-only queries and transaction building.
- **Frontend** calls the **Backend** for off-chain data: indexed feeds, contact history, spotlight rankings.
- **Backend** listens to Stellar ledger events and indexes them into a database.
- **Contract** is the source of truth for all on-chain state.

---

## Shared Data Model

The canonical on-chain profile struct lives in `Scouts-Hive-Contract`. All other repos must mirror it exactly.

```rust
// Scouts-Hive-Contract: src/lib.rs
#[contracttype]
pub struct AspirantProfile {
    pub player_address: Address,
    pub sport: Symbol,
    pub position: Symbol,
    pub age: u32,
    pub video_ipfs_hash: String,
}
```

```typescript
// Scouts-Hive-Frontend: src/types/index.ts  (must stay in sync)
// Scouts-Hive-Backend:  src/types/index.ts  (must stay in sync)
export interface AspirantProfile {
  player_address: string;
  sport: string;
  position: string;
  age: number;
  video_ipfs_hash: string;
}
```

> **Rule**: Any field added to `AspirantProfile` in the contract must be added to both TypeScript `types/index.ts` files in the same PR. The Docs repo ADR must be updated too.

---

## Tech Stack

| Component | Technology | Purpose |
|---|---|---|
| Smart Contracts | Soroban (Rust) | Player registry, scout verification, contact handshakes |
| Frontend | Next.js / TypeScript | Player and scout dashboards |
| Wallet | Freighter | Stellar browser-extension auth |
| Video Storage | IPFS / Pinata | Decentralized video hosting via content hash |
| Network | Stellar Testnet | Sandbox deployment and testing |

---

## Contract Functions

### Player Functions

- `register_profile(player, sport, position, age, ipfs_hash)` — Create a new aspirant profile
- `update_profile(player, ipfs_hash)` — Update video highlight link
- `get_profile(player)` — Retrieve a player's on-chain profile

### Scout Functions

- `verify_scout(scout)` — Issue a Scout Pass to a verified address (admin only)
- `revoke_scout(scout)` — Revoke scout access (admin only)
- `is_verified_scout(scout)` — Check scout verification status
- `initiate_contact(scout, player)` — Record a cryptographic handshake and deduct contact fee

### Admin Functions

- `initialize(admin, usdc_token, hive_token, contact_fee)` — One-time contract setup
- `set_contact_fee(fee)` — Update the pay-per-contact fee (admin only)
- `withdraw_fees(to)` — Collect accumulated platform fees (admin only)
- `set_spotlight_fee(fee)` — Update the profile spotlight fee (admin only)

### Query Functions

- `get_contact_fee()` — Current fee to initiate scout contact
- `get_spotlight_fee()` — Current fee for profile spotlight placement
- `has_contacted(scout, player)` — Check if a handshake already exists

### Contract Functions by Caller

**Called by Frontend (via Soroban RPC)**

| Function | Caller | Mutates chain |
|---|---|---|
| `register_profile(player, sport, position, age, ipfs_hash)` | Player | ✅ |
| `update_profile(player, ipfs_hash)` | Player | ✅ |
| `get_profile(player)` | Anyone | ❌ read-only |
| `initiate_contact(scout, player)` | Scout | ✅ |
| `has_contacted(scout, player)` | Anyone | ❌ read-only |
| `get_contact_fee()` | Anyone | ❌ read-only |

**Called by Backend (event indexer / admin scripts)**

| Function | Caller | Mutates chain |
|---|---|---|
| `verify_scout(scout)` | Admin | ✅ |
| `revoke_scout(scout)` | Admin | ✅ |
| `is_verified_scout(scout)` | Backend | ❌ read-only |
| `withdraw_fees(to)` | Admin | ✅ |
| `set_contact_fee(fee)` | Admin | ✅ |
| `set_spotlight_fee(fee)` | Admin | ✅ |

---

## API Contract (Frontend ↔ Backend)

The Backend exposes a REST API consumed by the Frontend via `src/lib/api.ts`. The full OpenAPI spec lives in `Scouts-Hive-Docs/api-spec.yaml`.

| Method | Path | Description |
|---|---|---|
| `GET` | `/profiles` | Paginated list of indexed profiles (supports `?sport=` filter) |
| `GET` | `/profiles/:address` | Single profile by wallet address |
| `GET` | `/contacts/:scout` | All players a scout has contacted |
| `GET` | `/spotlights` | Current spotlight profiles ordered by fee paid |
| `POST` | `/spotlight` | Submit a spotlight request (body: `{ player, txHash }`) |

> **Rule**: Any new endpoint must be documented in `Scouts-Hive-Docs/api-spec.yaml` before the Frontend consumes it.

---

## Event Schema (Contract → Backend Indexer)

The Backend listens for these Stellar contract events and indexes them.

| Event topic | Fields | Indexed as |
|---|---|---|
| `profile_registered` | `player`, `sport`, `position`, `age`, `ipfs_hash` | `profiles` table |
| `profile_updated` | `player`, `ipfs_hash` | updates `profiles` table |
| `contact_initiated` | `scout`, `player`, `fee` | `contacts` table |
| `scout_verified` | `scout` | `scouts` table |
| `scout_revoked` | `scout` | removes from `scouts` table |

---

## Quick Start

### 1. Install Dependencies

```bash
# Install Rust and Stellar CLI
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
cargo install --locked stellar-cli

# Install frontend dependencies
npm install
```

### 2. Build & Deploy Contracts

```bash
# Build
cargo build --target wasm32-unknown-unknown --release

# Deploy to testnet
stellar contract deploy \
  --wasm target/wasm32-unknown-unknown/release/scouts_hive.wasm \
  --source deployer \
  --network testnet
```

### 3. Generate TypeScript Bindings

```bash
# Run from Scouts-Hive-Contract repo after deployment
stellar contract bindings ts \
  --contract-id <CONTRACT_ID> \
  --network testnet \
  --output-dir ../Scouts-Hive-Frontend/src/contracts/scouts-hive
```

The generated bindings land in `src/contracts/scouts-hive/`. The manual client in `src/lib/contract.ts` wraps these bindings and is the only file the rest of the frontend imports.

### 4. Run the Frontend

```bash
cp .env.example .env.local
# Fill in CONTRACT_ID and network config
npm run dev
```

---

## Environment Variables

### Frontend (`Scouts-Hive-Frontend/.env.example`)

```bash
NEXT_PUBLIC_CONTRACT_ID=        # Deployed Soroban contract address
NEXT_PUBLIC_NETWORK=testnet     # testnet | mainnet
NEXT_PUBLIC_RPC_URL=            # Soroban RPC endpoint
NEXT_PUBLIC_IPFS_GATEWAY=       # e.g. https://gateway.pinata.cloud
NEXT_PUBLIC_BACKEND_URL=        # Scouts-Hive-Backend base URL
PINATA_API_KEY=
PINATA_SECRET_KEY=
```

### Backend (`Scouts-Hive-Backend/.env.example`)

```bash
CONTRACT_ID=
NETWORK=testnet
RPC_URL=
DATABASE_URL=
PINATA_API_KEY=
PINATA_SECRET_KEY=
PORT=3001
```

> The canonical variable list lives in `Scouts-Hive-Docs/env-vars.md`. Each repo's `.env.example` must be a subset of that list.

---

## Scout Interaction Flow

```mermaid
sequenceDiagram
    actor Scout
    actor Player
    participant Contract as Scouts Hive Contract
    participant USDC as USDC Token

    Note over Scout,Contract: Incognito browsing — no on-chain action
    Scout->>Contract: get_profile(player) [read-only]
    Contract-->>Scout: AspirantProfile + IPFS hash

    Note over Scout,Contract: Breaking incognito — initiate contact
    Scout->>USDC: approve(contract, contact_fee)
    Scout->>Contract: initiate_contact(scout, player)
    Contract->>USDC: transfer(scout → escrow, fee)
    Contract-->>Scout: handshake_id (contact recorded on-chain)
    Contract-->>Player: ContactEvent emitted
```

---

## IPFS / Media Convention

- Videos are uploaded to Pinata by the **Frontend** at profile registration time.
- Only the IPFS content hash (`Qm…` or `bafy…`) is stored on-chain.
- The **Frontend** resolves hashes via `NEXT_PUBLIC_IPFS_GATEWAY/ipfs/<hash>`.
- The **Backend** may cache resolved URLs but must never store the raw video bytes.

---

## Security Features

1. **Scout Pass Gating**: Only SBT-holding addresses can call `initiate_contact`
2. **Duplicate Handshake Prevention**: A scout cannot pay twice to contact the same player
3. **Authorization Checks**: Profile updates require the player's own wallet signature
4. **Incognito by Default**: Read-only queries require no wallet connection or transaction

---

## Branching & PR Rules

| Repo | Default branch | Branch prefix |
|---|---|---|
| `Scouts-Hive-Frontend` | `main` | `feat/`, `fix/`, `chore/` |
| `Scouts-Hive-Backend` | `main` | `feat/`, `fix/`, `chore/` |
| `Scouts-Hive-Contract` | `main` | `feat/`, `fix/`, `audit/` |
| `Scouts-Hive-Docs` | `main` | `docs/` |

Cross-repo changes (e.g. new contract function + new frontend page + new backend endpoint) must reference each other's PR numbers in the description. Merge order: **Contract → Backend → Frontend**.

---

## AI Agent Instructions

When an AI agent is working in any repo in this organisation:

1. **Read the README first** to understand cross-repo dependencies before making changes.
2. **Check `src/types/index.ts`** in both Frontend and Backend whenever the contract data model changes.
3. **Never hardcode contract addresses** — always read from environment variables.
4. **Do not push directly to `main`** in any repo.
5. **Contract changes require a migration note** in `Scouts-Hive-Docs/migrations/`.
6. **Backend API changes require an OpenAPI spec update** in `Scouts-Hive-Docs/api-spec.yaml`.
7. **Frontend pages must use `src/lib/contract.ts`** as the only import path for contract calls — never import Soroban SDK directly in page components.
8. **IPFS uploads must go through `src/lib/ipfs.ts`** — never call Pinata directly from components.

---

## Roadmap

- [x] On-chain player profile registry
- [x] Scout Pass verification (SBT)
- [x] Incognito browsing mode
- [x] Cryptographic contact handshake
- [ ] HIVE native token launch
- [ ] Multi-sport feed filtering
- [ ] Agent/club sub-accounts
- [ ] Escrow-based meeting booking
- [ ] Mobile-responsive player dashboard
- [ ] Reputation scoring for scouts

---

## License

MIT

## Support

- GitHub Issues: [Create an issue](https://github.com/yourusername/scouts-hive/issues)
- Stellar Discord: https://discord.gg/stellar
- IPFS / Pinata Docs: https://docs.pinata.cloud

## Contributing

Contributions are welcome! Please open an issue or pull request.

Quick checklist:
- All contract tests pass: `cargo test`
- Frontend builds without errors: `npm run build`
- New features include tests and updated docs

# itLogs Data Flow Diagrams

This document describes the data flows of the itLogs farm-to-shelf egg traceability system. The diagrams use Mermaid flowcharts and can be previewed in VS Code or GitHub.

> **Presentation-ready module diagrams:** Use the separate [module exports](modules/README.md) for the clean per-module SVG and PDF files. This document is the complete reference collection.

## 1. System Context / Level 0

```mermaid
flowchart LR
    FARM[Farm user]
    DISTRIBUTOR[Distributor user]
    RETAILER[Retailer user]
    CUSTOMER[Customer / QR scanner]
    ADMIN[Application operators]

    SYSTEM((itLogs platform))
    DB[(MySQL / SQLite)]
    LEDGER[(Hyperledger Besu ledger)]
    MAIL[Email provider]
    GOOGLE[Google OAuth]
    LLM[OpenRouter LLM]
    PSGC[Philippine address API]

    FARM -->|register, verify, create batches| SYSTEM
    DISTRIBUTOR -->|scan pickup, accept or reject custody| SYSTEM
    RETAILER -->|scan delivery, receive to shelf| SYSTEM
    CUSTOMER -->|scan QR / request trace| SYSTEM
    ADMIN -->|configure and monitor| SYSTEM

    SYSTEM -->|read and write users, batches, inventory, logs| DB
    SYSTEM -->|anchor hashes and custody events| LEDGER
    SYSTEM -->|send OTP verification email| MAIL
    SYSTEM <-->|social sign-in| GOOGLE
    SYSTEM -->|role-scoped prompts and live context| LLM
    SYSTEM <-->|region, province, city lookup| PSGC

    DB -.->|trace data| SYSTEM
    LEDGER -.->|state hash and transaction history| SYSTEM
```

## 2. Shared Application Data Stores

```mermaid
flowchart TB
    USER[(users)]
    OTP[(otp_codes)]
    BATCH[(egg_batches)]
    INVENTORY[(batch_inventories)]
    CUSTODY[(custody_logs)]
    SHARES[(batch_shares / retail_shares)]

    AUTH[Authentication and profile module] --> USER
    AUTH --> OTP
    FARM[Farm module] --> BATCH
    CUSTODY_MODULE[Custody and inventory module] --> INVENTORY
    CUSTODY_MODULE --> CUSTODY
    CUSTODY_MODULE --> BATCH
    PROFILE[Profile and settings module] --> USER
    TRACE[Trace and verification module] --> BATCH
    TRACE --> CUSTODY
    CHAT[Chat module] -. role-scoped reads .-> USER
    CHAT -. live batch and inventory reads .-> BATCH
    CHAT -. live custody reads .-> CUSTODY
    SHARING[Sharing features] --> SHARES
```

## 3. Authentication, OTP, OAuth, and Profile Module

```mermaid
flowchart LR
    USER[Guest or registered user]
    FORM[Login / registration form]
    FORTIFY[Laravel Fortify auth]
    ABUSE[Auth abuse guard and rate limits]
    OTP_SERVICE[OtpService]
    OTP[(otp_codes)]
    USER_DB[(users)]
    MAIL[Email provider]
    GOOGLE[Google OAuth]
    SOCIAL[SocialAuthService]
    PROFILE[Profile completion]
    SESSION[Authenticated session]
    GATE{verified and profile complete?}

    USER --> FORM
    FORM -->|credentials| ABUSE
    ABUSE --> FORTIFY
    FORTIFY -->|create or authenticate account| USER_DB
    FORTIFY -->|manual signup verification| OTP_SERVICE
    OTP_SERVICE --> OTP
    OTP_SERVICE -->|six digit code| MAIL
    MAIL -->|OTP email| USER
    USER -->|submitted code| OTP_SERVICE
    OTP_SERVICE -->|mark email verified| USER_DB

    USER -->|Google sign in| GOOGLE
    GOOGLE -->|OAuth callback| SOCIAL
    SOCIAL -->|find or create user| USER_DB
    SOCIAL --> SESSION
    FORTIFY --> SESSION
    SESSION --> GATE
    GATE -->|no| PROFILE
    PROFILE -->|business details and role| USER_DB
    PROFILE -->|complete| GATE
    GATE -->|yes| APP[Protected application workspaces]
```

## 4. Farm Batch Creation and Minting Module

```mermaid
flowchart LR
    FARM[Farm user]
    UI[Farm batch form]
    ROUTE[FarmBatchController]
    ACTION[CreateEggBatchAction]
    VALIDATE[StoreBatchRequest validation]
    BATCH[(egg_batches)]
    USER[(users / farm profile)]
    HASH[DynamicHashService]
    QR[QrCodeGeneratorService]
    LEDGER[BesuBlockchainInterface]
    BESU[(Hyperledger Besu)]
    LABEL[Printable QR label]
    HISTORY[Farm history and dashboard]

    FARM --> UI
    UI --> ROUTE
    ROUTE --> VALIDATE
    VALIDATE --> ACTION
    ACTION -->|farm ownership and batch fields| USER
    ACTION -->|create CREATED batch| BATCH
    ACTION --> HASH
    HASH -->|canonical SHA-256 state hash| LEDGER
    LEDGER -->|record batch creation| BESU
    BESU -->|transaction hash / anchor| LEDGER
    ACTION --> QR
    QR -->|signed batch identifier| LABEL
    LABEL --> FARM
    BATCH --> HISTORY
    LEDGER -->|anchor reference| BATCH
```

## 5. Distributor Pickup, Custody Transfer, and Inventory Module

```mermaid
flowchart LR
    DISTRIBUTOR[Distributor]
    SCANNER[QR scanner / pickup action]
    CONTROLLER[LogisticsController]
    TRANSFER[TransferCustodyAction]
    SOURCE[Farm or current holder]
    BATCH[(egg_batches)]
    INVENTORY[(batch_inventories)]
    CUSTODY[(custody_logs)]
    HASH[DynamicHashService]
    LEDGER[Besu blockchain service]
    BESU[(Hyperledger Besu)]
    VIEW[Distributor custody and inventory views]

    DISTRIBUTOR --> SCANNER
    SCANNER -->|batch id, quantity, source| CONTROLLER
    CONTROLLER -->|validate status and role| TRANSFER
    TRANSFER -->|accepted pickup or transfer| BATCH
    TRANSFER -->|increase destination holding| INVENTORY
    TRANSFER -->|record accepted event| CUSTODY
    TRANSFER -->|reject with reason when declined| CUSTODY
    TRANSFER --> HASH
    HASH --> LEDGER
    LEDGER --> BESU
    SOURCE -->|release available quantity| TRANSFER
    BATCH --> VIEW
    INVENTORY --> VIEW
    CUSTODY --> VIEW
    VIEW --> DISTRIBUTOR
```

## 6. Retailer Receive and Shelf Inventory Module

```mermaid
flowchart LR
    RETAILER[Retailer]
    SCANNER[QR scanner / receive action]
    CONTROLLER[RetailController]
    TRANSFER[TransferCustodyAction]
    DISTRIBUTOR[Distributor or farm source]
    BATCH[(egg_batches)]
    INVENTORY[(batch_inventories)]
    CUSTODY[(custody_logs)]
    LEDGER[Besu blockchain service]
    BESU[(Hyperledger Besu)]
    SHELF[Retail shelf and history views]

    RETAILER --> SCANNER
    SCANNER -->|batch id, quantity, source| CONTROLLER
    CONTROLLER -->|reject terminal or recalled batch| RETAILER
    CONTROLLER --> TRANSFER
    DISTRIBUTOR -->|available stock| TRANSFER
    TRANSFER -->|set delivered / update owner| BATCH
    TRANSFER -->|decrease source and increase retailer| INVENTORY
    TRANSFER -->|record accepted custody event| CUSTODY
    TRANSFER -->|anchor event hash| LEDGER
    LEDGER --> BESU
    INVENTORY --> SHELF
    CUSTODY --> SHELF
    BATCH --> SHELF
    SHELF --> RETAILER
```

## 7. Public QR Trace and Blockchain Verification Module

```mermaid
flowchart LR
    CUSTOMER[Customer or any QR scanner]
    QR[QR label with batch id and signature]
    TRACE[ConsumerController]
    SIGN[QrCodeGeneratorService]
    DB[(MySQL / SQLite)]
    BATCH[Live batch fields]
    LOGS[Custody history]
    HASH[DynamicHashService]
    BESU_API[BesuBlockchainInterface]
    LEDGER[(Hyperledger Besu)]
    RESULT{hashes and signature match?}
    PAGE[Human-readable trace page]

    CUSTOMER --> QR
    QR --> TRACE
    TRACE --> SIGN
    SIGN -->|verify HMAC signature| RESULT
    TRACE --> DB
    DB --> BATCH
    DB --> LOGS
    BATCH --> HASH
    HASH -->|recompute live SHA-256| RESULT
    TRACE --> BESU_API
    BESU_API -->|latest state hash and health| LEDGER
    LEDGER --> RESULT
    RESULT -->|yes: verified| PAGE
    RESULT -->|no: DATA TAMPERED or invalid QR| PAGE
    LOGS --> PAGE
    BATCH --> PAGE
    PAGE --> CUSTOMER
```

## 8. Chat Assistant Module

```mermaid
flowchart LR
    USER[Authenticated farm, distributor, or retailer]
    CHAT_UI[Chat interface]
    CONTROLLER[ChatController]
    ASSISTANT[ChatAssistantService]
    NLP{shortcut command?}
    CONTEXT[Role-scoped live DB context]
    DB[(users, egg_batches, batch_inventories, custody_logs)]
    OPENROUTER[OpenRouterService]
    LLM[OpenRouter LLM]
    RESPONSE[JSON or streamed SSE response]

    USER --> CHAT_UI
    CHAT_UI --> CONTROLLER
    CONTROLLER --> ASSISTANT
    ASSISTANT --> NLP
    NLP -->|yes: help, stats, batches, inventory, custody| CONTEXT
    NLP -->|no| CONTEXT
    CONTEXT --> DB
    CONTEXT -->|role-limited prompt and history| OPENROUTER
    OPENROUTER --> LLM
    LLM --> OPENROUTER
    OPENROUTER --> RESPONSE
    CONTEXT --> RESPONSE
    RESPONSE --> CHAT_UI
    CHAT_UI --> USER
```

## 9. Address Lookup and User Settings Module

```mermaid
flowchart LR
    USER[Authenticated user]
    PROFILE_UI[Profile and security settings]
    PROFILE_CONTROLLER[ProfileController]
    SECURITY[SecurityController]
    ADDRESS[AddressController]
    USER_DB[(users)]
    PSGC[PSGC address API]
    PASSWORD[Password hashing and validation]

    USER --> PROFILE_UI
    PROFILE_UI --> PROFILE_CONTROLLER
    PROFILE_CONTROLLER -->|business profile, contact, address| USER_DB
    PROFILE_UI --> SECURITY
    SECURITY --> PASSWORD
    PASSWORD --> USER_DB
    PROFILE_UI --> ADDRESS
    ADDRESS --> PSGC
    PSGC -->|regions, provinces, cities| ADDRESS
    ADDRESS --> PROFILE_UI
```

## 10. End-to-End Business Flow

```mermaid
flowchart LR
    FARM[Farm] -->|create and mint| CREATED[CREATED]
    CREATED -->|QR pickup accepted| CUSTODY[IN_CUSTODY]
    CUSTODY -->|retailer scans and receives| DELIVERED[DELIVERED]
    CREATED -->|retailer receives directly| DELIVERED
    CREATED -->|pickup rejected| REJECTED[REJECTED]
    CUSTODY -->|partial transfers| INVENTORY[split holdings and custody logs]
    DELIVERED --> SHELF[Retail shelf]
    SHELF --> CUSTOMER[Customer scans QR]
    CUSTOMER --> VERIFY[recompute hash and compare ledger anchor]
    VERIFY --> TRUST[verified trace]
    VERIFY --> TAMPER[DATA TAMPERED warning]

    CREATED -. every state change anchored .-> LEDGER[(Besu ledger)]
    CUSTODY -.-> LEDGER
    DELIVERED -.-> LEDGER
```

## Data-flow notes

- `users` stores identity, role, verification state, and business profile data.
- `egg_batches` stores the farm-origin batch and its lifecycle status.
- `batch_inventories` stores quantity-based holdings per user.
- `custody_logs` stores accepted and rejected custody events, including quantities and counterparties.
- The blockchain stores ledger anchors and transaction history; the application database stores operational data and references.
- Batch verification recomputes the hash from current database fields and compares it with the latest ledger anchor. A mismatch is presented as tampering.
- OTP email, Google OAuth, OpenRouter, PSGC, and Besu are external systems at the application boundary.

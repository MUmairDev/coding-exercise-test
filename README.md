# Points Transaction Service

A NestJS HTTP web service for managing points transactions with support for multiple payers. The service tracks points per payer and enforces rules for spending points (oldest points first, no negative balances).

## Prerequisites

- **Node.js** (version 18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)

## Installation

1. Navigate to the project directory:
   ```bash
   cd coding-exercise
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The service will start on `http://localhost:3000`

### Production Mode

```bash
npm run build
npm run start:prod
```

## API Documentation

Interactive API documentation is available via Swagger UI at:

**http://localhost:3000/api**

You can test all endpoints directly in your browser using the Swagger interface.

## API Endpoints

### 1. Add Transaction

**POST** `/v1/points/transactions`

Adds a new transaction record for a specific payer.

**Request Body:**
```json
{
  "payer": "string",
  "points": number,
  "timestamp": "string"
}
```

**Response:**
```json
{
  "message": "Transaction added successfully"
}
```

### 2. Spend Points

**POST** `/v1/points/spend`

Spends points following these rules:
- Oldest points (by transaction timestamp) are spent first
- Points for any payer cannot go below zero

**Request Body:**
```json
{
  "points": number
}
```

**Response:**
```json
[
  {
    "payer": "string",
    "points": number
  }
]
```

### 3. Get Balances

**GET** `/v1/points/balance`

Returns the current balance for all payers.

**Response:**
```json
{
  "PAYER_NAME": number
}
```

## Example Usage

1. Add transactions:
   ```bash
   curl -X POST http://localhost:3000/v1/points/transactions \
     -H "Content-Type: application/json" \
     -d '{"payer": "SHOPIFY", "points": 1000, "timestamp": "2024-07-02T14:00:00Z"}'
   ```

2. Spend points:
   ```bash
   curl -X POST http://localhost:3000/v1/points/spend \
     -H "Content-Type: application/json" \
     -d '{"points": 5000}'
   ```

3. Get balances:
   ```bash
   curl http://localhost:3000/v1/points/balance
   ```

## Notes

- All data is stored in memory (not persisted to a database)
- Server restarts will clear all transactions
- Timestamps should be in ISO 8601 format (e.g., "2024-07-02T14:00:00Z")

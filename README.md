### Overview

This project simulates how Intelligence Data Venture (IDV) ingests, normalizes, and processes data coming from unreliable external sources such as scrapers, APIs, or AI agents.

### What This Service Does 

1. Accepts incoming data (`POST /ingest`)
2. Validates and normalizes the payload
3. Stores raw and processed data
4. Triggers background (async) enrichment
5. Allows checking ingestion status (`GET /ingest/:id/status`)
6. Prevents duplicate processing

### High‑Level Architecture

Client / Scraper / API
        
        * POST /ingest

Node.js API (Express)
        
        * Validate input
        * Enforce idempotency
        * Store raw + normalized data
        * Trigger async enrichment
        
Background Worker (simulated)

Update ingestion status

### Database Schema Table (Ingestion_Record) columns
                  
ingestionId (Internal UUID)                  
external_id (Idempotency key)               
source (Data source)                     
entity (Entity type)                     
rawData (Original payload)                
normalizedData (Normalized representation)       
status (PROCESSING / COMPLETED / FAILED)
createdAt (Timestamp)  
updatedAt (Timestamp)            

## Async Processing Strategy

* Ingestion requests return immediately after storing data
* Enrichment runs asynchronously using a background worker (`setTimeout`)
* Status is updated once enrichment completes or fails

## Idempotency Approach

* `external_id` acts as a unique idempotency key
* If the same `external_id` is received again:

  * Existing ingestion ID is returned
  * Enrichment is not re‑triggered

This prevents duplicate processing under retries or high load.

### Failure & Retry Handling

# Scenario A — Duplicate Processing (Possible causes)

* Client retries
* Network timeouts
* Concurrent requests

# Detection = Duplicate `external_id`

# Fix & Prevention =  Enforce idempotency at ingestion entry point

# Scenario B — Partial Ingestion (Raw data stored, normalized data missing)

# Strategy

* Treat ingestion as a state machine
* Raw data is stored first and never lost

# Recovery

* Failed ingestions are marked `FAILED`
* Enrichment can be retried using raw data

## Security & Governance 

* Authentication = API key or service token per client
* Replay‑attack prevention = Idempotency keys + timestamps
* Payload validation = Required fields validated at API layer
* Secret management = Environment variables / secret manager
* Auditability = Structured logs with timestamps and IDs

## How to Run Locally

```bash
npm install
npm start
```

### How to Test Apis

* [POST /ingest](http://localhost:3000/ingest)
{
  "source": "web_scraper",
  "entity": "company_profile",
  "external_id": "linkedin:123",
  "data": { "name": "ACME", "employees": 42 }
}

* [GET /ingest/:id/status](http://localhost:3000/ingest/7bae2f21-42d8-4dfb-a7ee-49a8a2979530/status)

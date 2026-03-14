Takaada Integration Engineer Take-Home Assessment

Overview

This project implements a small integration service that connects to an external accounting system, stores financial data locally, and exposes APIs to generate credit insights about customers.

The system integrates with external APIs that provide information about:

* Customers
* Invoices
* Payments

After fetching this data, the service stores it in a PostgreSQL database and exposes endpoints that allow consumers to calculate financial insights such as **outstanding balances and overdue amounts for customers**.

The project demonstrates core backend engineering skills including:

* External API integration
* Data modeling and relational database design
* Financial data aggregation
* Clean backend architecture using Node.js and Express



Architecture

The system is composed of three main layers:

External Mock API
→ Integration Service (Node.js + Express)
→ PostgreSQL Database

The workflow is:

1. The service fetches customer, invoice, and payment data from external APIs.
2. The data is normalized and stored in a relational PostgreSQL database.
3. APIs expose financial insights calculated from the stored data.



Tech Stack

Backend: Node.js + Express
Database: PostgreSQL
Language: JavaScript
Architecture: REST API



Project Structure

```
src/
  config/
    db.js              # PostgreSQL connection configuration

  controllers/
    syncController.js  # Handles API requests

  routes/
    syncRoutes.js      # Defines API routes

  services/
    syncService.js     # Business logic (data sync + financial calculations)

external-api/
  server.js            # Mock external accounting API

server.js              # Main application entry point
```

The project follows a **separation of concerns** approach:

* **Routes** define API endpoints
* **Controllers** handle HTTP requests
* **Services** contain business logic
* **Config** manages database configuration



Database Design

The database schema models relationships between customers, invoices, and payments.

Customers

```
id (PK)
external_id
name
email
```

Invoices

```
id (PK)
external_id
customer_id (FK → customers.id)
amount
due_date
```

Payments

```
id (PK)
external_id
invoice_id (FK → invoices.id)
amount
payment_date
```

Key design decisions:

* `external_id` is stored to map records from the external system.
* Foreign key relationships maintain data integrity.
* `ON CONFLICT DO NOTHING` prevents duplicate records during sync operations.



External API Integration

For this assessment, a mock external API was created that exposes three endpoints:

```
GET /customers
GET /invoices
GET /payments
```

These endpoints simulate an external accounting system.

The integration service retrieves this data and stores it locally in PostgreSQL.



API Endpoints

1. Sync External Data

Fetches customers, invoices, and payments from the external API and stores them in the database.

```
POST /api/sync
```

Example response:

```
{
  "message": "Data synced successfully"
}
```



2. Customer Financial Insights

Returns financial credit insights for a specific customer.

```
GET /api/customer/:id/outstanding
```

This endpoint calculates:

* Total invoice amount
* Total payments received
* Outstanding balance
* Overdue amount

Example response:

```
{
  "customer_id": 1,
  "name": "ABC Traders",
  "total_invoice": 5000,
  "total_paid": 2000,
  "outstanding": 3000,
  "overdue": 3000
}
```

Outstanding balance is calculated as:

```
outstanding = total_invoice - total_paid
```

Overdue balance is calculated as:

```
invoice_due_date < current_date
```

Only unpaid portions of overdue invoices contribute to this value.



# Setup Instructions

 1. Clone the repository

```
git clone <repo-url>
cd takaada-integration
```



 2. Install dependencies

```
npm install
```



 3. Setup PostgreSQL

Create a database:

```
CREATE DATABASE paysaathi;
```

Create tables for:

* customers
* invoices
* payments

Update database credentials in:

```
src/config/db.js
```



 4. Start the mock external API

```
node external-api/server.js
```

This runs the mock API on:

```
http://localhost:4000
```



 5. Start the integration service

```
node server.js
```

The service runs on:

```
http://localhost:3000
```



# Example Workflow

1. Sync external data

```
POST http://localhost:3000/api/sync
```

2. Retrieve financial insights

```
GET http://localhost:3000/api/customer/1/outstanding
```



 Design Decisions

# Separation of Concerns

Business logic is placed in the **services layer**, keeping controllers thin and focused on request handling.

# Idempotent Sync

The sync process uses `ON CONFLICT DO NOTHING` to ensure that running the sync multiple times does not create duplicate records.

# External ID Mapping

Records from the external API are stored using `external_id` so they can be safely mapped to internal database IDs.

# Financial Aggregation

Outstanding and overdue balances are computed dynamically using SQL aggregation functions.



# Possible Improvements

If extended further, the system could include:

* Scheduled background sync jobs
* Data validation for integration inconsistencies
* Pagination for large datasets
* Authentication for API access
* Additional credit insights and reporting endpoints



# Conclusion

This project demonstrates a simplified version of a financial integration service that retrieves data from an external accounting system, stores it locally, and exposes APIs to generate useful credit insights for businesses.

The focus of the implementation was on **clean architecture, reliable integration, and clear financial data modeling**.

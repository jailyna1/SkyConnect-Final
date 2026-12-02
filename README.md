# SkyConnect Airlines — Smart Flight Operations Management System (SFOMS)

An interactive, full-stack-simulated React prototype of the **SkyConnect Smart Flight Operations Management System (SFOMS)** for the **Miami Hub Pilot (MIA)**. 

This application demonstrates end-to-end operational workflows, role-based access control (RBAC), FAA 14 CFR Part 117 crew compliance, DOT denied-boarding compensation, real-time ACARS telemetry ingestion, GDPR/CCPA encrypted privacy controls, and ACID-style relational state persistence.

---

## Key Features & Architecture

* **Zero-Trust API Gateway & RBAC Security (`NFR-5`, `NFR-6`):**
  * Central identity authentication with 3-strike brute-force account lockout (`Use Case 1.2 Error #1`).
  * Simulated 6-digit Multi-Factor Authentication (MFA) for all airline staff roles.
  * 5-minute session inactivity countdown with workspace state preservation upon timeout (`Use Case 2.1 Error #3`).
  * Interactive RBAC Permission Matrix and 403 Forbidden boundary probes (`Use Case 3.3 Error #1`) plus AES-256-GCM PII masking/ciphertext inspection.
* **Live Sequence Diagram Execution Trace:**
  * Visualizes real-time execution steps across the Presentation Layer, API Gateway, Domain Services, External Adapters (Sabre/Amadeus, ACARS), and Relational Datastore.
* **Live Relational Database & Immutable Audit Log Inspector:**
  * Backed by `localStorage` (`skyconnect_sfoms_db_v2`) to inspect live rows across `Audit_Logs`, `Users`, `Flights`, `Bookings`, `Crew_Assignments`, `Privacy_Preferences`, and `Alerts`, with one-click reset to the Miami Pilot seed state.

---

## Role-Based Workflows & Demo Personas

Use the quick-select persona cards on the login screen (or enter credentials manually) to explore each operational workspace:

| Role | Name | Username | Password | MFA Token | Covered Use Cases & Features |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Passenger (SkyGold)** | Sofia Alvarez | `sofia.alvarez@email.com` | `Password123!` | *None* | **UC 1.1 & 1.2:** Disruption alerts, self-service rebooking (`SC-118`) + $25 voucher, GDPR/CCPA privacy preferences, multilingual UI (`EN`, `ES`, `PT`, `HT`). |
| **Gate Agent (MIA D14)** | Marcus Vance | `mvance@skyconnect.aero` | `GateOps2026!` | `482910` | **UC 1.3:** Overbooking management (`SC-402`), DOT IDB priority ranking, automated & manual fallback compensation, dispute holds. |
| **Flight Ops Controller** | Capt. Elena Rostova | `erostova@skyconnect.aero` | `FlightOps2026!` | `915304` | **UC 2.1, 2.2 & 2.3:** Consolidated flight/crew dashboard, `<5s` ACARS airworthiness alert ingestion, corrupted frame & duplicate ID filtering. |
| **Crew Scheduler** | David Kim | `dkim@skyconnect.aero` | `CrewSched2026!` | `637192` | **UC 3.2 & 3.3:** FAA Part 117 rest/duty compliance monitor, manual schedule overrides, optimistic concurrency conflict simulation. |

---

## Built-In Edge Case & Error Flow Simulations

Each workspace includes interactive toggles and test actions to verify resilient error handling:

1. **Authentication & Session Security:**
   * Enter an incorrect password 3 times to trigger automatic account lockout, then reset via **Unlock All Accounts**.
   * Click **Simulate Session Expiry** in the top navigation bar to test NFR-5 timeout recovery without losing unsaved workspace state.
2. **Passenger Portal (`PASSENGER`):**
   * Attempt to enable *Automated Disruption Rebooking* while disabling *Sabre/Amadeus Partner Sharing* to trigger pre-write conflict validation (`UC 1.2 Error #3`).
   * Toggle **Simulate Data Store Write Failure** to verify ACID transaction rollback (`UC 1.2 Error #2`).
   * Test occupied seat collision detection (`12A`) on flight `SC-118`.
3. **Gate Operations (`GATE_AGENT`):**
   * Toggle **Compensation Engine Offline** to enter manual DOT compensation (`$100–$1,550`) flagged for reconciliation (`UC 1.3 Error #1`).
   * Simulate **No Alternate Flights Available** (`UC 1.3 Error #2`) or **Passenger Disputes Selection** (`UC 1.3 Error #3`).
4. **Flight Operations (`OPS_CONTROLLER`):**
   * Inject valid ACARS frames, corrupted CRC frames (`UC 2.3 Error #1`), or duplicate message IDs (`UC 2.3 Error #3`).
5. **Crew Scheduling (`CREW_SCHEDULER`):**
   * Attempt to assign *FO Liam O'Connor* (`7.5h` rest) to trigger an FAA 14 CFR Part 117 rest violation block (`UC 3.3 Error #2`), or assign *Capt. Maya Lin* (`14.0h` rest) for a compliant override.
   * Toggle **Simulate Concurrent Schedule Edit** to test optimistic locking (`UC 3.3 Error #3`).

---

## Tech Stack

* **Framework:** React 19 + Vite
* **Styling:** Tailwind CSS v4
* **Icons:** Lucide React (`lucide-react`)
* **Persistence:** Browser `localStorage` ACID-simulated state store

---

## Local Setup & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* npm

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/skyconnect-sfoms-prototype.git
   cd skyconnect-sfoms-prototype
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to the local URL displayed in your terminal (typically `http://localhost:5173`).

### Available Scripts
* `npm run dev` — Starts the Vite local development server with Hot Module Replacement (HMR).
* `npm run build` — Bundles the application for production into `dist/`.
* `npm run lint` — Runs ESLint across the project to check for code quality and React hook rules.
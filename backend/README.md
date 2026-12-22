# Backend API

Express API for the ticketing app. See the [main README](../README.md) for setup.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/health` | Checks the database connection |
| GET | `/api/tickets` | Lists tickets. Filters: `status`, `priority`, `location`, `search`, `limit`, `offset` |
| GET | `/api/tickets/:id` | Returns one ticket |
| POST | `/api/tickets` | Creates a ticket |
| PUT | `/api/tickets/:id` | Changes a ticket |
| DELETE | `/api/tickets/:id` | Deletes a ticket |
| GET | `/api/dashboard/stats` | Ticket counts and average resolution time |
| GET | `/api/dashboard/locations` | Most common locations |
| GET | `/api/dashboard/urgent` | Open tickets with high priority |

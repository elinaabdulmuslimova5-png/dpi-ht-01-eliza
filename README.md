# DPI-HT-01 | Divorce Party International

Eliza Abdulmuslimova · Accounts at 31 August 2026

The case file, assessor review and machine-readable submission share the data in
`submission.json`. All monetary amounts in the submission are in whole euros.
The provisional financial statements retain the documented inventory movement
basis and separately disclose the difference against the usable warehouse count.

| Route | Contents |
| --- | --- |
| `/` | Statements, supporting schedules, evidence, decisions and board recommendation |
| `/review` | Independent AI positions, final decisions and exceptions |
| `/submission.json` | Structured submission with 100 decision IDs |

This is a static application. For local review, run `python -m http.server 8000`
from this directory and open `http://localhost:8000`. On the Python server,
open `/review.html` for the assessor view. For Vercel, import the repository
with the Other framework preset and keep the repository root as the project root.

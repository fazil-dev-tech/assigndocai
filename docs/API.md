# API Verification Inventory

## Core Auth APIs
| Endpoint | Method | Purpose | Auth Required | Validation | Status |
|---|---|---|---|---|---|
| `/api/auth/send-otp` | POST | Dispatches 6-digit OTP | No | Zod | Verified Safe |
| `/api/auth/verify-otp` | POST | Verifies OTP / Login | No | Zod | Verified Safe (Rate-limited) |

## Reports APIs
| Endpoint | Method | Purpose | Auth Required | Validation | Status |
|---|---|---|---|---|---|
| `/api/reports` | GET | Fetch user reports | Yes (IDOR protected) | Yes | Verified Safe |
| `/api/reports` | POST | Save a new report | Yes | Zod | Verified Safe |
| `/api/reports` | DELETE | Delete own report | Yes | Yes | Verified Safe |

## Admin APIs
| Endpoint | Method | Purpose | Auth Required | Validation | Status |
|---|---|---|---|---|---|
| `/api/admin` | GET | Fetch global metrics | Yes (Admin Only) | Yes | Verified Safe |
| `/api/admin` | POST | Suspend/Delete actions | Yes (Admin Only) | Yes | Verified Safe |

## AI Generation APIs
| Endpoint | Method | Purpose | Auth Required | Validation | Status |
|---|---|---|---|---|---|
| `/api/nvidia` | POST | Main text generation | Yes | Zod | Verified Safe (Limits Removed) |
| `/api/nvidia/image` | POST | Diagram generation | Yes | Yes | Verified Safe |
| `/api/grounding` | POST | Wikipedia context | Yes | Yes | Verified Safe |

## Export & Utilities APIs
| Endpoint | Method | Purpose | Auth Required | Validation | Status |
|---|---|---|---|---|---|
| `/api/export/pdf` | POST | Generates raw PDF | Yes | Zod | Verified Safe |
| `/api/export/docx` | POST | Generates raw DOCX | Yes | Zod | Verified Safe |
| `/api/email` | POST | Dispatches email | Yes | Zod | Verified Safe |

**Security Note:** All mutating endpoints return sanitized JSON. Stack traces are strictly suppressed.

# Admin Dashboard Security Architecture

## Authentication
The Admin Dashboard (`/admin`) is strictly protected. 
There is **no fallback hardcoded password** in the UI. 
A user must login via standard OTP to their registered email. The backend `verifyAdmin` helper validates that the provided JWT token belongs to the `process.env.ADMIN_EMAIL`.

## Permissions
- **Normal Users**: Any request to `/api/admin` without the exact `ADMIN_EMAIL` token results in `HTTP 401 Unauthorized`. 
- **Admin Users**: Have read access to all system reports and users.

## Destructive Actions
- **Suspend User**: Sets `is_suspended` flag. Blocks further OTP generation for that user.
- **Delete Report**: Permanent cascade deletion of a report. Requires a 2-step verification modal in the UI.
- **Delete User**: Permanent cascade deletion of all user records and associated reports. Requires a 2-step verification modal in the UI.

## Secrets
No environment variables (e.g., Supabase Service Role keys, NVIDIA tokens) are ever exposed or returned by `/api/admin`. All administrative mutations occur strictly server-side.

# Email Dispatch Architecture

## Endpoint: `/api/email`
The email dispatch system is structured to allow direct distribution of PDF or DOCX reports natively from the AssignAI dashboard.

### Security
- **Rate Limiting**: Strictly capped at 10 emails per minute per IP to prevent open relay abuse.
- **Authentication**: Mandates a valid `Bearer` token.
- **Payload Validation**: Strict Zod schema guarantees the `recipient` is a valid email string.

### Attachments
The frontend packages the latest Document state and requests the backend to append the requested attachment `type`.
The actual SMTP transporter (e.g. NodeMailer / SendGrid) logic sits directly behind the validation checks.

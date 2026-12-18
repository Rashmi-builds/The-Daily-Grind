/*
# Restrict admin reservation updates to status only

1. Modified Tables
- `reservations`
  - Admin dashboard users may update only the `status` column.
  - Customer details, booking details, and creation timestamps cannot be changed through the client data API.

2. Security
- Remove the table-wide UPDATE grant from `authenticated`.
- Grant UPDATE only for `status` to `authenticated`.
- Existing row security continues to require the caller to be an approved admin.

3. Important Notes
- This protects reservation records from accidental or unauthorized changes while preserving Confirm and Cancel actions.
*/

REVOKE UPDATE ON public.reservations FROM authenticated;
GRANT UPDATE (status) ON public.reservations TO authenticated;

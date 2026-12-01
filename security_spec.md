# Rajpriya Security Specification & Data Invariants

## 1. Data Invariants
1. **Role Integrity**: No user may self-assign `role: "admin"` or `isVerified: true` during account creation or profile updates. Only `customer` and `provider` roles are permitted on public registration.
2. **PII Isolation**: User documents (`/users/{userId}`) contain email and phone numbers and are readable only by the owning user (`request.auth.uid == userId`) or a verified admin.
3. **Service Ownership & Approval**: Providers may only create services under their own `providerId == request.auth.uid` with initial `status == "pending"` and `isVerifiedProvider == false`. Only admins may approve, reject, disable, or verify services.
4. **Booking Lifecycle Integrity**: Customers may only create bookings with `customerId == request.auth.uid` and `status == "pending"`. Terminal states (`completed`, `cancelled`, `rejected`) cannot be altered except by an admin.
5. **Review Authenticity**: Reviews can only be created by the customer who owns the referenced completed booking (`booking.customerId == request.auth.uid`).
6. **Favorites & Notifications Scoping**: Users can only read/delete their own favorites and notifications; notifications can only be marked `read` by their recipient.
7. **Temporal & Path Integrity**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars, favorites <= 260 chars), and `createdAt` / `updatedAt` timestamps must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Admin Self-Escalation on Sign-Up**: `POST /users/{uid}` with `{ role: "admin", isVerified: true }` -> `PERMISSION_DENIED`.
2. **Profile Role Tampering**: `PATCH /users/{uid}` changing `role` from `"customer"` to `"admin"` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Accessing admin routes with `email: "ruhi10363@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Authenticated customer reading `/users/{otherUserId}` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Service**: Creating a service with extra ghost field `{ isVerifiedProvider: true }` or `{ status: "approved" }` as a provider -> `PERMISSION_DENIED`.
6. **Provider Hijack on Service Update**: Provider A updating Provider B's service -> `PERMISSION_DENIED`.
7. **Booking Status Shortcutting**: Customer updating their own booking directly to `status: "completed"` -> `PERMISSION_DENIED`.
8. **Terminal State Re-opening**: Provider modifying a `cancelled` booking back to `confirmed` -> `PERMISSION_DENIED`.
9. **Orphaned Booking Injection**: Creating a booking referencing a non-existent `serviceId` (`"fake_service_999"`) -> `PERMISSION_DENIED`.
10. **Fake Review Injection**: Creating a review without a valid completed booking owned by the caller -> `PERMISSION_DENIED`.
11. **Oversized Payload / Resource Poisoning**: Injecting a 10KB string into `title` or an invalid path ID `../../admin` -> `PERMISSION_DENIED`.
12. **Blanket Collection Scraping**: Listing `/bookings` or `/users` without ownership or admin privilege -> `PERMISSION_DENIED`.

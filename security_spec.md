# Inventory Master Pro - Security Specification

## Data Invariants
1. A **User** must have a unique UID and a valid role (`admin`, `manager`, `staff`).
2. Only an `admin` can change a user's role.
3. An **Item** must belong to a valid **Category**.
4. **currentStock** on an Item must only be updated when a corresponding **StockTransaction** is created (enforced via application logic and verified by rules if possible, though atomicity `existsAfter` is preferred for consistency).
5. **StockTransaction** records are immutable once created.
6. Users can only read data if they are authenticated and have a valid role in the `users` collection.

## The Dirty Dozen Payloads

1. **Identity Spoofing**: A `staff` user tries to set their own role to `admin` during profile update.
2. **Unauthorized Creation**: A non-authenticated user tries to create a `Category`.
3. **Price Manipulation**: A `staff` user tries to change the price of an `Item` (only `manager` and `admin` should).
4. **Orphaned Item**: Creating an `Item` with a `categoryId` that does not exist.
5. **Quantity Poisoning**: Submitting a `StockTransaction` with a quantity of `NaN` or a 1MB string.
6. **Negative Stock**: Updating `currentStock` to be less than 0 (if applicable, though some businesses allow backup). Let's enforce `currentStock >= 0`.
7. **Bypassing Audit**: Updating `Item.currentStock` without an accompanying `StockTransaction`.
8. **Malicious ID**: Creating an Item with an ID like `../../../etc/passwd`.
9. **Role Escalation**: Authenticated user with no record in `users` collection tries to list all `items`.
10. **Transaction Deletion**: A user tries to delete a `StockTransaction` to hide theft.
11. **Category Modification by Staff**: A `staff` user tries to rename a `Category`.
12. **PII Leak**: A `staff` user tries to read the full `users` collection (should only be available to `admin`).

## The Test Runner (Plan)
The tests will ensure:
- `admin` has full read/write on everything.
- `manager` can manage `items` and `categories`.
- `staff` can only create `transactions` and update `currentStock` on `items`.
- Global deny for unauthenticated users.
- Immutability of `StockTransaction`.

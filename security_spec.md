# Security Specification (GymZ)

## 1. Data Invariants
1. **Authentication Mandatory**: No unauthenticated user may read or write to `/users`, `/workouts`, `/progress_entries`, or `/posts`.
2. **Strict Ownership Isolation**:
   - `/users/{userId}` can only be read, created, updated, or deleted when `request.auth.uid == userId` and `data.userId == request.auth.uid`.
   - `/workouts/{workoutId}` and `/progress_entries/{entryId}` can only be read, listed, created, updated, or deleted by their owner (`userId == request.auth.uid`).
3. **Social Feed Query Alignment**:
   - `/posts/{postId}` requires `visibility == 'PUBLIC'` for `list` queries, and only the post owner (`userId == request.auth.uid`) can create, edit text, or delete a post. Other authenticated users can only increment `likesCount` by 1 on public posts.
4. **Temporal & Immutable Fields**:
   - `userId` and `createdAt` are immutable across all updates.
   - `createdAt` and `updatedAt` must be valid server timestamps (`<= request.time`).

## 2. The "Dirty Dozen" Payloads
1. **Unauthenticated Read**: `unauthDb.collection("workouts").get()` -> Reject.
2. **Cross-User Workout Read**: Alice reading Bob's `/workouts/bob_w1` -> Reject.
3. **Unfiltered List Query on Private Collection**: Alice running `db.collection("progress_entries").get()` without `.where("userId", "==", aliceUid)` -> Reject.
4. **Unfiltered List Query on Public Collection**: Alice running `db.collection("posts").get()` without `.where("visibility", "==", "PUBLIC")` -> Reject.
5. **Identity Spoofing on Create**: Alice creating a post or workout with `userId: "bob_456"` -> Reject.
6. **Shadow Field Injection**: Updating `/users/{uid}` with an undeclared field `"isAdmin": true` -> Reject via `hasOnly`.
7. **Immutable Field Mutation**: Updating `createdAt` or `userId` on `/workouts/{workoutId}` -> Reject.
8. **Invalid Enum Value**: Creating a `UserProfile` with `role: "SUPERADMIN"` -> Reject.
9. **Oversized String DoW Attack**: Creating a `SocialPost` with `content` > 2000 chars -> Reject.
10. **ID Poisoning**: Creating a document with invalid characters or > 128 chars in ID -> Reject via `isValidId`.
11. **Arbitrary Like Manipulation**: Bob incrementing `likesCount` by +100 in a single update on Alice's post -> Reject (must be `existing().likesCount + 1`).
12. **Cross-User Delete**: Bob deleting Alice's `/posts/post_1` -> Reject.

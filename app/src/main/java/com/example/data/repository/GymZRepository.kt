package com.example.data.repository

import android.content.Context
import com.example.R
import com.example.data.OperationType
import com.example.data.handleFirestoreError
import com.example.data.model.ProgressEntry
import com.example.data.model.SocialPost
import com.example.data.model.UserProfile
import com.example.data.model.WorkoutPlan
import com.google.firebase.Firebase
import com.google.firebase.Timestamp
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await

class GymZRepository(private val db: FirebaseFirestore) {

    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private val auth = Firebase.auth

    private fun requireUserId(): String {
        return auth.currentUser?.uid
            ?: throw IllegalStateException("User must be signed in with Google before accessing Firestore.")
    }

    fun observeUserProfile(userId: String): Flow<UserProfile?> = flow {
        val path = "users/$userId"
        emitAll(
            db.collection("users").document(userId)
                .snapshots()
                .map { snapshot ->
                    if (snapshot.exists()) {
                        snapshot.toObject(UserProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                    } else {
                        null
                    }
                }
                .catch { error ->
                    if (error is Exception) handleFirestoreError(error, OperationType.GET, path)
                    throw error
                }
        )
    }

    fun observeWorkouts(userId: String): Flow<List<WorkoutPlan>> = flow {
        val path = "workouts"
        emitAll(
            db.collection("workouts")
                .whereEqualTo("userId", userId)
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(WorkoutPlan::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    if (error is Exception) handleFirestoreError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observeProgressEntries(userId: String): Flow<List<ProgressEntry>> = flow {
        val path = "progress_entries"
        emitAll(
            db.collection("progress_entries")
                .whereEqualTo("userId", userId)
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(ProgressEntry::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedWith(
                            compareByDescending<ProgressEntry> { it.dateIso }
                                .thenByDescending { it.createdAt ?: Timestamp(0, 0) }
                        )
                }
                .catch { error ->
                    if (error is Exception) handleFirestoreError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    fun observePublicPosts(): Flow<List<SocialPost>> = flow {
        val path = "posts"
        emitAll(
            db.collection("posts")
                .whereEqualTo("visibility", "PUBLIC")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(SocialPost::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        .sortedByDescending { it.createdAt ?: Timestamp(0, 0) }
                }
                .catch { error ->
                    if (error is Exception) handleFirestoreError(error, OperationType.LIST, path)
                    throw error
                }
        )
    }

    suspend fun getWorkoutById(workoutId: String): Result<WorkoutPlan?> = runCatching {
        val docRef = db.collection("workouts").document(workoutId)
        try {
            val snap = docRef.get().await()
            snap.toObject(WorkoutPlan::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.GET, docRef.path)
            throw e
        }
    }

    suspend fun getUserWorkouts(): Result<List<WorkoutPlan>> = runCatching {
        val uid = requireUserId()
        val path = "workouts"
        try {
            val snap = db.collection(path).whereEqualTo("userId", uid).get().await()
            snap.toObjects(WorkoutPlan::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.LIST, path)
            throw e
        }
    }

    suspend fun saveUserProfile(
        displayName: String,
        role: String,
        specialty: String,
        bio: String,
        heightCm: Double,
        currentWeightKg: Double,
        targetWeightKg: Double,
        weeklyGoalDays: Int,
        themePalette: String,
        peakNotificationsEnabled: Boolean,
        existingProfile: UserProfile?
    ): Result<Unit> = runCatching {
        val uid = requireUserId()
        val docRef = db.collection("users").document(uid)
        try {
            if (existingProfile == null || existingProfile.createdAt == null) {
                val payload = mapOf(
                    "userId" to uid,
                    "displayName" to displayName.trim().take(80).ifEmpty { "Atleta GymZ" },
                    "role" to if (role == "PROFISSIONAL") "PROFISSIONAL" else "ALUNO",
                    "specialty" to specialty.trim().take(120),
                    "bio" to bio.trim().take(300),
                    "heightCm" to heightCm.coerceIn(50.0, 260.0),
                    "currentWeightKg" to currentWeightKg.coerceIn(20.0, 350.0),
                    "targetWeightKg" to targetWeightKg.coerceIn(20.0, 350.0),
                    "weeklyGoalDays" to weeklyGoalDays.coerceIn(1, 7),
                    "themePalette" to if (themePalette in listOf("FUSION", "CRIMSON_GOLD", "PURPLE_GOLD")) themePalette else "FUSION",
                    "peakNotificationsEnabled" to peakNotificationsEnabled,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                docRef.set(payload).await()
            } else {
                val updated = existingProfile.copy(
                    displayName = displayName.trim().take(80).ifEmpty { "Atleta GymZ" },
                    role = if (role == "PROFISSIONAL") "PROFISSIONAL" else "ALUNO",
                    specialty = specialty.trim().take(120),
                    bio = bio.trim().take(300),
                    heightCm = heightCm.coerceIn(50.0, 260.0),
                    currentWeightKg = currentWeightKg.coerceIn(20.0, 350.0),
                    targetWeightKg = targetWeightKg.coerceIn(20.0, 350.0),
                    weeklyGoalDays = weeklyGoalDays.coerceIn(1, 7).toLong(),
                    themePalette = if (themePalette in listOf("FUSION", "CRIMSON_GOLD", "PURPLE_GOLD")) themePalette else "FUSION",
                    peakNotificationsEnabled = peakNotificationsEnabled,
                    updatedAt = null
                )
                docRef.set(updated).await()
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docRef.path)
            throw e
        }
    }

    suspend fun createWorkout(
        title: String,
        category: String,
        targetStudentName: String,
        authorRole: String,
        exercisesSummary: String,
        estimatedMinutes: Int,
        caloriesBurned: Int
    ): Result<String> = runCatching {
        val uid = requireUserId()
        val colRef = db.collection("workouts")
        try {
            val payload = mapOf(
                "userId" to uid,
                "title" to title.trim().take(120).ifEmpty { "Treino GymZ" },
                "category" to category.trim().take(60).ifEmpty { "Hipertrofia" },
                "targetStudentName" to targetStudentName.trim().take(80),
                "authorRole" to if (authorRole == "PROFISSIONAL") "PROFISSIONAL" else "ALUNO",
                "exercisesSummary" to exercisesSummary.trim().take(2000).ifEmpty { "Aquecimento 10min + Série Principal" },
                "estimatedMinutes" to estimatedMinutes.coerceIn(5, 300),
                "caloriesBurned" to caloriesBurned.coerceIn(0, 5000),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            val doc = colRef.add(payload).await()
            doc.id
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, colRef.path)
            throw e
        }
    }

    suspend fun deleteWorkout(workoutId: String): Result<Unit> = runCatching {
        requireUserId()
        val docRef = db.collection("workouts").document(workoutId)
        try {
            docRef.delete().await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docRef.path)
            throw e
        }
    }

    suspend fun createProgressEntry(
        entryType: String,
        dateIso: String,
        weightKg: Double,
        heightCm: Double,
        photoUri: String,
        caption: String,
        isPrivate: Boolean,
        workoutFocus: String,
        durationMinutes: Int
    ): Result<String> = runCatching {
        val uid = requireUserId()
        val colRef = db.collection("progress_entries")
        try {
            val safeDate = if (dateIso.length == 10) dateIso else "2026-10-30"
            val payload = mapOf(
                "userId" to uid,
                "entryType" to if (entryType in listOf("WEIGHT_LOG", "PHOTO_PROGRESS", "WORKOUT_CHECKIN")) entryType else "WEIGHT_LOG",
                "dateIso" to safeDate,
                "weightKg" to weightKg.coerceIn(0.0, 350.0),
                "heightCm" to heightCm.coerceIn(0.0, 260.0),
                "photoUri" to photoUri.trim().take(2000),
                "caption" to caption.trim().take(500),
                "isPrivate" to isPrivate,
                "workoutFocus" to workoutFocus.trim().take(100),
                "durationMinutes" to durationMinutes.coerceIn(0, 360),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            val doc = colRef.add(payload).await()
            doc.id
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, colRef.path)
            throw e
        }
    }

    suspend fun deleteProgressEntry(entryId: String): Result<Unit> = runCatching {
        requireUserId()
        val docRef = db.collection("progress_entries").document(entryId)
        try {
            docRef.delete().await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docRef.path)
            throw e
        }
    }

    suspend fun createSocialPost(
        authorName: String,
        authorRole: String,
        authorSpecialty: String,
        postCategory: String,
        title: String,
        content: String,
        photoUri: String,
        dateLabel: String,
        weightBadgeKg: Double
    ): Result<String> = runCatching {
        val uid = requireUserId()
        val colRef = db.collection("posts")
        try {
            val validRole = if (authorRole in listOf("ALUNO", "PROFISSIONAL", "GYMZ_OFICIAL")) authorRole else "ALUNO"
            val validCategory = if (postCategory in listOf("EVOLUCAO", "TREINO", "DICA_PRO", "CURIOSIDADE_IA")) postCategory else "EVOLUCAO"
            val payload = mapOf(
                "userId" to uid,
                "authorName" to authorName.trim().take(80).ifEmpty { "Atleta GymZ" },
                "authorRole" to validRole,
                "authorSpecialty" to authorSpecialty.trim().take(100),
                "postCategory" to validCategory,
                "title" to title.trim().take(140).ifEmpty { "Atualização GymZ" },
                "content" to content.trim().take(2000).ifEmpty { "Mais um dia concluído com foco total!" },
                "photoUri" to photoUri.trim().take(2000),
                "dateLabel" to dateLabel.trim().take(40).ifEmpty { "Hoje" },
                "weightBadgeKg" to weightBadgeKg.coerceIn(0.0, 350.0),
                "likesCount" to 0,
                "visibility" to "PUBLIC",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            val doc = colRef.add(payload).await()
            doc.id
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, colRef.path)
            throw e
        }
    }

    suspend fun likeSocialPost(post: SocialPost): Result<Unit> = runCatching {
        requireUserId()
        require(post.id.isNotBlank()) { "Post ID must not be blank" }
        requireNotNull(post.createdAt) { "Post createdAt must not be null" }
        val docRef = db.collection("posts").document(post.id)
        try {
            val updated = post.copy(
                likesCount = post.likesCount + 1L,
                updatedAt = null
            )
            docRef.set(updated).await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docRef.path)
            throw e
        }
    }

    suspend fun deleteSocialPost(postId: String): Result<Unit> = runCatching {
        requireUserId()
        val docRef = db.collection("posts").document(postId)
        try {
            docRef.delete().await()
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docRef.path)
            throw e
        }
    }
}

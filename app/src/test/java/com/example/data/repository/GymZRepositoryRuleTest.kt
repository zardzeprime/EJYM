package com.example.data.repository

import com.example.base.FirestoreEmulatorTestBase
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Test

class GymZRepositoryRuleTest : FirestoreEmulatorTestBase() {

    @Test
    fun createWorkout_validPayload_createsDocumentAndReturnsId() = runBlocking {
        signInTestUser(ALICE_EMAIL)
        val repository = GymZRepository(firestore)

        val createResult = withTimeout(DEFAULT_TIMEOUT_MS) {
            repository.createWorkout(
                title = "Treino A - Superiores",
                category = "Hipertrofia",
                targetStudentName = "",
                authorRole = "ALUNO",
                exercisesSummary = "Supino Reto 4x10\nDesenvolvimento 4x12",
                estimatedMinutes = 55,
                caloriesBurned = 410
            )
        }
        assertTrue(createResult.isSuccess)
        val workoutId = createResult.getOrThrow()
        assertTrue(workoutId.isNotEmpty())
    }

    @Test
    fun observeWorkouts_authenticatedOwner_emitsRealtimeUpdates() = runBlocking {
        val aliceUid = signInTestUser(ALICE_EMAIL)
        val repository = GymZRepository(firestore)
        val workoutId = withTimeout(DEFAULT_TIMEOUT_MS) {
            repository.createWorkout(
                title = "Leg Day Pesado",
                category = "Força",
                targetStudentName = "",
                authorRole = "ALUNO",
                exercisesSummary = "Agachamento Livre 5x5",
                estimatedMinutes = 65,
                caloriesBurned = 520
            ).getOrThrow()
        }

        val emittedWorkouts = withTimeout(FLOW_TIMEOUT_MS) {
            repository.observeWorkouts(aliceUid).first { list -> list.any { it.id == workoutId } }
        }
        assertTrue(emittedWorkouts.any { it.id == workoutId })
    }

    @Test
    fun getWorkoutById_crossUserAccess_failsWithPermissionDenied() = runBlocking {
        signInTestUser(ALICE_EMAIL)
        val aliceRepo = GymZRepository(firestore)
        val workoutId = withTimeout(DEFAULT_TIMEOUT_MS) {
            aliceRepo.createWorkout(
                title = "Treino Secreto",
                category = "Hipertrofia",
                targetStudentName = "",
                authorRole = "ALUNO",
                exercisesSummary = "Rosca Direta 4x10",
                estimatedMinutes = 45,
                caloriesBurned = 300
            ).getOrThrow()
        }

        signInTestUser(BOB_EMAIL)
        val bobRepo = GymZRepository(firestore)
        val result = withTimeout(DEFAULT_TIMEOUT_MS) {
            bobRepo.getWorkoutById(workoutId)
        }
        assertTrue(result.isFailure)
        val firestoreEx = result.exceptionOrNull()?.unwrapFirestoreException()
        assertNotNull(firestoreEx)
        assertEquals(FirebaseFirestoreException.Code.PERMISSION_DENIED, firestoreEx?.code)
    }

    @Test
    fun observeWorkouts_unauthenticatedUser_failsWithPermissionDenied() = runBlocking {
        auth.signOut()
        val repository = GymZRepository(firestore)

        try {
            withTimeout(FLOW_TIMEOUT_MS) {
                repository.observeWorkouts("unauth_uid").first()
            }
            fail("Expected exception for unauthenticated query")
        } catch (e: Exception) {
            val firestoreException = checkNotNull(e.unwrapFirestoreException()) {
                "Expected nested FirebaseFirestoreException, got $e"
            }
            assertEquals(FirebaseFirestoreException.Code.PERMISSION_DENIED, firestoreException.code)
        }
    }

    @Test
    fun createAndObserveSocialPost_publicVisibility_succeeds() = runBlocking {
        signInTestUser(ALICE_EMAIL)
        val repository = GymZRepository(firestore)
        val postId = withTimeout(DEFAULT_TIMEOUT_MS) {
            repository.createSocialPost(
                authorName = "Alice Fitness",
                authorRole = "PROFISSIONAL",
                authorSpecialty = "Personal Trainer",
                postCategory = "DICA_PRO",
                title = "Hidratação no Treino",
                content = "Beba pelo menos 35ml de água por kg corporal ao longo do dia.",
                photoUri = "",
                dateLabel = "30 Out 2026",
                weightBadgeKg = 64.5
            ).getOrThrow()
        }

        val posts = withTimeout(FLOW_TIMEOUT_MS) {
            repository.observePublicPosts().first { list -> list.any { it.id == postId } }
        }
        assertTrue(posts.any { it.id == postId })
    }

    private companion object {
        const val ALICE_EMAIL = "alice@gymz.com"
        const val BOB_EMAIL = "bob@gymz.com"
        const val DEFAULT_TIMEOUT_MS = 5000L
        const val FLOW_TIMEOUT_MS = 4000L
    }
}

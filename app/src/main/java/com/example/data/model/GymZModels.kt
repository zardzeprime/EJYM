package com.example.data.model

import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "Atleta GymZ",
    val role: String = "ALUNO", // "ALUNO" or "PROFISSIONAL"
    val specialty: String = "Hipertrofia & Estética",
    val bio: String = "Focado na evolução diária no GymZ.",
    val heightCm: Double = 175.0,
    val currentWeightKg: Double = 78.0,
    val targetWeightKg: Double = 75.0,
    val weeklyGoalDays: Long = 5L,
    val themePalette: String = "FUSION", // "FUSION", "CRIMSON_GOLD", "PURPLE_GOLD"
    val peakNotificationsEnabled: Boolean = true,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@IgnoreExtraProperties
data class WorkoutPlan(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val category: String = "Hipertrofia",
    val targetStudentName: String = "",
    val authorRole: String = "ALUNO", // "ALUNO" or "PROFISSIONAL"
    val exercisesSummary: String = "",
    val estimatedMinutes: Long = 60L,
    val caloriesBurned: Long = 420L,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@IgnoreExtraProperties
data class ProgressEntry(
    @DocumentId val id: String = "",
    val userId: String = "",
    val entryType: String = "WEIGHT_LOG", // "WEIGHT_LOG", "PHOTO_PROGRESS", "WORKOUT_CHECKIN"
    val dateIso: String = "", // "YYYY-MM-DD"
    val weightKg: Double = 0.0,
    val heightCm: Double = 0.0,
    val photoUri: String = "",
    val caption: String = "",
    val isPrivate: Boolean = true,
    val workoutFocus: String = "",
    val durationMinutes: Long = 0L,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@IgnoreExtraProperties
data class SocialPost(
    @DocumentId val id: String = "",
    val userId: String = "",
    val authorName: String = "",
    val authorRole: String = "ALUNO", // "ALUNO", "PROFISSIONAL", "GYMZ_OFICIAL"
    val authorSpecialty: String = "",
    val postCategory: String = "EVOLUCAO", // "EVOLUCAO", "TREINO", "DICA_PRO", "CURIOSIDADE_IA"
    val title: String = "",
    val content: String = "",
    val photoUri: String = "",
    val dateLabel: String = "",
    val weightBadgeKg: Double = 0.0,
    val likesCount: Long = 0L,
    val visibility: String = "PUBLIC",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

data class GymZBadge(
    val id: String,
    val title: String,
    val subtitle: String,
    val periodLabel: String, // "SEMANAL", "MENSAL", "ANUAL", "ESPECIAL"
    val isUnlocked: Boolean,
    val progressFraction: Float,
    val progressText: String
)

data class GeneratedGymTip(
    val title: String,
    val category: String,
    val content: String,
    val quickTakeaway: String
)

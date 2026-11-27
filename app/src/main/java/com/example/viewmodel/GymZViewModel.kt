package com.example.viewmodel

import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.GeneratedGymTip
import com.example.data.model.GymZBadge
import com.example.data.model.ProgressEntry
import com.example.data.model.SocialPost
import com.example.data.model.UserProfile
import com.example.data.model.WorkoutPlan
import com.example.data.repository.GymZRepository
import com.google.firebase.Firebase
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Schema
import com.google.firebase.ai.type.generationConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeout
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

sealed interface UiState<out T> {
    data object Loading : UiState<Nothing>
    data class Success<T>(val data: T) : UiState<T>
    data class Error(val message: String) : UiState<Nothing>
}

sealed interface TipAutomationState {
    data object Idle : TipAutomationState
    data object Researching : TipAutomationState
    data class Success(val tip: GeneratedGymTip) : TipAutomationState
    data class Error(val message: String) : TipAutomationState
}

class GymZViewModel(
    private val repository: GymZRepository,
    private val currentUserId: String,
    private val defaultDisplayName: String
) : ViewModel() {

    private val tipSchema = Schema.obj(
        properties = mapOf(
            "title" to Schema.string(description = "Catchy practical title in Portuguese for a bodybuilding tip or curiosity"),
            "category" to Schema.string(description = "Topic area such as Hipertrofia Pratica, Alimentacao, Descanso, ou Curiosidade"),
            "content" to Schema.string(description = "Friendly, non-scientific, practical and useful explanation in Portuguese (2 to 4 sentences)"),
            "quickTakeaway" to Schema.string(description = "1-sentence actionable rule of thumb for the gym")
        )
    )

    private val tipGenerativeModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-3.8-flash",
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = tipSchema
            }
        )
    }

    val userProfileState: StateFlow<UiState<UserProfile?>> = repository.observeUserProfile(currentUserId)
        .map<UserProfile?, UiState<UserProfile?>> { UiState.Success(it) }
        .catch { e ->
            Log.w(TAG, "Error observing user profile", e)
            emit(UiState.Error(e.localizedMessage ?: "Erro ao carregar perfil"))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000L), UiState.Loading)

    val workoutsState: StateFlow<UiState<List<WorkoutPlan>>> = repository.observeWorkouts(currentUserId)
        .map<List<WorkoutPlan>, UiState<List<WorkoutPlan>>> { UiState.Success(it) }
        .catch { e ->
            Log.w(TAG, "Error observing workouts", e)
            emit(UiState.Error(e.localizedMessage ?: "Erro ao carregar treinos"))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000L), UiState.Loading)

    val progressEntriesState: StateFlow<UiState<List<ProgressEntry>>> = repository.observeProgressEntries(currentUserId)
        .map<List<ProgressEntry>, UiState<List<ProgressEntry>>> { UiState.Success(it) }
        .catch { e ->
            Log.w(TAG, "Error observing progress entries", e)
            emit(UiState.Error(e.localizedMessage ?: "Erro ao carregar progresso"))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000L), UiState.Loading)

    val socialPostsState: StateFlow<UiState<List<SocialPost>>> = repository.observePublicPosts()
        .map<List<SocialPost>, UiState<List<SocialPost>>> { UiState.Success(it) }
        .catch { e ->
            Log.w(TAG, "Error observing social posts", e)
            emit(UiState.Error(e.localizedMessage ?: "Erro ao carregar feed social"))
        }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000L), UiState.Loading)

    private val _tipAutomationState = MutableStateFlow<TipAutomationState>(TipAutomationState.Idle)
    val tipAutomationState: StateFlow<TipAutomationState> = _tipAutomationState.asStateFlow()

    private val _feedbackBanner = MutableStateFlow<String?>(null)
    val feedbackBanner: StateFlow<String?> = _feedbackBanner.asStateFlow()

    private var hasSeededInitialContent = false

    fun clearFeedbackBanner() {
        _feedbackBanner.value = null
    }

    fun ensureStarterDataIfEmpty(
        profile: UserProfile?,
        workouts: List<WorkoutPlan>,
        progress: List<ProgressEntry>,
        posts: List<SocialPost>
    ) {
        if (hasSeededInitialContent) return
        hasSeededInitialContent = true

        viewModelScope.launch {
            if (profile == null) {
                repository.saveUserProfile(
                    displayName = defaultDisplayName.ifBlank { "Atleta GymZ" },
                    role = "ALUNO",
                    specialty = "Hipertrofia & Definição",
                    bio = "Evoluindo todo dia no GymZ! Foco na constância e nas insígnias.",
                    heightCm = 176.0,
                    currentWeightKg = 78.5,
                    targetWeightKg = 75.0,
                    weeklyGoalDays = 5,
                    themePalette = "FUSION",
                    peakNotificationsEnabled = true,
                    existingProfile = null
                )
            }

            if (workouts.isEmpty()) {
                repository.createWorkout(
                    title = "Treino A • Peito, Ombro & Tríceps",
                    category = "Hipertrofia",
                    targetStudentName = "",
                    authorRole = "ALUNO",
                    exercisesSummary = "1. Supino Inclinado com Halteres — 4x10 (28kg)\n2. Supino Reto Máquina — 4x12\n3. Elevação Lateral — 4x15 (12kg)\n4. Tríceps Corda na Polia — 4x12\n5. Tríceps Francês — 3x12",
                    estimatedMinutes = 55,
                    caloriesBurned = 430
                )
                repository.createWorkout(
                    title = "Treino B • Costas, Trapézio & Bíceps",
                    category = "Força & Densidade",
                    targetStudentName = "",
                    authorRole = "ALUNO",
                    exercisesSummary = "1. Puxada Alta Frontal — 4x10\n2. Remada Curvada Pronada — 4x10\n3. Remada Baixa Triângulo — 3x12\n4. Rosca Direta Barra W — 4x10\n5. Rosca Martelo — 3x12",
                    estimatedMinutes = 60,
                    caloriesBurned = 460
                )
                repository.createWorkout(
                    title = "Protocolo Pro • Leg Day Completo",
                    category = "Prescrição Profissional",
                    targetStudentName = "Comunidade GymZ",
                    authorRole = "PROFISSIONAL",
                    exercisesSummary = "1. Agachamento Livre — 4x8-10\n2. Leg Press 45° — 4x12\n3. Cadeira Extensora (Drop-set) — 4x15\n4. Mesa Flexora — 4x12\n5. Panturrilha em Pé — 5x15",
                    estimatedMinutes = 65,
                    caloriesBurned = 550
                )
            }

            if (progress.isEmpty()) {
                val cal = Calendar.getInstance()
                val isoFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)

                val todayIso = isoFmt.format(cal.time)
                cal.add(Calendar.DAY_OF_YEAR, -2)
                val twoDaysAgoIso = isoFmt.format(cal.time)
                cal.add(Calendar.DAY_OF_YEAR, -3)
                val fiveDaysAgoIso = isoFmt.format(cal.time)
                cal.add(Calendar.DAY_OF_YEAR, -5)
                val tenDaysAgoIso = isoFmt.format(cal.time)

                repository.createProgressEntry(
                    entryType = "WEIGHT_LOG",
                    dateIso = tenDaysAgoIso,
                    weightKg = 80.2,
                    heightCm = 176.0,
                    photoUri = "",
                    caption = "Início do acompanhamento no GymZ",
                    isPrivate = true,
                    workoutFocus = "Avaliação Inicial",
                    durationMinutes = 45
                )
                repository.createProgressEntry(
                    entryType = "WEIGHT_LOG",
                    dateIso = fiveDaysAgoIso,
                    weightKg = 79.4,
                    heightCm = 176.0,
                    photoUri = "",
                    caption = "Dieta ajustada + cardio pós-treino",
                    isPrivate = true,
                    workoutFocus = "Costas & Bíceps",
                    durationMinutes = 55
                )
                repository.createProgressEntry(
                    entryType = "WORKOUT_CHECKIN",
                    dateIso = twoDaysAgoIso,
                    weightKg = 78.9,
                    heightCm = 176.0,
                    photoUri = "",
                    caption = "Leg Day concluído sem pular panturrilha!",
                    isPrivate = false,
                    workoutFocus = "Pernas Completo",
                    durationMinutes = 65
                )
                repository.createProgressEntry(
                    entryType = "WEIGHT_LOG",
                    dateIso = todayIso,
                    weightKg = 78.5,
                    heightCm = 176.0,
                    photoUri = "",
                    caption = "Evolução constante na semana!",
                    isPrivate = true,
                    workoutFocus = "Peito, Ombro & Tríceps",
                    durationMinutes = 55
                )
            }

            if (posts.isEmpty()) {
                repository.createSocialPost(
                    authorName = "Perfil Principal • GymZ Oficial",
                    authorRole = "GYMZ_OFICIAL",
                    authorSpecialty = "Automação de Dicas & Curiosidades",
                    postCategory = "CURIOSIDADE_IA",
                    title = "Curiosidade: Por que você fica mais forte depois de descansar?",
                    content = "Muita gente acha que o músculo cresce durante o treino, mas na verdade na academia você só dá o estímulo! É durante o sono e os dias de descanso que o corpo reconstrói as fibras maiores e mais fortes. Regra de ouro prática: valorize suas 7h a 8h de sono tanto quanto o seu pré-treino!",
                    photoUri = "",
                    dateLabel = currentDisplayDate(),
                    weightBadgeKg = 0.0
                )
                repository.createSocialPost(
                    authorName = "Prof. Lucas Andrade",
                    authorRole = "PROFISSIONAL",
                    authorSpecialty = "Personal Trainer • Especialista em Hipertrofia",
                    postCategory = "DICA_PRO",
                    title = "Dica Prática: Controle a descida do peso (Fase Excêntrica)",
                    content = "Sem complicação científica: em vez de soltar o peso de uma vez no supino ou na rosca, conte 2 a 3 segundos segurando a descida. Isso recruta muito mais fibras e protege suas articulações sem precisar colocar cargas absurdas!",
                    photoUri = "",
                    dateLabel = currentDisplayDate(),
                    weightBadgeKg = 0.0
                )
            }
        }
    }

    fun generateAndPublishOfficialTip(topicArea: String) {
        viewModelScope.launch {
            _tipAutomationState.value = TipAutomationState.Researching
            try {
                val prompt = """
                    Você é o curador oficial do Perfil Principal do aplicativo GymZ.
                    Faça uma pesquisa rápida de conhecimento prático sobre musculação e gere uma dica ou curiosidade sobre o tema: "$topicArea".
                    Regras obrigatórias:
                    - Linguagem acessível, motivadora, direta e SEM jargão científico complicado.
                    - Deve ser realmente útil no dia a dia de quem treina (alunos iniciantes e intermediários).
                    - Em português do Brasil.
                """.trimIndent()

                val response = withTimeout(60_000L) {
                    tipGenerativeModel.generateContent(prompt)
                }
                val jsonString = response.text ?: throw IllegalStateException("A IA retornou uma resposta vazia.")
                val json = JSONObject(jsonString)

                val tip = GeneratedGymTip(
                    title = json.optString("title", "Dica Prática GymZ"),
                    category = json.optString("category", topicArea),
                    content = json.optString("content", ""),
                    quickTakeaway = json.optString("quickTakeaway", "")
                )

                val fullPostBody = buildString {
                    append(tip.content.trim())
                    if (tip.quickTakeaway.isNotBlank()) {
                        append("\n\n💡 Regra de Ouro: ")
                        append(tip.quickTakeaway.trim())
                    }
                }

                repository.createSocialPost(
                    authorName = "Perfil Principal • GymZ Oficial",
                    authorRole = "GYMZ_OFICIAL",
                    authorSpecialty = "Automação de Dicas • ${tip.category}",
                    postCategory = "CURIOSIDADE_IA",
                    title = tip.title,
                    content = fullPostBody,
                    photoUri = "",
                    dateLabel = currentDisplayDate(),
                    weightBadgeKg = 0.0
                ).getOrThrow()

                _tipAutomationState.value = TipAutomationState.Success(tip)
                _feedbackBanner.value = "Nova dica oficial publicada automaticamente no Feed!"
            } catch (e: TimeoutCancellationException) {
                Log.e(TAG, "AI Tip generation timed out", e)
                _tipAutomationState.value = TipAutomationState.Error("A pesquisa de dica demorou mais de 60 segundos. Tente novamente.")
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e(TAG, "Failed to generate official tip", e)
                _tipAutomationState.value = TipAutomationState.Error(e.localizedMessage ?: "Falha ao gerar dica automática.")
            }
        }
    }

    fun updateProfile(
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
    ) {
        viewModelScope.launch {
            val res = repository.saveUserProfile(
                displayName = displayName,
                role = role,
                specialty = specialty,
                bio = bio,
                heightCm = heightCm,
                currentWeightKg = currentWeightKg,
                targetWeightKg = targetWeightKg,
                weeklyGoalDays = weeklyGoalDays,
                themePalette = themePalette,
                peakNotificationsEnabled = peakNotificationsEnabled,
                existingProfile = existingProfile
            )
            if (res.isSuccess) {
                _feedbackBanner.value = "Perfil e preferências atualizados com sucesso!"
            } else {
                _feedbackBanner.value = "Erro ao atualizar perfil: ${res.exceptionOrNull()?.localizedMessage}"
            }
        }
    }

    fun switchThemePalette(newPalette: String, existingProfile: UserProfile?) {
        val p = existingProfile ?: UserProfile(userId = currentUserId, displayName = defaultDisplayName)
        updateProfile(
            displayName = p.displayName,
            role = p.role,
            specialty = p.specialty,
            bio = p.bio,
            heightCm = p.heightCm,
            currentWeightKg = p.currentWeightKg,
            targetWeightKg = p.targetWeightKg,
            weeklyGoalDays = p.weeklyGoalDays.toInt(),
            themePalette = newPalette,
            peakNotificationsEnabled = p.peakNotificationsEnabled,
            existingProfile = existingProfile
        )
    }

    fun switchUserRole(newRole: String, existingProfile: UserProfile?) {
        val p = existingProfile ?: UserProfile(userId = currentUserId, displayName = defaultDisplayName)
        val defaultSpec = if (newRole == "PROFISSIONAL") "Personal Trainer & Consultoria" else "Hipertrofia & Estética"
        updateProfile(
            displayName = p.displayName,
            role = newRole,
            specialty = if (p.specialty.isBlank()) defaultSpec else p.specialty,
            bio = p.bio,
            heightCm = p.heightCm,
            currentWeightKg = p.currentWeightKg,
            targetWeightKg = p.targetWeightKg,
            weeklyGoalDays = p.weeklyGoalDays.toInt(),
            themePalette = p.themePalette,
            peakNotificationsEnabled = p.peakNotificationsEnabled,
            existingProfile = existingProfile
        )
    }

    fun addWorkout(
        title: String,
        category: String,
        targetStudentName: String,
        authorRole: String,
        exercisesSummary: String,
        estimatedMinutes: Int,
        caloriesBurned: Int,
        shareToSocialFeed: Boolean,
        authorName: String
    ) {
        viewModelScope.launch {
            val res = repository.createWorkout(
                title = title,
                category = category,
                targetStudentName = targetStudentName,
                authorRole = authorRole,
                exercisesSummary = exercisesSummary,
                estimatedMinutes = estimatedMinutes,
                caloriesBurned = caloriesBurned
            )
            if (res.isSuccess) {
                if (shareToSocialFeed) {
                    val subtitle = if (targetStudentName.isNotBlank()) {
                        "Prescrição para $targetStudentName • $category"
                    } else {
                        "Ficha de Treino • $category ($estimatedMinutes min)"
                    }
                    repository.createSocialPost(
                        authorName = authorName,
                        authorRole = authorRole,
                        authorSpecialty = subtitle,
                        postCategory = if (authorRole == "PROFISSIONAL") "DICA_PRO" else "TREINO",
                        title = title,
                        content = exercisesSummary,
                        photoUri = "",
                        dateLabel = currentDisplayDate(),
                        weightBadgeKg = 0.0
                    )
                }
                _feedbackBanner.value = "Treino salvo com sucesso!"
            } else {
                _feedbackBanner.value = "Erro ao criar treino: ${res.exceptionOrNull()?.localizedMessage}"
            }
        }
    }

    fun deleteWorkout(workoutId: String) {
        viewModelScope.launch {
            repository.deleteWorkout(workoutId)
            _feedbackBanner.value = "Treino removido."
        }
    }

    fun logProgressOrCheckIn(
        entryType: String,
        dateIso: String,
        weightKg: Double,
        heightCm: Double,
        photoUri: String,
        caption: String,
        isPrivate: Boolean,
        workoutFocus: String,
        durationMinutes: Int,
        existingProfile: UserProfile?
    ) {
        viewModelScope.launch {
            val safeDate = dateIso.ifBlank { currentIsoDate() }
            val res = repository.createProgressEntry(
                entryType = entryType,
                dateIso = safeDate,
                weightKg = weightKg,
                heightCm = heightCm,
                photoUri = photoUri,
                caption = caption,
                isPrivate = isPrivate,
                workoutFocus = workoutFocus,
                durationMinutes = durationMinutes
            )
            if (res.isSuccess) {
                if (weightKg >= 20.0 && existingProfile != null) {
                    repository.saveUserProfile(
                        displayName = existingProfile.displayName,
                        role = existingProfile.role,
                        specialty = existingProfile.specialty,
                        bio = existingProfile.bio,
                        heightCm = if (heightCm >= 50.0) heightCm else existingProfile.heightCm,
                        currentWeightKg = weightKg,
                        targetWeightKg = existingProfile.targetWeightKg,
                        weeklyGoalDays = existingProfile.weeklyGoalDays.toInt(),
                        themePalette = existingProfile.themePalette,
                        peakNotificationsEnabled = existingProfile.peakNotificationsEnabled,
                        existingProfile = existingProfile
                    )
                }
                if (!isPrivate) {
                    val authorName = existingProfile?.displayName ?: defaultDisplayName.ifBlank { "Atleta GymZ" }
                    val role = existingProfile?.role ?: "ALUNO"
                    val postTitle = when (entryType) {
                        "PHOTO_PROGRESS" -> "Foto de Progresso ($safeDate)"
                        "WORKOUT_CHECKIN" -> "Treino Pago: ${workoutFocus.ifBlank { "Sessão Concluída" }}"
                        else -> "Atualização de Evolução (${String.format(Locale.US, "%.1f", weightKg)} kg)"
                    }
                    repository.createSocialPost(
                        authorName = authorName,
                        authorRole = role,
                        authorSpecialty = existingProfile?.specialty ?: "Evolução GymZ",
                        postCategory = "EVOLUCAO",
                        title = postTitle,
                        content = caption.ifBlank { "Mais um passo registrado no meu progresso dentro do GymZ! Constância acima de tudo." },
                        photoUri = photoUri,
                        dateLabel = safeDate,
                        weightBadgeKg = weightKg
                    )
                }
                _feedbackBanner.value = if (!isPrivate) {
                    "Progresso salvo e compartilhado na Rede Social!"
                } else {
                    "Progresso salvo no seu histórico privado!"
                }
            } else {
                _feedbackBanner.value = "Erro ao registrar progresso: ${res.exceptionOrNull()?.localizedMessage}"
            }
        }
    }

    fun deleteProgressEntry(entryId: String) {
        viewModelScope.launch {
            repository.deleteProgressEntry(entryId)
            _feedbackBanner.value = "Registro removido."
        }
    }

    fun publishSocialPost(
        authorName: String,
        authorRole: String,
        authorSpecialty: String,
        postCategory: String,
        title: String,
        content: String,
        photoUri: String,
        weightBadgeKg: Double
    ) {
        viewModelScope.launch {
            val res = repository.createSocialPost(
                authorName = authorName,
                authorRole = authorRole,
                authorSpecialty = authorSpecialty,
                postCategory = postCategory,
                title = title,
                content = content,
                photoUri = photoUri,
                dateLabel = currentDisplayDate(),
                weightBadgeKg = weightBadgeKg
            )
            if (res.isSuccess) {
                _feedbackBanner.value = "Postagem publicada na Rede Social GymZ!"
            } else {
                _feedbackBanner.value = "Erro ao publicar: ${res.exceptionOrNull()?.localizedMessage}"
            }
        }
    }

    fun likePost(post: SocialPost) {
        viewModelScope.launch {
            repository.likeSocialPost(post)
        }
    }

    fun deletePost(postId: String) {
        viewModelScope.launch {
            repository.deleteSocialPost(postId)
            _feedbackBanner.value = "Postagem excluída."
        }
    }

    fun computeBadges(
        entries: List<ProgressEntry>,
        weeklyGoal: Int
    ): List<GymZBadge> {
        val trainedDates = entries.map { it.dateIso }.distinct()
        val now = Calendar.getInstance()
        val currentYearPrefix = String.format(Locale.US, "%04d", now.get(Calendar.YEAR))
        val currentMonthPrefix = String.format(
            Locale.US,
            "%04d-%02d",
            now.get(Calendar.YEAR),
            now.get(Calendar.MONTH) + 1
        )

        val weekDates = currentWeekIsoDates()
        val trainedThisWeek = trainedDates.count { it in weekDates }
        val trainedThisMonth = trainedDates.count { it.startsWith(currentMonthPrefix) }
        val trainedThisYear = trainedDates.count { it.startsWith(currentYearPrefix) }
        val photosUploaded = entries.count { it.entryType == "PHOTO_PROGRESS" || it.photoUri.isNotBlank() }
        val weightLogsCount = entries.count { it.weightKg > 0.0 }

        val safeWeeklyGoal = weeklyGoal.coerceIn(1, 7)

        return listOf(
            GymZBadge(
                id = "weekly_warrior",
                title = "Guerreiro da Semana",
                subtitle = "Treine $safeWeeklyGoal dias na semana atual",
                periodLabel = "SEMANAL",
                isUnlocked = trainedThisWeek >= safeWeeklyGoal,
                progressFraction = (trainedThisWeek.toFloat() / safeWeeklyGoal.toFloat()).coerceIn(0f, 1f),
                progressText = "$trainedThisWeek / $safeWeeklyGoal dias na semana"
            ),
            GymZBadge(
                id = "weekly_start",
                title = "Ignição Semanal (3x)",
                subtitle = "Marque presença em pelo menos 3 dias na semana",
                periodLabel = "SEMANAL",
                isUnlocked = trainedThisWeek >= 3,
                progressFraction = (trainedThisWeek.toFloat() / 3f).coerceIn(0f, 1f),
                progressText = "$trainedThisWeek / 3 dias"
            ),
            GymZBadge(
                id = "monthly_bronze",
                title = "Ritmo de Bronze (8x/Mês)",
                subtitle = "Complete 8 dias de treino dentro do mês",
                periodLabel = "MENSAL",
                isUnlocked = trainedThisMonth >= 8,
                progressFraction = (trainedThisMonth.toFloat() / 8f).coerceIn(0f, 1f),
                progressText = "$trainedThisMonth / 8 dias no mês"
            ),
            GymZBadge(
                id = "monthly_gold",
                title = "Domínio Dourado (16x/Mês)",
                subtitle = "Complete 16 treinos no mesmo mês",
                periodLabel = "MENSAL",
                isUnlocked = trainedThisMonth >= 16,
                progressFraction = (trainedThisMonth.toFloat() / 16f).coerceIn(0f, 1f),
                progressText = "$trainedThisMonth / 16 dias no mês"
            ),
            GymZBadge(
                id = "photo_evolution",
                title = "Registro Visual do Shape",
                subtitle = "Adicione fotos datadas para comparar sua evolução",
                periodLabel = "ESPECIAL",
                isUnlocked = photosUploaded >= 1,
                progressFraction = (photosUploaded.toFloat() / 1f).coerceIn(0f, 1f),
                progressText = "$photosUploaded foto(s) registrada(s)"
            ),
            GymZBadge(
                id = "annual_legend",
                title = "Centurião do Ano ($currentYearPrefix)",
                subtitle = "Acumule 50 dias treinados no calendário anual",
                periodLabel = "ANUAL",
                isUnlocked = trainedThisYear >= 50 || weightLogsCount >= 10,
                progressFraction = (trainedThisYear.toFloat() / 50f).coerceIn(0f, 1f),
                progressText = "$trainedThisYear / 50 treinos no ano"
            )
        )
    }

    companion object {
        private const val TAG = "GymZViewModel"

        fun currentIsoDate(): String {
            return SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
        }

        fun currentDisplayDate(): String {
            return SimpleDateFormat("dd MMM yyyy", Locale("pt", "BR")).format(Date())
        }

        fun currentWeekIsoDates(): List<String> {
            val cal = Calendar.getInstance()
            cal.firstDayOfWeek = Calendar.MONDAY
            cal.set(Calendar.DAY_OF_WEEK, Calendar.MONDAY)
            val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
            return (0..6).map { offset ->
                val dayCal = cal.clone() as Calendar
                dayCal.add(Calendar.DAY_OF_YEAR, offset)
                fmt.format(dayCal.time)
            }
        }
    }
}

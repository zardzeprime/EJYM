package com.example

import android.app.Application
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.DynamicFeed
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.auth.AuthScreen
import com.example.auth.signOut
import com.example.data.model.ProgressEntry
import com.example.data.model.SocialPost
import com.example.data.model.UserProfile
import com.example.data.model.WorkoutPlan
import com.example.data.repository.GymZRepository
import com.example.notification.PeakHourNotificationScheduler
import com.example.ui.screens.ProfileAndSettingsScreen
import com.example.ui.screens.ProgressAndCalendarScreen
import com.example.ui.screens.SocialFeedScreen
import com.example.ui.screens.WorkoutsHubScreen
import com.example.ui.theme.CrimsonRed
import com.example.ui.theme.GymZTheme
import com.example.ui.theme.ImperialGold
import com.example.ui.theme.ObsidianBlack
import com.example.ui.theme.RoyalPurple
import com.example.viewmodel.GymZViewModel
import com.example.viewmodel.UiState
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // MANDATORY STEP 1: Configure App Check with launch intent before any UI or Firebase calls
        configureAppCheck(this, intent)

        enableEdgeToEdge()
        setContent {
            GymZAppRoot()
        }
    }
}

internal fun FirebaseAuth.authStateFlow(): Flow<FirebaseUser?> = callbackFlow {
    val listener = FirebaseAuth.AuthStateListener { auth ->
        trySend(auth.currentUser)
    }
    addAuthStateListener(listener)
    awaitClose { removeAuthStateListener(listener) }
}

enum class GymZTab(val label: String) {
    SOCIAL("Rede Social"),
    WORKOUTS("Treinos"),
    PROGRESS("Progresso"),
    PROFILE("Meu Perfil")
}

@Composable
fun GymZAppRoot(auth: FirebaseAuth = Firebase.auth) {
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)
    val user = currentUser

    if (user == null) {
        GymZTheme(themePalette = "FUSION") {
            AuthScreen(onAuthSuccess = {})
        }
    } else {
        AuthenticatedGymZApp(
            currentUserId = user.uid,
            defaultDisplayName = user.displayName ?: "Atleta GymZ"
        )
    }
}

@Composable
fun AuthenticatedGymZApp(
    currentUserId: String,
    defaultDisplayName: String
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val viewModel: GymZViewModel = viewModel(
        key = currentUserId,
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY]) as Application
                val databaseId = app.getString(R.string.firestore_database_id)
                val db = FirebaseFirestore.getInstance(databaseId)
                GymZViewModel(
                    repository = GymZRepository(db),
                    currentUserId = currentUserId,
                    defaultDisplayName = defaultDisplayName
                )
            }
        }
    )

    val profileState by viewModel.userProfileState.collectAsStateWithLifecycle()
    val workoutsState by viewModel.workoutsState.collectAsStateWithLifecycle()
    val progressState by viewModel.progressEntriesState.collectAsStateWithLifecycle()
    val postsState by viewModel.socialPostsState.collectAsStateWithLifecycle()
    val tipState by viewModel.tipAutomationState.collectAsStateWithLifecycle()
    val feedbackBanner by viewModel.feedbackBanner.collectAsStateWithLifecycle()

    val currentProfile: UserProfile? = (profileState as? UiState.Success)?.data
    val currentWorkouts: List<WorkoutPlan> = (workoutsState as? UiState.Success)?.data ?: emptyList()
    val currentProgress: List<ProgressEntry> = (progressState as? UiState.Success)?.data ?: emptyList()
    val currentPosts: List<SocialPost> = (postsState as? UiState.Success)?.data ?: emptyList()

    // Seed initial workouts, progress, and official tips if the user's account is brand new
    LaunchedEffect(profileState, workoutsState, progressState, postsState) {
        if (profileState is UiState.Success &&
            workoutsState is UiState.Success &&
            progressState is UiState.Success &&
            postsState is UiState.Success
        ) {
            viewModel.ensureStarterDataIfEmpty(
                profile = currentProfile,
                workouts = currentWorkouts,
                progress = currentProgress,
                posts = currentPosts
            )
        }
    }

    // Schedule peak hours notifications (6h, 12h, 15h, 17h, 19h) when enabled
    LaunchedEffect(currentProfile?.peakNotificationsEnabled) {
        if (currentProfile?.peakNotificationsEnabled != false) {
            PeakHourNotificationScheduler.scheduleAllPeakHours(context)
        }
    }

    var currentTab by rememberSaveable { mutableStateOf(GymZTab.SOCIAL) }

    // Mandatory BackHandler for secondary screens returning to the Social home screen
    if (currentTab != GymZTab.SOCIAL) {
        BackHandler {
            currentTab = GymZTab.SOCIAL
        }
    }

    val activePalette = currentProfile?.themePalette ?: "FUSION"
    val badges = remember(currentProgress, currentProfile?.weeklyGoalDays) {
        viewModel.computeBadges(
            entries = currentProgress,
            weeklyGoal = (currentProfile?.weeklyGoalDays ?: 5L).toInt()
        )
    }

    GymZTheme(themePalette = activePalette) {
        Scaffold(
            contentWindowInsets = WindowInsets.safeDrawing,
            topBar = {
                GymZTopBar(
                    userProfile = currentProfile,
                    activeTab = currentTab,
                    onRoleClick = {
                        val nextRole = if (currentProfile?.role == "PROFISSIONAL") "ALUNO" else "PROFISSIONAL"
                        viewModel.switchUserRole(nextRole, currentProfile)
                    }
                )
            },
            bottomBar = {
                NavigationBar(
                    containerColor = MaterialTheme.colorScheme.surface,
                    tonalElevation = 8.dp
                ) {
                    NavigationBarItem(
                        selected = currentTab == GymZTab.SOCIAL,
                        onClick = { currentTab = GymZTab.SOCIAL },
                        icon = { Icon(Icons.Default.DynamicFeed, contentDescription = "Rede Social") },
                        label = { Text("Rede Social") },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = ObsidianBlack,
                            selectedTextColor = ImperialGold,
                            indicatorColor = ImperialGold
                        ),
                        modifier = Modifier.testTag("nav_social")
                    )
                    NavigationBarItem(
                        selected = currentTab == GymZTab.WORKOUTS,
                        onClick = { currentTab = GymZTab.WORKOUTS },
                        icon = { Icon(Icons.Default.FitnessCenter, contentDescription = "Treinos") },
                        label = { Text("Treinos") },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = ObsidianBlack,
                            selectedTextColor = ImperialGold,
                            indicatorColor = ImperialGold
                        ),
                        modifier = Modifier.testTag("nav_workouts")
                    )
                    NavigationBarItem(
                        selected = currentTab == GymZTab.PROGRESS,
                        onClick = { currentTab = GymZTab.PROGRESS },
                        icon = { Icon(Icons.Default.CalendarMonth, contentDescription = "Progresso e Calendário") },
                        label = { Text("Progresso") },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = ObsidianBlack,
                            selectedTextColor = ImperialGold,
                            indicatorColor = ImperialGold
                        ),
                        modifier = Modifier.testTag("nav_progress")
                    )
                    NavigationBarItem(
                        selected = currentTab == GymZTab.PROFILE,
                        onClick = { currentTab = GymZTab.PROFILE },
                        icon = { Icon(Icons.Default.Person, contentDescription = "Meu Perfil") },
                        label = { Text("Perfil") },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = ObsidianBlack,
                            selectedTextColor = ImperialGold,
                            indicatorColor = ImperialGold
                        ),
                        modifier = Modifier.testTag("nav_profile")
                    )
                }
            }
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(MaterialTheme.colorScheme.background)
                    .padding(innerPadding)
            ) {
                AnimatedVisibility(visible = !feedbackBanner.isNullOrBlank()) {
                    Surface(
                        color = ImperialGold.copy(alpha = 0.2f),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = feedbackBanner.orEmpty(),
                                style = MaterialTheme.typography.labelLarge,
                                color = ImperialGold,
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(onClick = { viewModel.clearFeedbackBanner() }) {
                                Text("OK", color = ImperialGold, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }

                Box(modifier = Modifier.weight(1f)) {
                    when (currentTab) {
                        GymZTab.SOCIAL -> SocialFeedScreen(
                            currentUserId = currentUserId,
                            userProfile = currentProfile,
                            posts = currentPosts,
                            tipState = tipState,
                            onGenerateOfficialTip = { topic ->
                                viewModel.generateAndPublishOfficialTip(topic)
                            },
                            onPublishPost = { title, content, category, photoUri, weightBadgeKg ->
                                viewModel.publishSocialPost(
                                    authorName = currentProfile?.displayName ?: defaultDisplayName,
                                    authorRole = currentProfile?.role ?: "ALUNO",
                                    authorSpecialty = currentProfile?.specialty ?: "Membro GymZ",
                                    postCategory = category,
                                    title = title,
                                    content = content,
                                    photoUri = photoUri,
                                    weightBadgeKg = weightBadgeKg
                                )
                            },
                            onLikePost = { post -> viewModel.likePost(post) },
                            onDeletePost = { postId -> viewModel.deletePost(postId) }
                        )

                        GymZTab.WORKOUTS -> WorkoutsHubScreen(
                            userProfile = currentProfile,
                            workouts = currentWorkouts,
                            onSwitchRole = { newRole ->
                                viewModel.switchUserRole(newRole, currentProfile)
                            },
                            onCreateWorkout = { title, cat, student, role, exercises, mins, cals, share ->
                                viewModel.addWorkout(
                                    title = title,
                                    category = cat,
                                    targetStudentName = student,
                                    authorRole = role,
                                    exercisesSummary = exercises,
                                    estimatedMinutes = mins,
                                    caloriesBurned = cals,
                                    shareToSocialFeed = share,
                                    authorName = currentProfile?.displayName ?: defaultDisplayName
                                )
                            },
                            onCompleteWorkoutToday = { workout ->
                                viewModel.logProgressOrCheckIn(
                                    entryType = "WORKOUT_CHECKIN",
                                    dateIso = GymZViewModel.currentIsoDate(),
                                    weightKg = currentProfile?.currentWeightKg ?: 78.0,
                                    heightCm = currentProfile?.heightCm ?: 176.0,
                                    photoUri = "",
                                    caption = "Treino concluído: ${workout.title} (${workout.estimatedMinutes} min)",
                                    isPrivate = false,
                                    workoutFocus = workout.title,
                                    durationMinutes = workout.estimatedMinutes.toInt(),
                                    existingProfile = currentProfile
                                )
                            },
                            onDeleteWorkout = { id -> viewModel.deleteWorkout(id) }
                        )

                        GymZTab.PROGRESS -> ProgressAndCalendarScreen(
                            userProfile = currentProfile,
                            entries = currentProgress,
                            badges = badges,
                            onAddProgressEntry = { type, dateIso, w, h, photoUri, caption, isPrivate, focus, mins ->
                                viewModel.logProgressOrCheckIn(
                                    entryType = type,
                                    dateIso = dateIso,
                                    weightKg = w,
                                    heightCm = h,
                                    photoUri = photoUri,
                                    caption = caption,
                                    isPrivate = isPrivate,
                                    workoutFocus = focus,
                                    durationMinutes = mins,
                                    existingProfile = currentProfile
                                )
                            },
                            onDeleteEntry = { id -> viewModel.deleteProgressEntry(id) }
                        )

                        GymZTab.PROFILE -> ProfileAndSettingsScreen(
                            userProfile = currentProfile,
                            onSaveProfile = { name, role, spec, bio, h, w, targetW, goalDays, palette, notif ->
                                viewModel.updateProfile(
                                    displayName = name,
                                    role = role,
                                    specialty = spec,
                                    bio = bio,
                                    heightCm = h,
                                    currentWeightKg = w,
                                    targetWeightKg = targetW,
                                    weeklyGoalDays = goalDays,
                                    themePalette = palette,
                                    peakNotificationsEnabled = notif,
                                    existingProfile = currentProfile
                                )
                            },
                            onSwitchTheme = { newPalette ->
                                viewModel.switchThemePalette(newPalette, currentProfile)
                            },
                            onSignOut = {
                                signOut(
                                    context = context,
                                    credentialManager = credentialManager,
                                    onSignOutComplete = {},
                                    scope = scope
                                )
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun GymZTopBar(
    userProfile: UserProfile?,
    activeTab: GymZTab,
    onRoleClick: () -> Unit
) {
    val role = userProfile?.role ?: "ALUNO"
    val roleColor = if (role == "PROFISSIONAL") RoyalPurple else CrimsonRed

    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 4.dp,
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .windowInsetsPadding(WindowInsets.statusBars)
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(38.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.linearGradient(listOf(CrimsonRed, RoyalPurple, ImperialGold))
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.FitnessCenter,
                        contentDescription = null,
                        tint = ObsidianBlack,
                        modifier = Modifier.size(20.dp)
                    )
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text(
                        text = "GYMZ",
                        style = MaterialTheme.typography.titleLarge,
                        color = ImperialGold,
                        fontWeight = FontWeight.Black,
                        letterSpacing = 2.sp
                    )
                    Text(
                        text = activeTab.label,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Surface(
                color = roleColor.copy(alpha = 0.22f),
                shape = RoundedCornerShape(20.dp),
                onClick = onRoleClick,
                modifier = Modifier.testTag("top_role_badge")
            ) {
                Text(
                    text = if (role == "PROFISSIONAL") "🎓 PROFISSIONAL" else "🔥 ALUNO",
                    style = MaterialTheme.typography.labelLarge,
                    color = Color.White,
                    fontWeight = FontWeight.ExtraBold,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                )
            }
        }
    }
}

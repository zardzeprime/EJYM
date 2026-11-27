package com.example.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.UserProfile
import com.example.data.model.WorkoutPlan
import com.example.ui.theme.CrimsonRed
import com.example.ui.theme.EmeraldSuccess
import com.example.ui.theme.ImperialGold
import com.example.ui.theme.ObsidianBlack
import com.example.ui.theme.RoyalPurple

@Composable
fun WorkoutsHubScreen(
    userProfile: UserProfile?,
    workouts: List<WorkoutPlan>,
    onSwitchRole: (String) -> Unit,
    onCreateWorkout: (
        title: String,
        category: String,
        targetStudentName: String,
        authorRole: String,
        exercisesSummary: String,
        estimatedMinutes: Int,
        caloriesBurned: Int,
        shareToFeed: Boolean
    ) -> Unit,
    onCompleteWorkoutToday: (WorkoutPlan) -> Unit,
    onDeleteWorkout: (String) -> Unit
) {
    val activeRole = userProfile?.role ?: "ALUNO"
    var selectedSection by remember(activeRole) { mutableStateOf(activeRole) }
    var showCreateWorkoutModal by remember { mutableStateOf(false) }

    val displayedWorkouts = remember(workouts, selectedSection) {
        if (selectedSection == "PROFISSIONAL") {
            workouts.filter { it.authorRole == "PROFISSIONAL" || it.targetStudentName.isNotBlank() }
                .ifEmpty { workouts }
        } else {
            workouts
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("workouts_hub_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Dual Section Header: Alunos vs Profissionais
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(
                        width = 1.5.dp,
                        brush = Brush.horizontalGradient(listOf(CrimsonRed, ImperialGold, RoyalPurple)),
                        shape = RoundedCornerShape(22.dp)
                    )
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text(
                        text = "Espaço de Treinos • Alunos & Profissionais",
                        style = MaterialTheme.typography.titleLarge,
                        color = ImperialGold
                    )
                    Text(
                        text = "Alterne entre a visão de Aluno (acompanhamento próprio e check-in no calendário) e a visão de Profissional/Professor (prescrição de fichas e orientações).",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = {
                                selectedSection = "ALUNO"
                                if (activeRole != "ALUNO") onSwitchRole("ALUNO")
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (selectedSection == "ALUNO") CrimsonRed else MaterialTheme.colorScheme.surfaceVariant,
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("section_student_button")
                        ) {
                            Icon(Icons.Default.Person, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Área do Aluno", fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = {
                                selectedSection = "PROFISSIONAL"
                                if (activeRole != "PROFISSIONAL") onSwitchRole("PROFISSIONAL")
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = if (selectedSection == "PROFISSIONAL") RoyalPurple else MaterialTheme.colorScheme.surfaceVariant,
                                contentColor = Color.White
                            ),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp)
                                .testTag("section_professional_button")
                        ) {
                            Icon(Icons.Default.School, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Profissionais", fontWeight = FontWeight.Bold)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Button(
                        onClick = { showCreateWorkoutModal = true },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = ImperialGold,
                            contentColor = ObsidianBlack
                        ),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("add_workout_button")
                    ) {
                        Icon(Icons.Default.Add, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = if (selectedSection == "PROFISSIONAL") {
                                "Prescrever Nova Ficha para Aluno / Rede"
                            } else {
                                "Montar Meu Novo Treino Pessoal"
                            },
                            fontWeight = FontWeight.ExtraBold
                        )
                    }
                }
            }
        }

        // 2. Workouts List
        items(displayedWorkouts, key = { it.id.ifBlank { it.title } }) { workout ->
            WorkoutPlanCard(
                workout = workout,
                onCompleteToday = { onCompleteWorkoutToday(workout) },
                onDelete = { if (workout.id.isNotBlank()) onDeleteWorkout(workout.id) }
            )
        }
    }

    if (showCreateWorkoutModal) {
        CreateWorkoutDialog(
            isProfessionalMode = selectedSection == "PROFISSIONAL",
            onDismiss = { showCreateWorkoutModal = false },
            onConfirm = { title, cat, student, exercises, mins, cals, share ->
                onCreateWorkout(
                    title,
                    cat,
                    student,
                    selectedSection,
                    exercises,
                    mins,
                    cals,
                    share
                )
                showCreateWorkoutModal = false
            }
        )
    }
}

@Composable
private fun WorkoutPlanCard(
    workout: WorkoutPlan,
    onCompleteToday: () -> Unit,
    onDelete: () -> Unit
) {
    val accentColor = if (workout.authorRole == "PROFISSIONAL") RoyalPurple else CrimsonRed

    Card(
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.dp, accentColor.copy(alpha = 0.4f), RoundedCornerShape(20.dp))
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f)
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(accentColor.copy(alpha = 0.22f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (workout.authorRole == "PROFISSIONAL") Icons.Default.School else Icons.Default.FitnessCenter,
                            contentDescription = null,
                            tint = ImperialGold
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = workout.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        val subtitle = buildString {
                            append(workout.category)
                            if (workout.targetStudentName.isNotBlank()) {
                                append(" • Para: ${workout.targetStudentName}")
                            }
                        }
                        Text(
                            text = subtitle,
                            style = MaterialTheme.typography.bodySmall,
                            color = ImperialGold
                        )
                    }
                }

                IconButton(onClick = onDelete) {
                    Icon(
                        imageVector = Icons.Default.DeleteOutline,
                        contentDescription = "Remover treino",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Surface(
                color = MaterialTheme.colorScheme.surface,
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = workout.exercisesSummary,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.padding(14.dp)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Schedule,
                            contentDescription = null,
                            tint = ImperialGold,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "${workout.estimatedMinutes} min",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.LocalFireDepartment,
                            contentDescription = null,
                            tint = CrimsonRed,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text(
                            text = "~${workout.caloriesBurned} kcal",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                Button(
                    onClick = onCompleteToday,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = EmeraldSuccess,
                        contentColor = ObsidianBlack
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.testTag("complete_workout_${workout.id}")
                ) {
                    Icon(
                        imageVector = Icons.Default.CheckCircle,
                        contentDescription = null,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "Treino Pago Hoje!",
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
        }
    }
}

@Composable
private fun CreateWorkoutDialog(
    isProfessionalMode: Boolean,
    onDismiss: () -> Unit,
    onConfirm: (
        title: String,
        category: String,
        targetStudentName: String,
        exercisesSummary: String,
        estimatedMinutes: Int,
        caloriesBurned: Int,
        shareToFeed: Boolean
    ) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var category by remember { mutableStateOf(if (isProfessionalMode) "Prescrição Profissional" else "Hipertrofia") }
    var targetStudent by remember { mutableStateOf("") }
    var exercises by remember { mutableStateOf("") }
    var minutesText by remember { mutableStateOf("60") }
    var caloriesText by remember { mutableStateOf("450") }
    var shareToFeed by remember { mutableStateOf(isProfessionalMode) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (isProfessionalMode) "Prescrever Ficha (Profissional)" else "Novo Treino Pessoal (Aluno)",
                style = MaterialTheme.typography.titleLarge,
                color = ImperialGold
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Nome do Treino (ex: Treino A - Peito)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = category,
                    onValueChange = { category = it },
                    label = { Text("Objetivo (ex: Hipertrofia, Força, Cutting)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (isProfessionalMode) {
                    OutlinedTextField(
                        value = targetStudent,
                        onValueChange = { targetStudent = it },
                        label = { Text("Nome do Aluno ou Turma") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                OutlinedTextField(
                    value = exercises,
                    onValueChange = { exercises = it },
                    label = { Text("Exercícios, séries e repetições") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = minutesText,
                        onValueChange = { minutesText = it.filter { c -> c.isDigit() } },
                        label = { Text("Minutos") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = caloriesText,
                        onValueChange = { caloriesText = it.filter { c -> c.isDigit() } },
                        label = { Text("Kcal est.") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                FilterChip(
                    selected = shareToFeed,
                    onClick = { shareToFeed = !shareToFeed },
                    label = { Text("Publicar também na aba de Rede Social") },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = ImperialGold.copy(alpha = 0.22f),
                        selectedLabelColor = ImperialGold
                    )
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(
                        title.ifBlank { "Treino GymZ" },
                        category.ifBlank { "Hipertrofia" },
                        targetStudent,
                        exercises.ifBlank { "1. Agachamento 4x10\n2. Supino 4x10\n3. Remada 4x12" },
                        minutesText.toIntOrNull() ?: 60,
                        caloriesText.toIntOrNull() ?: 450,
                        shareToFeed
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = ImperialGold, contentColor = ObsidianBlack)
            ) {
                Text("Salvar Treino")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar")
            }
        }
    )
}

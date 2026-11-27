package com.example.ui.screens

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.School
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.UserProfile
import com.example.notification.PeakHourNotificationReceiver
import com.example.notification.PeakHourNotificationScheduler
import com.example.ui.theme.CrimsonRed
import com.example.ui.theme.ImperialGold
import com.example.ui.theme.ObsidianBlack
import com.example.ui.theme.RoyalPurple
import java.util.Locale

@Composable
fun ProfileAndSettingsScreen(
    userProfile: UserProfile?,
    onSaveProfile: (
        displayName: String,
        role: String,
        specialty: String,
        bio: String,
        heightCm: Double,
        currentWeightKg: Double,
        targetWeightKg: Double,
        weeklyGoalDays: Int,
        themePalette: String,
        peakNotificationsEnabled: Boolean
    ) -> Unit,
    onSwitchTheme: (String) -> Unit,
    onSignOut: () -> Unit
) {
    val context = LocalContext.current

    var displayName by remember(userProfile) { mutableStateOf(userProfile?.displayName ?: "Atleta GymZ") }
    var role by remember(userProfile) { mutableStateOf(userProfile?.role ?: "ALUNO") }
    var specialty by remember(userProfile) { mutableStateOf(userProfile?.specialty ?: "Hipertrofia & Estética") }
    var bio by remember(userProfile) { mutableStateOf(userProfile?.bio ?: "Focado na evolução diária no GymZ.") }
    var heightText by remember(userProfile) {
        mutableStateOf(String.format(Locale.US, "%.0f", userProfile?.heightCm ?: 176.0))
    }
    var weightText by remember(userProfile) {
        mutableStateOf(String.format(Locale.US, "%.1f", userProfile?.currentWeightKg ?: 78.5))
    }
    var targetWeightText by remember(userProfile) {
        mutableStateOf(String.format(Locale.US, "%.1f", userProfile?.targetWeightKg ?: 75.0))
    }
    var weeklyGoalDays by remember(userProfile) {
        mutableStateOf((userProfile?.weeklyGoalDays ?: 5L).toInt())
    }
    var themePalette by remember(userProfile) { mutableStateOf(userProfile?.themePalette ?: "FUSION") }
    var peakNotificationsEnabled by remember(userProfile) {
        mutableStateOf(userProfile?.peakNotificationsEnabled ?: true)
    }
    var notificationStatusText by remember { mutableStateOf<String?>(null) }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            PeakHourNotificationScheduler.scheduleAllPeakHours(context)
            PeakHourNotificationReceiver.showPeakWorkoutNotification(context, 17)
            notificationStatusText = "Notificação de horário de pico enviada! Confira a barra de status."
        } else {
            notificationStatusText = "Permissão de notificação negada nas configurações do Android."
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("profile_settings_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Theme Selector Card (Black/Red/Gold vs Black/Purple/Gold vs Fusion)
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier
                    .fillMaxWidth()
                    .border(
                        1.5.dp,
                        Brush.horizontalGradient(listOf(ImperialGold, CrimsonRed, RoyalPurple)),
                        RoundedCornerShape(22.dp)
                    )
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Palette,
                            contentDescription = null,
                            tint = ImperialGold,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Identidade Visual do GymZ",
                            style = MaterialTheme.typography.titleLarge,
                            color = ImperialGold
                        )
                    }
                    Text(
                        text = "Alterne em tempo real entre Preto + Vermelho + Dourado, Preto + Roxo + Dourado ou a Fusão Imperial:",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    ThemeOptionRow(
                        title = "Fusão Imperial (Recomendado)",
                        subtitle = "Preto Obsidiana + Vermelho Rubi + Roxo Real + Dourado",
                        colors = listOf(ObsidianBlack, CrimsonRed, RoyalPurple, ImperialGold),
                        selected = themePalette == "FUSION",
                        onClick = {
                            themePalette = "FUSION"
                            onSwitchTheme("FUSION")
                        }
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    ThemeOptionRow(
                        title = "Dinastia Rubi",
                        subtitle = "Preto Obsidiana + Vermelho Sangue + Dourado Metálico",
                        colors = listOf(ObsidianBlack, CrimsonRed, ImperialGold),
                        selected = themePalette == "CRIMSON_GOLD",
                        onClick = {
                            themePalette = "CRIMSON_GOLD"
                            onSwitchTheme("CRIMSON_GOLD")
                        }
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    ThemeOptionRow(
                        title = "Realeza Ametista",
                        subtitle = "Preto Obsidiana + Roxo Profundo + Dourado Metálico",
                        colors = listOf(ObsidianBlack, RoyalPurple, ImperialGold),
                        selected = themePalette == "PURPLE_GOLD",
                        onClick = {
                            themePalette = "PURPLE_GOLD"
                            onSwitchTheme("PURPLE_GOLD")
                        }
                    )
                }
            }
        }

        // 2. Peak Hours Notification Automation Card (06h, 12h, 15h, 17h, 19h)
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(
                                imageVector = Icons.Default.NotificationsActive,
                                contentDescription = null,
                                tint = ImperialGold,
                                modifier = Modifier.size(26.dp)
                            )
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Alertas nos Horários de Pico",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = ImperialGold
                                )
                                Text(
                                    text = "6h, 12h, 15h, 17h e 19h • \"Já foi treinar hoje?\"",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                        }

                        Switch(
                            checked = peakNotificationsEnabled,
                            onCheckedChange = { enabled ->
                                peakNotificationsEnabled = enabled
                                if (enabled) {
                                    PeakHourNotificationScheduler.scheduleAllPeakHours(context)
                                } else {
                                    PeakHourNotificationScheduler.cancelAllPeakHours(context)
                                }
                            }
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    PeakHourNotificationScheduler.PEAK_HOURS.forEach { slot ->
                        Surface(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Surface(
                                    color = CrimsonRed.copy(alpha = 0.25f),
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text(
                                        text = slot.label,
                                        style = MaterialTheme.typography.labelLarge,
                                        color = ImperialGold,
                                        fontWeight = FontWeight.ExtraBold,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(10.dp))
                                Column {
                                    Text(
                                        text = slot.title,
                                        style = MaterialTheme.typography.titleSmall,
                                        color = MaterialTheme.colorScheme.onSurface
                                    )
                                    Text(
                                        text = slot.samplePrompt,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                        }
                    }

                    if (!notificationStatusText.isNullOrBlank()) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = notificationStatusText!!,
                            style = MaterialTheme.typography.labelMedium,
                            color = ImperialGold
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))

                    Button(
                        onClick = {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                val sent = PeakHourNotificationReceiver.showPeakWorkoutNotification(context, 17)
                                if (!sent) {
                                    notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                                } else {
                                    notificationStatusText = "Notificação enviada! Veja no topo da tela."
                                }
                            } else {
                                PeakHourNotificationReceiver.showPeakWorkoutNotification(context, 17)
                                notificationStatusText = "Notificação enviada! Veja no topo da tela."
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = CrimsonRed,
                            contentColor = Color.White
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("test_peak_notification_button")
                    ) {
                        Icon(Icons.Default.NotificationsActive, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Disparar Notificação de Pico Agora", fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // 3. Profile & Measurements Form
        item {
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "Meu Perfil & Medidas Corporais",
                        style = MaterialTheme.typography.titleLarge,
                        color = ImperialGold
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        FilterChip(
                            selected = role == "ALUNO",
                            onClick = { role = "ALUNO" },
                            leadingIcon = { Icon(Icons.Default.Person, contentDescription = null) },
                            label = { Text("Sou Aluno") },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = CrimsonRed,
                                selectedLabelColor = Color.White
                            )
                        )
                        FilterChip(
                            selected = role == "PROFISSIONAL",
                            onClick = { role = "PROFISSIONAL" },
                            leadingIcon = { Icon(Icons.Default.School, contentDescription = null) },
                            label = { Text("Sou Profissional / Professor") },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = RoyalPurple,
                                selectedLabelColor = Color.White
                            )
                        )
                    }

                    OutlinedTextField(
                        value = displayName,
                        onValueChange = { displayName = it },
                        label = { Text("Nome de Exibição") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = specialty,
                        onValueChange = { specialty = it },
                        label = {
                            Text(if (role == "PROFISSIONAL") "Especialidade / CREF" else "Foco do Treino (ex: Hipertrofia)")
                        },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    OutlinedTextField(
                        value = bio,
                        onValueChange = { bio = it },
                        label = { Text("Bio do Perfil") },
                        minLines = 2,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = weightText,
                            onValueChange = { weightText = it },
                            label = { Text("Peso (kg)") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = heightText,
                            onValueChange = { heightText = it },
                            label = { Text("Altura (cm)") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = targetWeightText,
                            onValueChange = { targetWeightText = it },
                            label = { Text("Meta (kg)") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Text(
                        text = "Meta Semanal de Treinos: $weeklyGoalDays dias/semana",
                        style = MaterialTheme.typography.labelLarge,
                        color = ImperialGold
                    )

                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        (3..7).forEach { days ->
                            FilterChip(
                                selected = weeklyGoalDays == days,
                                onClick = { weeklyGoalDays = days },
                                label = { Text("${days}x") }
                            )
                        }
                    }

                    Button(
                        onClick = {
                            onSaveProfile(
                                displayName,
                                role,
                                specialty,
                                bio,
                                heightText.replace(",", ".").toDoubleOrNull() ?: 176.0,
                                weightText.replace(",", ".").toDoubleOrNull() ?: 78.5,
                                targetWeightText.replace(",", ".").toDoubleOrNull() ?: 75.0,
                                weeklyGoalDays,
                                themePalette,
                                peakNotificationsEnabled
                            )
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = ImperialGold,
                            contentColor = ObsidianBlack
                        ),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                            .testTag("save_profile_button")
                    ) {
                        Icon(Icons.Default.Save, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Salvar Perfil & Medidas", fontWeight = FontWeight.ExtraBold)
                    }

                    OutlinedButton(
                        onClick = onSignOut,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                            .testTag("sign_out_button")
                    ) {
                        Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null, tint = CrimsonRed)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Sair da Conta Google", color = CrimsonRed)
                    }
                }
            }
        }
    }
}

@Composable
private fun ThemeOptionRow(
    title: String,
    subtitle: String,
    colors: List<Color>,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        color = MaterialTheme.colorScheme.surfaceVariant,
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier
            .fillMaxWidth()
            .border(
                width = if (selected) 2.dp else 1.dp,
                color = if (selected) ImperialGold else Color.Transparent,
                shape = RoundedCornerShape(14.dp)
            )
            .clickable { onClick() }
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    color = if (selected) ImperialGold else MaterialTheme.colorScheme.onSurface,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                colors.forEach { c ->
                    Box(
                        modifier = Modifier
                            .size(20.dp)
                            .clip(CircleShape)
                            .background(c)
                            .border(1.dp, Color.White.copy(alpha = 0.4f), CircleShape)
                    )
                }
            }
        }
    }
}

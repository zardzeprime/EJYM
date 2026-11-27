package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.MonitorWeight
import androidx.compose.material.icons.filled.Public
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.data.model.GymZBadge
import com.example.data.model.ProgressEntry
import com.example.data.model.UserProfile
import com.example.ui.theme.CrimsonRed
import com.example.ui.theme.EmeraldSuccess
import com.example.ui.theme.ImperialGold
import com.example.ui.theme.ObsidianBlack
import com.example.ui.theme.RoyalPurple
import com.example.viewmodel.GymZViewModel
import java.util.Calendar
import java.util.Locale

@Composable
fun ProgressAndCalendarScreen(
    userProfile: UserProfile?,
    entries: List<ProgressEntry>,
    badges: List<GymZBadge>,
    onAddProgressEntry: (
        entryType: String,
        dateIso: String,
        weightKg: Double,
        heightCm: Double,
        photoUri: String,
        caption: String,
        isPrivate: Boolean,
        workoutFocus: String,
        durationMinutes: Int
    ) -> Unit,
    onDeleteEntry: (String) -> Unit
) {
    var showAddProgressModal by remember { mutableStateOf(false) }

    val heightCm = userProfile?.heightCm ?: 175.0
    val currentWeightKg = entries.firstOrNull { it.weightKg > 0.0 }?.weightKg
        ?: userProfile?.currentWeightKg
        ?: 78.0
    val targetWeightKg = userProfile?.targetWeightKg ?: 75.0
    val heightM = (heightCm / 100.0).coerceAtLeast(1.0)
    val bmi = currentWeightKg / (heightM * heightM)

    val (bmiCategory, bmiColor) = when {
        bmi < 18.5 -> "Abaixo do Peso • Foco em Ganho de Massa (Bulking)" to RoyalPurple
        bmi < 25.0 -> "Faixa Atlética / Saudável • Recomposição & Força" to EmeraldSuccess
        bmi < 30.0 -> "Sobrepeso / Fase de Densidade • Ajuste de Cutting" to ImperialGold
        else -> "Foco em Redução de Gordura & Condicionamento" to CrimsonRed
    }

    val trainedDatesSet = remember(entries) { entries.map { it.dateIso }.toSet() }
    val weekDates = remember { GymZViewModel.currentWeekIsoDates() }
    val now = remember { Calendar.getInstance() }
    val yearPrefix = String.format(Locale.US, "%04d", now.get(Calendar.YEAR))
    val monthPrefix = String.format(Locale.US, "%04d-%02d", now.get(Calendar.YEAR), now.get(Calendar.MONTH) + 1)

    val trainedInWeek = weekDates.count { it in trainedDatesSet }
    val trainedInMonth = trainedDatesSet.count { it.startsWith(monthPrefix) }
    val trainedInYear = trainedDatesSet.count { it.startsWith(yearPrefix) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("progress_calendar_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Body Evaluation & Weight Chart Card
        item {
            BodyEvaluationChartCard(
                currentWeightKg = currentWeightKg,
                targetWeightKg = targetWeightKg,
                heightCm = heightCm,
                bmi = bmi,
                bmiCategory = bmiCategory,
                bmiColor = bmiColor,
                entries = entries,
                onAddRecordClick = { showAddProgressModal = true }
            )
        }

        // 2. Weekly, Monthly & Yearly Calendar Card
        item {
            WorkoutCalendarCard(
                weekDates = weekDates,
                trainedDatesSet = trainedDatesSet,
                trainedInWeek = trainedInWeek,
                trainedInMonth = trainedInMonth,
                trainedInYear = trainedInYear,
                monthPrefix = monthPrefix,
                onQuickToggleDate = { dateIso ->
                    if (dateIso !in trainedDatesSet) {
                        onAddProgressEntry(
                            "WORKOUT_CHECKIN",
                            dateIso,
                            currentWeightKg,
                            heightCm,
                            "",
                            "Treino marcado no calendário GymZ",
                            true,
                            "Sessão do Dia",
                            55
                        )
                    }
                }
            )
        }

        // 3. Weekly & Monthly Badges (Insígnias)
        item {
            BadgesShowcaseCard(badges = badges)
        }

        // 4. Recent Progress Photos & Logs Header
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Fotos Recentes & Histórico Datado",
                    style = MaterialTheme.typography.titleLarge,
                    color = ImperialGold
                )
                TextButton(onClick = { showAddProgressModal = true }) {
                    Text("+ Upar Foto / Peso", color = ImperialGold, fontWeight = FontWeight.Bold)
                }
            }
        }

        items(entries, key = { it.id.ifBlank { it.dateIso + it.caption } }) { entry ->
            ProgressEntryCard(
                entry = entry,
                onDelete = { if (entry.id.isNotBlank()) onDeleteEntry(entry.id) }
            )
        }
    }

    if (showAddProgressModal) {
        AddProgressEntryDialog(
            defaultWeightKg = currentWeightKg,
            defaultHeightCm = heightCm,
            onDismiss = { showAddProgressModal = false },
            onConfirm = { type, dateIso, w, h, photoUri, caption, isPrivate, focus ->
                onAddProgressEntry(type, dateIso, w, h, photoUri, caption, isPrivate, focus, 55)
                showAddProgressModal = false
            }
        )
    }
}

@Composable
private fun BodyEvaluationChartCard(
    currentWeightKg: Double,
    targetWeightKg: Double,
    heightCm: Double,
    bmi: Double,
    bmiCategory: String,
    bmiColor: Color,
    entries: List<ProgressEntry>,
    onAddRecordClick: () -> Unit
) {
    val weightPoints = remember(entries, currentWeightKg) {
        val valid = entries.filter { it.weightKg > 20.0 }
            .sortedBy { it.dateIso }
            .takeLast(8)
        if (valid.size >= 2) {
            valid.map { it.dateIso.takeLast(5) to it.weightKg.toFloat() }
        } else {
            listOf(
                "Início" to (currentWeightKg + 1.5).toFloat(),
                "Atual" to currentWeightKg.toFloat()
            )
        }
    }

    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier
            .fillMaxWidth()
            .border(
                width = 1.5.dp,
                brush = Brush.horizontalGradient(listOf(ImperialGold, RoyalPurple, CrimsonRed)),
                shape = RoundedCornerShape(22.dp)
            )
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Meu Progresso & Avaliação Corporal",
                        style = MaterialTheme.typography.titleLarge,
                        color = ImperialGold
                    )
                    Text(
                        text = "Análise gráfica de peso, altura e evolução",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
                Icon(
                    imageVector = Icons.Default.MonitorWeight,
                    contentDescription = null,
                    tint = ImperialGold,
                    modifier = Modifier.size(28.dp)
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                MetricBox(
                    label = "PESO ATUAL",
                    value = String.format(Locale.US, "%.1f kg", currentWeightKg),
                    accent = ImperialGold,
                    modifier = Modifier.weight(1f)
                )
                MetricBox(
                    label = "ALTURA",
                    value = String.format(Locale.US, "%.0f cm", heightCm),
                    accent = RoyalPurple,
                    modifier = Modifier.weight(1f)
                )
                MetricBox(
                    label = "IMC ATUAL",
                    value = String.format(Locale.US, "%.1f", bmi),
                    accent = CrimsonRed,
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(modifier = Modifier.height(10.dp))

            Surface(
                color = bmiColor.copy(alpha = 0.16f),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "Avaliação Automática: $bmiCategory (Meta: ${String.format(Locale.US, "%.1f kg", targetWeightKg)})",
                    style = MaterialTheme.typography.labelLarge,
                    color = bmiColor,
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Weight Evolution Line Chart
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(MaterialTheme.colorScheme.surfaceVariant)
                    .padding(16.dp)
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val values = weightPoints.map { it.second }
                    val minVal = (values.minOrNull() ?: 60f) - 2f
                    val maxVal = (values.maxOrNull() ?: 90f) + 2f
                    val range = (maxVal - minVal).coerceAtLeast(1f)

                    val stepX = if (values.size > 1) size.width / (values.size - 1) else size.width
                    val coordinates = values.mapIndexed { idx, v ->
                        val x = idx * stepX
                        val normalizedY = (v - minVal) / range
                        val y = size.height - (normalizedY * size.height)
                        Offset(x, y)
                    }

                    // Fill area path
                    if (coordinates.size >= 2) {
                        val areaPath = Path().apply {
                            moveTo(coordinates.first().x, size.height)
                            coordinates.forEach { lineTo(it.x, it.y) }
                            lineTo(coordinates.last().x, size.height)
                            close()
                        }
                        drawPath(
                            path = areaPath,
                            brush = Brush.verticalGradient(
                                listOf(ImperialGold.copy(alpha = 0.38f), CrimsonRed.copy(alpha = 0.05f))
                            )
                        )

                        val strokePath = Path().apply {
                            moveTo(coordinates.first().x, coordinates.first().y)
                            coordinates.drop(1).forEach { lineTo(it.x, it.y) }
                        }
                        drawPath(
                            path = strokePath,
                            brush = Brush.horizontalGradient(listOf(CrimsonRed, ImperialGold)),
                            style = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round)
                        )
                    }

                    coordinates.forEach { pt ->
                        drawCircle(
                            color = ObsidianBlack,
                            radius = 7.dp.toPx(),
                            center = pt
                        )
                        drawCircle(
                            color = ImperialGold,
                            radius = 5.dp.toPx(),
                            center = pt
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(6.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                weightPoints.forEach { (dateLbl, wVal) ->
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = String.format(Locale.US, "%.1f", wVal),
                            style = MaterialTheme.typography.labelMedium,
                            color = ImperialGold,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = dateLbl,
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Button(
                onClick = onAddRecordClick,
                colors = ButtonDefaults.buttonColors(
                    containerColor = ImperialGold,
                    contentColor = ObsidianBlack
                ),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag("add_progress_entry_button")
            ) {
                Icon(Icons.Default.AddPhotoAlternate, contentDescription = null)
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Upar Foto Recente / Registrar Peso & Data",
                    fontWeight = FontWeight.ExtraBold
                )
            }
        }
    }
}

@Composable
private fun MetricBox(
    label: String,
    value: String,
    accent: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        color = MaterialTheme.colorScheme.surfaceVariant,
        shape = RoundedCornerShape(14.dp),
        modifier = modifier.border(1.dp, accent.copy(alpha = 0.4f), RoundedCornerShape(14.dp))
    ) {
        Column(
            modifier = Modifier.padding(vertical = 10.dp, horizontal = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium,
                color = accent,
                fontWeight = FontWeight.ExtraBold
            )
        }
    }
}

@Composable
private fun WorkoutCalendarCard(
    weekDates: List<String>,
    trainedDatesSet: Set<String>,
    trainedInWeek: Int,
    trainedInMonth: Int,
    trainedInYear: Int,
    monthPrefix: String,
    onQuickToggleDate: (String) -> Unit
) {
    val dayNames = listOf("Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom")

    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.CalendarMonth,
                        contentDescription = null,
                        tint = ImperialGold,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Calendário de Treinos (Semana, Mês & Ano)",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Summary Counters: Week, Month, Year
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                MetricBox(
                    label = "NA SEMANA",
                    value = "$trainedInWeek dias",
                    accent = CrimsonRed,
                    modifier = Modifier.weight(1f)
                )
                MetricBox(
                    label = "NO MÊS",
                    value = "$trainedInMonth treinos",
                    accent = ImperialGold,
                    modifier = Modifier.weight(1f)
                )
                MetricBox(
                    label = "NO ANO",
                    value = "$trainedInYear treinos",
                    accent = RoyalPurple,
                    modifier = Modifier.weight(1f)
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Text(
                text = "Dias Treinados nesta Semana (toque para marcar presença):",
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                weekDates.forEachIndexed { index, isoDate ->
                    val isTrained = isoDate in trainedDatesSet
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clip(RoundedCornerShape(12.dp))
                            .clickable { onQuickToggleDate(isoDate) }
                            .padding(4.dp)
                    ) {
                        Text(
                            text = dayNames.getOrElse(index) { "" },
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(
                                    if (isTrained) ImperialGold else MaterialTheme.colorScheme.surfaceVariant
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = isoDate.takeLast(2),
                                style = MaterialTheme.typography.labelLarge,
                                color = if (isTrained) ObsidianBlack else MaterialTheme.colorScheme.onSurface,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Text(
                text = "Visão Mensal ($monthPrefix) • Toque em um dia para registrar treino:",
                style = MaterialTheme.typography.labelLarge,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(8.dp))

            // 30-day compact monthly grid (5 rows of 6 days)
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                for (row in 0 until 5) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        for (col in 1..6) {
                            val dayNum = row * 6 + col
                            val dayIso = String.format(Locale.US, "%s-%02d", monthPrefix, dayNum)
                            val trained = dayIso in trainedDatesSet
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(34.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(
                                        if (trained) CrimsonRed else MaterialTheme.colorScheme.surfaceVariant
                                    )
                                    .clickable { onQuickToggleDate(dayIso) },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "$dayNum",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = if (trained) Color.White else MaterialTheme.colorScheme.onSurfaceVariant,
                                    fontWeight = if (trained) FontWeight.ExtraBold else FontWeight.Normal
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun BadgesShowcaseCard(badges: List<GymZBadge>) {
    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Default.EmojiEvents,
                    contentDescription = null,
                    tint = ImperialGold,
                    modifier = Modifier.size(26.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(
                        text = "Insígnias de Incentivo (Semanais & Mensais)",
                        style = MaterialTheme.typography.titleMedium,
                        color = ImperialGold
                    )
                    Text(
                        text = "Conquiste medalhas mantendo a frequência na semana, mês e ano!",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                badges.forEach { badge ->
                    val badgeColor = if (badge.isUnlocked) ImperialGold else RoyalPurple
                    Surface(
                        color = MaterialTheme.colorScheme.surfaceVariant,
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .border(
                                width = 1.dp,
                                color = if (badge.isUnlocked) ImperialGold else Color.Transparent,
                                shape = RoundedCornerShape(16.dp)
                            )
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        modifier = Modifier
                                            .size(38.dp)
                                            .clip(CircleShape)
                                            .background(badgeColor.copy(alpha = 0.2f)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = if (badge.isUnlocked) Icons.Default.CheckCircle else Icons.Default.EmojiEvents,
                                            contentDescription = null,
                                            tint = badgeColor
                                        )
                                    }
                                    Spacer(modifier = Modifier.width(10.dp))
                                    Column {
                                        Text(
                                            text = badge.title,
                                            style = MaterialTheme.typography.titleSmall,
                                            color = if (badge.isUnlocked) ImperialGold else MaterialTheme.colorScheme.onSurface,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = badge.subtitle,
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }

                                Surface(
                                    color = badgeColor.copy(alpha = 0.2f),
                                    shape = RoundedCornerShape(8.dp)
                                ) {
                                    Text(
                                        text = if (badge.isUnlocked) "CONQUISTADA" else badge.periodLabel,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = badgeColor,
                                        fontWeight = FontWeight.ExtraBold,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(8.dp))

                            LinearProgressIndicator(
                                progress = { badge.progressFraction },
                                color = badgeColor,
                                trackColor = MaterialTheme.colorScheme.surface,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp)
                                    .clip(RoundedCornerShape(4.dp))
                            )

                            Spacer(modifier = Modifier.height(4.dp))

                            Text(
                                text = badge.progressText,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                textAlign = TextAlign.End,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ProgressEntryCard(
    entry: ProgressEntry,
    onDelete: () -> Unit
) {
    Card(
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Surface(
                        color = ImperialGold.copy(alpha = 0.2f),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(
                            text = "📅 ${entry.dateIso}",
                            style = MaterialTheme.typography.labelLarge,
                            color = ImperialGold,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(8.dp))
                    Surface(
                        color = if (entry.isPrivate) RoyalPurple.copy(alpha = 0.2f) else EmeraldSuccess.copy(alpha = 0.2f),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = if (entry.isPrivate) Icons.Default.Lock else Icons.Default.Public,
                                contentDescription = null,
                                tint = if (entry.isPrivate) RoyalPurple else EmeraldSuccess,
                                modifier = Modifier.size(14.dp)
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Text(
                                text = if (entry.isPrivate) "Só para mim" else "Na Rede Social",
                                style = MaterialTheme.typography.labelMedium,
                                color = if (entry.isPrivate) RoyalPurple else EmeraldSuccess
                            )
                        }
                    }
                }

                IconButton(onClick = onDelete) {
                    Icon(
                        imageVector = Icons.Default.DeleteOutline,
                        contentDescription = "Excluir registro",
                        tint = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            if (entry.photoUri.isNotBlank()) {
                Spacer(modifier = Modifier.height(10.dp))
                AsyncImage(
                    model = Uri.parse(entry.photoUri),
                    contentDescription = "Foto de progresso em ${entry.dateIso}",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(210.dp)
                        .clip(RoundedCornerShape(14.dp))
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                if (entry.weightKg > 0.0) {
                    Text(
                        text = String.format(Locale.US, "⚖️ Peso: %.1f kg", entry.weightKg),
                        style = MaterialTheme.typography.titleSmall,
                        color = ImperialGold
                    )
                }
                if (entry.workoutFocus.isNotBlank()) {
                    Text(
                        text = "🏋️ ${entry.workoutFocus}",
                        style = MaterialTheme.typography.titleSmall,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }

            if (entry.caption.isNotBlank()) {
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = entry.caption,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun AddProgressEntryDialog(
    defaultWeightKg: Double,
    defaultHeightCm: Double,
    onDismiss: () -> Unit,
    onConfirm: (
        entryType: String,
        dateIso: String,
        weightKg: Double,
        heightCm: Double,
        photoUri: String,
        caption: String,
        isPrivate: Boolean,
        workoutFocus: String
    ) -> Unit
) {
    var dateIso by remember { mutableStateOf(GymZViewModel.currentIsoDate()) }
    var weightText by remember { mutableStateOf(String.format(Locale.US, "%.1f", defaultWeightKg)) }
    var heightText by remember { mutableStateOf(String.format(Locale.US, "%.0f", defaultHeightCm)) }
    var workoutFocus by remember { mutableStateOf("Treino do Dia") }
    var caption by remember { mutableStateOf("") }
    var photoUri by remember { mutableStateOf("") }
    var isPrivate by remember { mutableStateOf(true) }

    val photoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        if (uri != null) {
            photoUri = uri.toString()
        }
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "Registrar Evolução / Foto Recente",
                style = MaterialTheme.typography.titleLarge,
                color = ImperialGold
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = dateIso,
                    onValueChange = { dateIso = it.take(10) },
                    label = { Text("Data (AAAA-MM-DD)") },
                    singleLine = true,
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
                }
                OutlinedTextField(
                    value = workoutFocus,
                    onValueChange = { workoutFocus = it },
                    label = { Text("Treino realizado (ex: Peito e Tríceps)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = caption,
                    onValueChange = { caption = it },
                    label = { Text("Anotações sobre como você está recentemente") },
                    minLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedButton(
                    onClick = {
                        photoPicker.launch(
                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                        )
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.AddPhotoAlternate, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(if (photoUri.isBlank()) "Escolher Foto de Progresso" else "Foto Carregada (Trocar)")
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = isPrivate,
                        onClick = { isPrivate = true },
                        label = { Text("🔒 Só para mim") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = RoyalPurple.copy(alpha = 0.25f),
                            selectedLabelColor = Color.White
                        )
                    )
                    FilterChip(
                        selected = !isPrivate,
                        onClick = { isPrivate = false },
                        label = { Text("🌐 Postar na Rede") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = EmeraldSuccess.copy(alpha = 0.25f),
                            selectedLabelColor = Color.White
                        )
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val w = weightText.replace(",", ".").toDoubleOrNull() ?: defaultWeightKg
                    val h = heightText.replace(",", ".").toDoubleOrNull() ?: defaultHeightCm
                    val entryType = if (photoUri.isNotBlank()) "PHOTO_PROGRESS" else "WEIGHT_LOG"
                    onConfirm(
                        entryType,
                        if (dateIso.length == 10) dateIso else GymZViewModel.currentIsoDate(),
                        w,
                        h,
                        photoUri,
                        caption,
                        isPrivate,
                        workoutFocus
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = ImperialGold, contentColor = ObsidianBlack)
            ) {
                Text("Salvar Progresso")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar")
            }
        }
    )
}

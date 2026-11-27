package com.example.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FitnessCenter
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.PostAdd
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.example.data.model.SocialPost
import com.example.data.model.UserProfile
import com.example.ui.theme.CrimsonRed
import com.example.ui.theme.ImperialGold
import com.example.ui.theme.ObsidianBlack
import com.example.ui.theme.RoyalPurple
import com.example.viewmodel.TipAutomationState
import java.util.Locale

@Composable
fun SocialFeedScreen(
    currentUserId: String,
    userProfile: UserProfile?,
    posts: List<SocialPost>,
    tipState: TipAutomationState,
    onGenerateOfficialTip: (String) -> Unit,
    onPublishPost: (title: String, content: String, category: String, photoUri: String, weightBadgeKg: Double) -> Unit,
    onLikePost: (SocialPost) -> Unit,
    onDeletePost: (String) -> Unit
) {
    var selectedFilter by remember { mutableStateOf("TODOS") }
    var selectedTipTopic by remember { mutableStateOf("Hipertrofia Prática") }
    var showCreatePostDialog by remember { mutableStateOf(false) }

    val tipTopics = listOf(
        "Hipertrofia Prática",
        "Mitos da Academia",
        "Pré e Pós-Treino Simples",
        "Descanso & Sono",
        "Execução & Postura"
    )

    val filteredPosts = remember(posts, selectedFilter) {
        when (selectedFilter) {
            "OFICIAL" -> posts.filter { it.authorRole == "GYMZ_OFICIAL" || it.postCategory == "CURIOSIDADE_IA" }
            "PROFISSIONAIS" -> posts.filter { it.authorRole == "PROFISSIONAL" || it.postCategory == "DICA_PRO" }
            "EVOLUCAO" -> posts.filter { it.postCategory == "EVOLUCAO" || it.authorRole == "ALUNO" }
            else -> posts
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("social_feed_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // 1. Official Profile Automation Card
        item {
            OfficialTipsAutomationCard(
                topics = tipTopics,
                selectedTopic = selectedTipTopic,
                onSelectTopic = { selectedTipTopic = it },
                tipState = tipState,
                onGenerateClick = { onGenerateOfficialTip(selectedTipTopic) },
                onNewPostClick = { showCreatePostDialog = true }
            )
        }

        // 2. Filter Bar
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                FeedFilterChip(
                    label = "Todos (${posts.size})",
                    selected = selectedFilter == "TODOS",
                    onClick = { selectedFilter = "TODOS" }
                )
                FeedFilterChip(
                    label = "Perfil Oficial • Dicas",
                    selected = selectedFilter == "OFICIAL",
                    onClick = { selectedFilter = "OFICIAL" }
                )
                FeedFilterChip(
                    label = "Profissionais",
                    selected = selectedFilter == "PROFISSIONAIS",
                    onClick = { selectedFilter = "PROFISSIONAIS" }
                )
                FeedFilterChip(
                    label = "Evolução dos Alunos",
                    selected = selectedFilter == "EVOLUCAO",
                    onClick = { selectedFilter = "EVOLUCAO" }
                )
            }
        }

        // 3. Posts List
        if (filteredPosts.isEmpty()) {
            item {
                Card(
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Icon(
                            imageVector = Icons.Default.FitnessCenter,
                            contentDescription = null,
                            tint = ImperialGold,
                            modifier = Modifier.size(40.dp)
                        )
                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = "Nenhuma postagem nesta categoria ainda",
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = "Use os botões acima para gerar uma nova dica automática do Perfil Principal ou publicar sua evolução!",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }
                }
            }
        } else {
            items(filteredPosts, key = { it.id.ifBlank { it.title + it.createdAt } }) { post ->
                SocialPostCard(
                    post = post,
                    isOwner = post.userId == currentUserId,
                    onLike = { onLikePost(post) },
                    onDelete = { if (post.id.isNotBlank()) onDeletePost(post.id) }
                )
            }
        }
    }

    if (showCreatePostDialog) {
        CreateSocialPostDialog(
            userProfile = userProfile,
            onDismiss = { showCreatePostDialog = false },
            onConfirm = { title, content, category, photoUri, includeWeight ->
                val badgeWeight = if (includeWeight) (userProfile?.currentWeightKg ?: 0.0) else 0.0
                onPublishPost(title, content, category, photoUri, badgeWeight)
                showCreatePostDialog = false
            }
        )
    }
}

@Composable
private fun OfficialTipsAutomationCard(
    topics: List<String>,
    selectedTopic: String,
    onSelectTopic: (String) -> Unit,
    tipState: TipAutomationState,
    onGenerateClick: () -> Unit,
    onNewPostClick: () -> Unit
) {
    val gradientBorder = Brush.horizontalGradient(
        listOf(ImperialGold, CrimsonRed, RoyalPurple)
    )

    Card(
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier
            .fillMaxWidth()
            .border(1.5.dp, gradientBorder, RoundedCornerShape(22.dp))
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(
                    Brush.verticalGradient(
                        listOf(
                            RoyalPurple.copy(alpha = 0.16f),
                            CrimsonRed.copy(alpha = 0.12f),
                            Color.Transparent
                        )
                    )
                )
                .padding(18.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Brush.linearGradient(listOf(ImperialGold, CrimsonRed))),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.AutoAwesome,
                            contentDescription = "Perfil Oficial GymZ",
                            tint = ObsidianBlack,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "Perfil Principal • GymZ Oficial",
                                style = MaterialTheme.typography.titleMedium,
                                color = ImperialGold,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Spacer(modifier = Modifier.width(4.dp))
                            Icon(
                                imageVector = Icons.Default.Verified,
                                contentDescription = "Verificado",
                                tint = ImperialGold,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                        Text(
                            text = "Automação de Dicas & Curiosidades Práticas",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "Escolha o tema da pesquisa automática para postar uma dica descomplicada e útil no feed da galera:",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            Spacer(modifier = Modifier.height(8.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                topics.forEach { topic ->
                    FilterChip(
                        selected = selectedTopic == topic,
                        onClick = { onSelectTopic(topic) },
                        label = { Text(topic, style = MaterialTheme.typography.labelMedium) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = ImperialGold.copy(alpha = 0.22f),
                            selectedLabelColor = ImperialGold
                        )
                    )
                }
            }

            if (tipState is TipAutomationState.Error) {
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = tipState.message,
                    style = MaterialTheme.typography.bodySmall,
                    color = Color(0xFFFCA5A5)
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = onGenerateClick,
                    enabled = tipState !is TipAutomationState.Researching,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = ImperialGold,
                        contentColor = ObsidianBlack
                    ),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .weight(1.25f)
                        .height(48.dp)
                        .testTag("generate_official_tip_button")
                ) {
                    if (tipState is TipAutomationState.Researching) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(18.dp),
                            color = ObsidianBlack,
                            strokeWidth = 2.dp
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text("Pesquisando...", style = MaterialTheme.typography.labelLarge)
                    } else {
                        Icon(
                            imageVector = Icons.Default.AutoAwesome,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Gerar Dica Oficial", style = MaterialTheme.typography.labelLarge)
                    }
                }

                OutlinedButton(
                    onClick = onNewPostClick,
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .testTag("new_social_post_button")
                ) {
                    Icon(
                        imageVector = Icons.Default.PostAdd,
                        contentDescription = null,
                        tint = ImperialGold,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = "Postar no Feed",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                }
            }
        }
    }
}

@Composable
private fun FeedFilterChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    FilterChip(
        selected = selected,
        onClick = onClick,
        label = { Text(label) },
        colors = FilterChipDefaults.filterChipColors(
            selectedContainerColor = MaterialTheme.colorScheme.secondary,
            selectedLabelColor = Color.White
        )
    )
}

@Composable
private fun SocialPostCard(
    post: SocialPost,
    isOwner: Boolean,
    onLike: () -> Unit,
    onDelete: () -> Unit
) {
    val roleBadgeColor = when (post.authorRole) {
        "GYMZ_OFICIAL" -> ImperialGold
        "PROFISSIONAL" -> RoyalPurple
        else -> CrimsonRed
    }
    val roleBadgeLabel = when (post.authorRole) {
        "GYMZ_OFICIAL" -> "PERFIL PRINCIPAL • OFICIAL"
        "PROFISSIONAL" -> "PROFISSIONAL / PROFESSOR"
        else -> "ALUNO GYMZ"
    }

    Card(
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
        modifier = Modifier
            .fillMaxWidth()
            .border(
                width = 1.dp,
                color = roleBadgeColor.copy(alpha = 0.35f),
                shape = RoundedCornerShape(20.dp)
            )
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
                            .clip(CircleShape)
                            .background(roleBadgeColor.copy(alpha = 0.22f)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = when (post.authorRole) {
                                "GYMZ_OFICIAL" -> Icons.Default.AutoAwesome
                                "PROFISSIONAL" -> Icons.Default.School
                                else -> Icons.Default.LocalFireDepartment
                            },
                            contentDescription = null,
                            tint = roleBadgeColor,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text(
                            text = post.authorName,
                            style = MaterialTheme.typography.titleMedium,
                            color = MaterialTheme.colorScheme.onSurface
                        )
                        Text(
                            text = post.authorSpecialty.ifBlank { post.dateLabel },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                Surface(
                    color = roleBadgeColor.copy(alpha = 0.2f),
                    shape = RoundedCornerShape(8.dp)
                ) {
                    Text(
                        text = roleBadgeLabel,
                        style = MaterialTheme.typography.labelMedium,
                        color = roleBadgeColor,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            Text(
                text = post.title,
                style = MaterialTheme.typography.titleLarge,
                color = ImperialGold
            )

            Spacer(modifier = Modifier.height(6.dp))

            Text(
                text = post.content,
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurface
            )

            if (post.photoUri.isNotBlank()) {
                Spacer(modifier = Modifier.height(12.dp))
                AsyncImage(
                    model = Uri.parse(post.photoUri),
                    contentDescription = "Foto da postagem ${post.title}",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(220.dp)
                        .clip(RoundedCornerShape(14.dp))
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Surface(
                        color = MaterialTheme.colorScheme.surface,
                        shape = RoundedCornerShape(20.dp),
                        modifier = Modifier
                            .clickable { onLike() }
                            .testTag("like_post_${post.id}")
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Favorite,
                                contentDescription = "Incentivar postagem",
                                tint = CrimsonRed,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text(
                                text = "${post.likesCount} incentivos",
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                        }
                    }

                    if (post.weightBadgeKg > 0.0) {
                        Surface(
                            color = ImperialGold.copy(alpha = 0.16f),
                            shape = RoundedCornerShape(20.dp)
                        ) {
                            Text(
                                text = String.format(Locale.US, "⚖️ %.1f kg", post.weightBadgeKg),
                                style = MaterialTheme.typography.labelMedium,
                                color = ImperialGold,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = post.dateLabel,
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    if (isOwner) {
                        IconButton(onClick = onDelete) {
                            Icon(
                                imageVector = Icons.Default.DeleteOutline,
                                contentDescription = "Excluir postagem",
                                tint = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun CreateSocialPostDialog(
    userProfile: UserProfile?,
    onDismiss: () -> Unit,
    onConfirm: (title: String, content: String, category: String, photoUri: String, includeWeight: Boolean) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var content by remember { mutableStateOf("") }
    var category by remember {
        mutableStateOf(if (userProfile?.role == "PROFISSIONAL") "DICA_PRO" else "EVOLUCAO")
    }
    var photoUri by remember { mutableStateOf("") }
    var includeWeight by remember { mutableStateOf(true) }

    val photoPickerLauncher = rememberLauncherForActivityResult(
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
                text = "Nova Postagem na Rede GymZ",
                style = MaterialTheme.typography.titleLarge,
                color = ImperialGold
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    FilterChip(
                        selected = category == "EVOLUCAO",
                        onClick = { category = "EVOLUCAO" },
                        label = { Text("Minha Evolução") }
                    )
                    FilterChip(
                        selected = category == "DICA_PRO",
                        onClick = { category = "DICA_PRO" },
                        label = { Text("Dica / Treino") }
                    )
                }

                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = { Text("Título da postagem") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = content,
                    onValueChange = { content = it },
                    label = { Text("Compartilhe seu treino, dica ou conquista...") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedButton(
                    onClick = {
                        photoPickerLauncher.launch(
                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                        )
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(Icons.Default.AddPhotoAlternate, contentDescription = null)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(if (photoUri.isBlank()) "Anexar Foto Recente do Shape" else "Foto Selecionada (Trocar)")
                }

                FilterChip(
                    selected = includeWeight,
                    onClick = { includeWeight = !includeWeight },
                    label = {
                        val w = userProfile?.currentWeightKg ?: 78.0
                        Text("Exibir selo de peso atual (${String.format(Locale.US, "%.1f", w)} kg)")
                    }
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(
                        title.ifBlank { "Atualização no GymZ" },
                        content.ifBlank { "Seguindo firme no plano!" },
                        category,
                        photoUri,
                        includeWeight
                    )
                },
                colors = ButtonDefaults.buttonColors(containerColor = ImperialGold, contentColor = ObsidianBlack)
            ) {
                Text("Publicar")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancelar")
            }
        }
    )
}

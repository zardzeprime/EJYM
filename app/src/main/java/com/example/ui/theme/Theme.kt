package com.example.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable

private val FusionColorScheme = darkColorScheme(
    primary = ImperialGold,
    onPrimary = ObsidianBlack,
    primaryContainer = DeepPurple,
    onPrimaryContainer = BrightGold,
    secondary = CrimsonRed,
    onSecondary = TextPureWhite,
    secondaryContainer = DeepCrimson,
    onSecondaryContainer = TextPureWhite,
    tertiary = RoyalPurple,
    onTertiary = TextPureWhite,
    background = ObsidianBlack,
    onBackground = TextPureWhite,
    surface = ObsidianSurface,
    onSurface = TextPureWhite,
    surfaceVariant = ObsidianCard,
    onSurfaceVariant = TextSilver
)

private val CrimsonGoldColorScheme = darkColorScheme(
    primary = ImperialGold,
    onPrimary = ObsidianBlack,
    primaryContainer = DeepCrimson,
    onPrimaryContainer = BrightGold,
    secondary = RubyGlow,
    onSecondary = TextPureWhite,
    secondaryContainer = DeepCrimson,
    onSecondaryContainer = TextPureWhite,
    tertiary = BrightGold,
    onTertiary = ObsidianBlack,
    background = ObsidianBlack,
    onBackground = TextPureWhite,
    surface = CrimsonSurface,
    onSurface = TextPureWhite,
    surfaceVariant = CrimsonCard,
    onSurfaceVariant = TextSilver
)

private val PurpleGoldColorScheme = darkColorScheme(
    primary = ImperialGold,
    onPrimary = ObsidianBlack,
    primaryContainer = DeepPurple,
    onPrimaryContainer = BrightGold,
    secondary = AmethystGlow,
    onSecondary = TextPureWhite,
    secondaryContainer = DeepPurple,
    onSecondaryContainer = TextPureWhite,
    tertiary = BrightGold,
    onTertiary = ObsidianBlack,
    background = ObsidianBlack,
    onBackground = TextPureWhite,
    surface = PurpleSurface,
    onSurface = TextPureWhite,
    surfaceVariant = PurpleCard,
    onSurfaceVariant = TextSilver
)

@Composable
fun GymZTheme(
    themePalette: String = "FUSION",
    content: @Composable () -> Unit
) {
    val colorScheme = when (themePalette) {
        "CRIMSON_GOLD" -> CrimsonGoldColorScheme
        "PURPLE_GOLD" -> PurpleGoldColorScheme
        else -> FusionColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}

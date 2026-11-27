package com.example.notification

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import java.util.Calendar

data class PeakSlotInfo(
    val hour: Int,
    val label: String,
    val title: String,
    val samplePrompt: String
)

object PeakHourNotificationScheduler {

    val PEAK_HOURS = listOf(
        PeakSlotInfo(
            hour = 6,
            label = "06:00",
            title = "Madrugadores do Shape",
            samplePrompt = "Já foi treinar? Comece o dia garantido no calendário!"
        ),
        PeakSlotInfo(
            hour = 12,
            label = "12:00",
            title = "Guerreiros do Meio-Dia",
            samplePrompt = "Meio-dia chegou! Como é que é, treino pago ou vai mais tarde?"
        ),
        PeakSlotInfo(
            hour = 15,
            label = "15:00",
            title = "Pico da Tarde",
            samplePrompt = "3 da tarde! Bora bater a meta semanal e conquistar a insígnia?"
        ),
        PeakSlotInfo(
            hour = 17,
            label = "17:00",
            title = "Horário Nobre (17h)",
            samplePrompt = "5 da tarde! Academia fervendo — já separou seu treino no GymZ?"
        ),
        PeakSlotInfo(
            hour = 19,
            label = "19:00",
            title = "Turno da Noite (19h)",
            samplePrompt = "7 da noite! Último pico do dia: já foi treinar hoje?"
        )
    )

    fun scheduleAllPeakHours(context: Context) {
        PeakHourNotificationReceiver.ensureChannel(context)
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return

        PEAK_HOURS.forEach { slot ->
            val intent = Intent(context, PeakHourNotificationReceiver::class.java).apply {
                putExtra(PeakHourNotificationReceiver.EXTRA_HOUR_SLOT, slot.hour)
            }
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                2000 + slot.hour,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val calendar = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, slot.hour)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
                if (timeInMillis <= System.currentTimeMillis()) {
                    add(Calendar.DAY_OF_YEAR, 1)
                }
            }

            try {
                alarmManager.setInexactRepeating(
                    AlarmManager.RTC_WAKEUP,
                    calendar.timeInMillis,
                    AlarmManager.INTERVAL_DAY,
                    pendingIntent
                )
            } catch (ignored: SecurityException) {
                // Fallback if alarm permission is restricted
            }
        }
    }

    fun cancelAllPeakHours(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
        PEAK_HOURS.forEach { slot ->
            val intent = Intent(context, PeakHourNotificationReceiver::class.java)
            val pendingIntent = PendingIntent.getBroadcast(
                context,
                2000 + slot.hour,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            alarmManager.cancel(pendingIntent)
        }
    }
}

package com.example.notification

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.ActivityCompat
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.example.MainActivity
import com.example.R

class PeakHourNotificationReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent?) {
        val hourSlot = intent?.getIntExtra(EXTRA_HOUR_SLOT, 17) ?: 17
        showPeakWorkoutNotification(context, hourSlot)
    }

    companion object {
        const val CHANNEL_ID = "gymz_peak_workout_channel"
        const val EXTRA_HOUR_SLOT = "extra_hour_slot"

        fun ensureChannel(context: Context) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "Horários de Pico GymZ",
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Lembretes motivacionais às 6h, 12h, 15h, 17h e 19h para não perder o treino."
                }
                val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                manager.createNotificationChannel(channel)
            }
        }

        fun showPeakWorkoutNotification(context: Context, hourSlot: Int): Boolean {
            ensureChannel(context)

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                val granted = ActivityCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
                if (!granted) return false
            }

            val (title, message) = when (hourSlot) {
                6 -> "06:00 • Já foi treinar hoje?" to "Turma das 6h na área! Como é que é, vai encarar os pesos agora ou mais tarde? Bora marcar presença no GymZ!"
                12 -> "12:00 • Pico do Meio-Dia no GymZ!" to "E aí, já foi treinar ou vai aproveitar o horário de almoço? Não deixa sua insígnia da semana escapar!"
                15 -> "15:00 • Tarde de Foco Total!" to "3 horas da tarde! Como é que tá a rotina hoje? Já separou o pré-treino pra fazer história no calendário?"
                17 -> "17:00 • Horário Nobre da Academia!" to "5 da tarde! A galera já tá puxando ferro no GymZ. E você, já foi treinar hoje? Bora registrar sua evolução!"
                19 -> "19:00 • Última Chamada do Dia!" to "7 da noite! Já pagou o treino de hoje? Como é que é? Ainda dá tempo de garantir mais um dia no seu calendário!"
                else -> "GymZ • Já foi treinar hoje?" to "Hora de cuidar do shape! Registre seu treino, seu peso e mantenha sua sequência de insígnias acesa!"
            }

            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                hourSlot,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            val notification = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title)
                .setContentText(message)
                .setStyle(NotificationCompat.BigTextStyle().bigText(message))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setContentIntent(pendingIntent)
                .setAutoCancel(true)
                .build()

            NotificationManagerCompat.from(context).notify(1000 + hourSlot, notification)
            return true
        }
    }
}

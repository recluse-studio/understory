package com.margelo.nitro.app.undrstryplatform

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject

class UndrstryAgentActivityDismissReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    UndrstryAgentNotifications.dismiss(context)
  }
}

object UndrstryAgentNotifications {
  private const val STORE = "undrstry-agent-notifications"
  private const val ACTIVITY_CHANNEL = "agent-activity"
  private const val ALERT_CHANNEL = "agent-alerts"
  private const val ACTIVITY_TAG = "undrstry-agent-activity"
  private const val ALERT_THREAD_TAG = "undrstry-agent-alert-thread:"
  private const val ACTIVITY_ID = 73001

  @Synchronized
  fun dismiss(context: Context) {
    context.getSharedPreferences(STORE, Context.MODE_PRIVATE)
      .edit().putBoolean("dismissed", true).apply()
    cancelActivity(context)
  }

  fun openLiveUpdateSettings(context: Context): Boolean {
    if (Build.VERSION.SDK_INT < 36) return false
    val intent = Intent("android.settings.MANAGE_APP_PROMOTED_NOTIFICATIONS").apply {
      putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    }
    return runCatching {
      context.startActivity(intent)
      true
    }.getOrElse {
      runCatching {
        val fallback = Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).apply {
          putExtra(Settings.EXTRA_APP_PACKAGE, context.packageName)
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(fallback)
        true
      }.getOrDefault(false)
    }
  }

  fun showAlert(context: Context, title: String, deepLink: String) {
    if (!NotificationManagerCompat.from(context).areNotificationsEnabled()) return
    channels(context)
    val notification = base(context, ALERT_CHANNEL)
      .setContentTitle(title)
      .setAutoCancel(true)
      .setContentIntent(contentIntent(context, deepLink, deepLink.hashCode()))
      .build()
    manager(context).notify("$ALERT_THREAD_TAG$deepLink", 0, notification)
  }

  @Synchronized
  fun sync(context: Context, propsJson: String?, staleDateMs: Long) {
    val prefs = context.getSharedPreferences(STORE, Context.MODE_PRIVATE)
    val remainingMs = staleDateMs - System.currentTimeMillis()
    if (propsJson == null || remainingMs <= 0) {
      cancelActivity(context)
      prefs.edit().clear().apply()
      return
    }
    if (prefs.getBoolean("dismissed", false) ||
      !NotificationManagerCompat.from(context).areNotificationsEnabled()
    ) return
    channels(context)
    val presentation = ActivityPresentation(JSONObject(propsJson))
    val dismissIntent = PendingIntent.getBroadcast(
      context,
      ACTIVITY_ID,
      Intent(context, UndrstryAgentActivityDismissReceiver::class.java),
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    val openThread = contentIntent(context, presentation.deepLink, ACTIVITY_ID)
    val builder = base(context, ACTIVITY_CHANNEL)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setSilent(true)
      .setTimeoutAfter(remainingMs)
      .setColorized(false)
      .setRequestPromotedOngoing(true)
      .setShortCriticalText(presentation.chip)
      .setContentIntent(openThread)
      .setDeleteIntent(dismissIntent)
    presentation.applyTo(builder, context)
    if (openThread != null) builder.addAction(0, presentation.action, openThread)
    builder.addAction(0, "Dismiss", dismissIntent)
    manager(context).notify(ACTIVITY_TAG, ACTIVITY_ID, builder.build())
  }

  private fun cancelActivity(context: Context) {
    manager(context).cancel(ACTIVITY_TAG, ACTIVITY_ID)
  }

  private fun manager(context: Context) = context.getSystemService(NotificationManager::class.java)

  private fun channels(context: Context) {
    manager(context).createNotificationChannels(
      listOf(
        NotificationChannel(ALERT_CHANNEL, "Agent alerts", NotificationManager.IMPORTANCE_HIGH),
        NotificationChannel(
          ACTIVITY_CHANNEL,
          "Ongoing agent activity",
          NotificationManager.IMPORTANCE_LOW,
        ),
      ),
    )
  }

  private fun smallIconRes(context: Context): Int {
    val mark = context.resources.getIdentifier("agent_activity_mark", "drawable", context.packageName)
    return if (mark != 0) mark else context.applicationInfo.icon
  }

  private fun base(context: Context, channel: String): NotificationCompat.Builder =
    NotificationCompat.Builder(context, channel)
      .setPriority(
        if (channel == ALERT_CHANNEL) NotificationCompat.PRIORITY_HIGH else NotificationCompat.PRIORITY_LOW,
      )
      .setDefaults(if (channel == ALERT_CHANNEL) Notification.DEFAULT_ALL else 0)
      .setSmallIcon(smallIconRes(context))
      .setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
      .setShowWhen(false)

  private fun contentIntent(
    context: Context,
    path: String?,
    id: Int,
  ): PendingIntent? {
    val threadPath = path?.takeIf { it.startsWith("/threads/") }
    val route = threadPath?.takeUnless { it.contains('?') || it.contains('#') } ?: "/"
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName)
      ?: return null
    intent.setAction(Intent.ACTION_VIEW).setData(Uri.parse("undrstrynitro:/$route"))
      .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    return PendingIntent.getActivity(
      context,
      id,
      intent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
  }
}

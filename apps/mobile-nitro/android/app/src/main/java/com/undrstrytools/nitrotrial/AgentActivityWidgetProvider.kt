package com.undrstrytools.nitrotrial

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.view.View
import android.widget.RemoteViews
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant

class AgentActivityWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetIds: IntArray,
  ) {
    for (widgetId in appWidgetIds) {
      updateWidget(context, appWidgetManager, widgetId)
    }
  }

  private fun updateWidget(
    context: Context,
    manager: AppWidgetManager,
    widgetId: Int,
  ) {
    val views = RemoteViews(context.packageName, R.layout.widget_agent_activity)
    val raw = context.getSharedPreferences("undrstry-widgets", Context.MODE_PRIVATE)
      .getString("AgentActivity", null)
    val payload = raw?.let { runCatching { JSONObject(it) }.getOrNull() }
    val isDark = payload?.optString("appearance") != "light"

    val bgColor = Color.parseColor(if (isDark) "#151518" else "#E2E1DC")
    val primaryColor = Color.parseColor(if (isDark) "#C9C7C1" else "#26262D")
    val secondaryColor = Color.parseColor(if (isDark) "#ACABA6" else "#444449")

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      views.setColorStateList(
        R.id.activity_widget_root,
        "setBackgroundTintList",
        ColorStateList.valueOf(bgColor),
      )
      views.setColorStateList(
        R.id.activity_widget_logo,
        "setImageTintList",
        ColorStateList.valueOf(primaryColor),
      )
    } else {
      views.setInt(R.id.activity_widget_root, "setBackgroundColor", bgColor)
    }

    val textObj = payload?.optJSONObject("text")
    val outOfDateLabel = textObj?.optString("outOfDate")?.takeIf { it.isNotBlank() } ?: "Out of date"
    val updatedMs = payload?.optString("updatedAt")?.let {
      runCatching { Instant.parse(it).toEpochMilli() }.getOrNull()
    }
    val stale = updatedMs != null && System.currentTimeMillis() - updatedMs >= STALE_AFTER_MS

    val activitiesArr = payload?.optJSONArray("activities") ?: JSONArray()
    val rows = ArrayList<Row>()
    for (i in 0 until activitiesArr.length()) {
      val obj = activitiesArr.optJSONObject(i) ?: continue
      val rawPhase = obj.optString("phase", "running")
      val isTerminal = rawPhase == "completed" || rawPhase == "failed"
      val phase = if (stale && !isTerminal) "stale" else rawPhase
      val status = if (stale && !isTerminal) outOfDateLabel else obj.optString("status", "")
      rows.add(
        Row(
          threadTitle = obj.optString("threadTitle", ""),
          projectTitle = obj.optString("projectTitle", ""),
          phase = phase,
          status = status,
          deepLink = obj.optString("deepLink", "/"),
        ),
      )
    }
    rows.sortBy { phasePriority(it.phase) }

    val attentionCount = rows.count {
      it.phase == "waiting_for_approval" || it.phase == "waiting_for_input"
    }
    val workingCount = rows.count { it.phase == "running" || it.phase == "starting" }
    val activeCount = payload?.optInt("activeCount", workingCount) ?: workingCount

    val summary = when {
      attentionCount > 0 ->
        textObj?.optJSONObject("needAttention")?.optString(attentionCount.toString())
          ?.takeIf { it.isNotBlank() }
          ?: "$attentionCount need${if (attentionCount == 1) "s" else ""} attention"
      workingCount > 0 ->
        textObj?.optJSONObject("active")?.optString(activeCount.toString())
          ?.takeIf { it.isNotBlank() }
          ?: "$activeCount active"
      rows.any { it.phase == "stale" } -> outOfDateLabel
      rows.any { it.phase == "failed" } ->
        textObj?.optString("failed")?.takeIf { it.isNotBlank() } ?: "Failed"
      rows.isNotEmpty() ->
        textObj?.optString("done")?.takeIf { it.isNotBlank() } ?: "Done"
      else -> "Understory"
    }

    fun phaseColor(phase: String?): Int = when (phase) {
      "waiting_for_approval", "waiting_for_input", "failed" ->
        Color.parseColor(if (isDark) "#ECEBE6" else "#0B0B0E")
      "stale" -> secondaryColor
      else -> primaryColor
    }
    val summaryColor = phaseColor(rows.firstOrNull()?.phase)
    views.setTextViewText(R.id.activity_widget_summary, summary)
    views.setTextColor(R.id.activity_widget_summary, summaryColor)

    views.removeAllViews(R.id.activity_widget_rows)
    if (rows.isNotEmpty()) {
      views.setViewVisibility(R.id.activity_widget_empty, View.GONE)
      for (row in rows.take(4)) {
        val rowView = RemoteViews(context.packageName, R.layout.widget_agent_activity_row)
        rowView.setTextViewText(R.id.activity_row_title, row.threadTitle)
        rowView.setTextColor(R.id.activity_row_title, primaryColor)
        rowView.setTextViewText(R.id.activity_row_project, row.projectTitle)
        rowView.setTextColor(R.id.activity_row_project, secondaryColor)
        rowView.setTextViewText(R.id.activity_row_status, row.status)
        rowView.setTextColor(R.id.activity_row_status, phaseColor(row.phase))
        views.addView(R.id.activity_widget_rows, rowView)
      }
    } else {
      val emptyMsg = if (payload != null) {
        payload.optString("subtitle").takeIf { it.isNotBlank() }
          ?: textObj?.optString("noActiveAgents")?.takeIf { it.isNotBlank() }
          ?: "No active agents"
      } else {
        "Open Understory to load agent activity"
      }
      views.setTextViewText(R.id.activity_widget_empty, emptyMsg)
      views.setTextColor(R.id.activity_widget_empty, secondaryColor)
      views.setViewVisibility(R.id.activity_widget_empty, View.VISIBLE)
    }

    val rawLink = rows.firstOrNull()?.deepLink
    val targetUrl = if (rawLink != null && rawLink.startsWith("/") && !rawLink.startsWith("//")) {
      "undrstrynitro://${rawLink.removePrefix("/")}"
    } else {
      "undrstrynitro://"
    }
    val openIntent = Intent(context, MainActivity::class.java).apply {
      action = Intent.ACTION_VIEW
      data = Uri.parse(targetUrl)
      flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
    }
    val pendingIntent = PendingIntent.getActivity(
      context,
      widgetId + 10_000,
      openIntent,
      PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    views.setOnClickPendingIntent(R.id.activity_widget_root, pendingIntent)

    manager.updateAppWidget(widgetId, views)
  }

  private data class Row(
    val threadTitle: String,
    val projectTitle: String,
    val phase: String,
    val status: String,
    val deepLink: String,
  )

  private fun phasePriority(phase: String): Int = when (phase) {
    "waiting_for_approval", "waiting_for_input" -> 0
    "failed" -> 1
    "running", "starting" -> 2
    else -> 3
  }

  companion object {
    private const val STALE_AFTER_MS = 10 * 60 * 1000L
  }
}

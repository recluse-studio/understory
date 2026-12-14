package com.margelo.nitro.app.undrstryplatform

import android.content.Context
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.Typeface
import android.text.SpannableStringBuilder
import android.text.Spanned
import android.text.style.ForegroundColorSpan
import android.text.style.StyleSpan
import androidx.core.app.NotificationCompat
import org.json.JSONObject

private data class ActivityRow(val phase: ActivityPhase, val title: String, val project: String)

private enum class ActivityPhase(
  val status: String,
  val chip: String,
  val action: String,
  val lightColorHex: String,
  val darkColorHex: String,
) {
  STARTING("Connecting", "Working", "Open", "#0284C7", "#7DD3FC"),
  RUNNING("Working", "Working", "Open", "#0284C7", "#7DD3FC"),
  APPROVAL("Approval", "Approve", "Approve", "#D97706", "#FCD34D"),
  INPUT("Input", "Answer", "Answer", "#4F46E5", "#A5B4FC"),
  STALE("Waiting", "Waiting", "Open", "#64748B", "#94A3B8"),
  COMPLETED("Done", "Done", "Open", "#059669", "#6EE7B7"),
  FAILED("Failed", "Failed", "Open", "#DC2626", "#FCA5A5");

  val needsUser get() = this == APPROVAL || this == INPUT

  fun colorFor(context: Context): Int {
    val night = (context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) ==
      Configuration.UI_MODE_NIGHT_YES
    return Color.parseColor(if (night) darkColorHex else lightColorHex)
  }

  companion object {
    fun fromPhase(phase: String) = when (phase) {
      "starting" -> STARTING
      "running" -> RUNNING
      "waiting_for_approval" -> APPROVAL
      "waiting_for_input" -> INPUT
      "completed" -> COMPLETED
      "failed" -> FAILED
      else -> STALE
    }
  }
}

internal class ActivityPresentation(snapshot: JSONObject) {
  private val activities = snapshot.getJSONArray("activities")
  private val rows = (0 until activities.length()).map { index ->
    val row = activities.getJSONObject(index)
    ActivityRow(
      ActivityPhase.fromPhase(row.getString("phase")),
      row.getString("threadTitle").take(120),
      row.getString("projectTitle").take(120),
    )
  }
  private val hero = rows.first()
  private val phase = hero.phase
  private val activeCount = snapshot.optInt("activeCount", rows.size)
  private val attentionCount = rows.count { it.phase.needsUser }
  private val singleProject = rows.all { it.project == hero.project }
  private val summary = when {
    rows.size == 1 -> hero.title
    attentionCount == 1 -> "1 needs you"
    attentionCount > 1 -> "$attentionCount need you"
    else -> "$activeCount working"
  }

  val deepLink = activities.getJSONObject(0).getString("deepLink")
  val chip = if (phase == ActivityPhase.RUNNING && activeCount > 1) {
    "${if (activeCount > 9) "9+" else activeCount} live"
  } else phase.chip
  val action = phase.action

  fun applyTo(builder: NotificationCompat.Builder, context: Context) {
    val tint = phase.colorFor(context)
    builder.setColor(tint)
    val tintedSummary = rows.size > 1 && phase != ActivityPhase.RUNNING && phase != ActivityPhase.STARTING
    builder.setContentTitle(if (tintedSummary) tinted(summary, tint) else summary)
    if (rows.size > 1) {
      builder.setSubText(
        listOfNotNull(
          hero.project.takeIf { singleProject && it.isNotBlank() },
          "$activeCount active",
        ).joinToString(" · "),
      )
    }
    val body = body(context)
    val lineBreak = body.indexOf('\n')
    val firstLine = if (lineBreak >= 0) body.subSequence(0, lineBreak) else body
    builder.setContentText(firstLine).setStyle(NotificationCompat.BigTextStyle().bigText(body))
    builder.setShowWhen(false).setUsesChronometer(false)
  }

  private fun body(context: Context): CharSequence = when {
    rows.size == 1 -> statusLine(context, hero.copy(title = hero.project), "")
    else -> SpannableStringBuilder().apply {
      rows.forEachIndexed { index, row ->
        if (index > 0) append("\n")
        append(statusLine(context, row, row.project.takeUnless { singleProject }.orEmpty()))
      }
    }
  }

  private fun statusLine(context: Context, row: ActivityRow, trailing: String): CharSequence =
    SpannableStringBuilder().apply {
      append(tinted(row.phase.status, row.phase.colorFor(context), bold = true))
      append(" ").append(row.title)
      if (trailing.isNotBlank()) {
        val start = length
        append(" · ").append(trailing)
        setSpan(
          ForegroundColorSpan(ActivityPhase.STALE.colorFor(context)),
          start,
          length,
          Spanned.SPAN_EXCLUSIVE_EXCLUSIVE,
        )
      }
    }

  private fun tinted(text: String, color: Int, bold: Boolean = false) =
    SpannableStringBuilder(text).apply {
      setSpan(ForegroundColorSpan(color), 0, length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
      if (bold) setSpan(StyleSpan(Typeface.BOLD), 0, length, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE)
    }
}

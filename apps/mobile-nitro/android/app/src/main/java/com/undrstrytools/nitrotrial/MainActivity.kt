package com.undrstrytools.nitrotrial

import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.view.KeyEvent
import android.view.MotionEvent
import com.margelo.nitro.app.undrstryuikit.HybridWaitingChoiceView
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.view.WindowCompat
import com.margelo.nitro.app.undrstryplatform.HybridUndrstryPlatform
import com.margelo.nitro.app.undrstryuikit.HybridUndrstryUIKit
import com.margelo.nitro.navigation.AndroidNavigationChrome
import com.margelo.nitroui.runtime.NitroActivity
import org.json.JSONObject

class MainActivity : NitroActivity() {
  override fun attachBaseContext(base: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
      val appearance = base.getSharedPreferences("appearance", Context.MODE_PRIVATE)
      if (appearance.contains("light")) {
        AppCompatDelegate.setDefaultNightMode(
          if (appearance.getBoolean("light", false)) AppCompatDelegate.MODE_NIGHT_NO
          else AppCompatDelegate.MODE_NIGHT_YES,
        )
      }
    }
    super.attachBaseContext(base)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    // Preload libghostty-vt.so before NitroUIRuntime loads so Android's linker satisfies its SONAME.
    System.loadLibrary("ghostty-vt")
    HybridUndrstryPlatform.startStartupPrefetch(applicationContext)
    val launchedFromHistory = isLaunchedFromHistory(intent)
    if (savedInstanceState != null || launchedFromHistory) {
      clearNavigationIntent()
    }
    super.onCreate(savedInstanceState)
    WindowCompat.setDecorFitsSystemWindows(window, false)
    AndroidNavigationChrome.applyWindowChrome(this)
    if (savedInstanceState == null && !launchedFromHistory) {
      forwardIntent(intent)
    }
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    if (isLaunchedFromHistory(intent)) {
      clearNavigationIntent()
      return
    }
    forwardIntent(intent)
  }

  override fun dispatchTouchEvent(event: MotionEvent): Boolean {
    when (event.actionMasked) {
      MotionEvent.ACTION_DOWN -> HybridWaitingChoiceView.contact(true)
      MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> HybridWaitingChoiceView.contact(false)
    }
    return super.dispatchTouchEvent(event)
  }

  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    HybridWaitingChoiceView.contact(event.action == KeyEvent.ACTION_DOWN)
    if (HybridUndrstryUIKit.handleHardwareKeyEvent(event)) return true
    return super.dispatchKeyEvent(event)
  }

  private fun isLaunchedFromHistory(intent: Intent?): Boolean =
    intent != null && (intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0

  private fun clearNavigationIntent() {
    setIntent(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER))
  }

  private fun forwardIntent(intent: Intent?) {
    if (intent == null) return
    if (intent.action == Intent.ACTION_SEND || intent.action == Intent.ACTION_SEND_MULTIPLE) {
      if (HybridUndrstryPlatform.handleIncomingShareIntent(this, intent)) {
        clearNavigationIntent()
      }
      return
    }
    val shortcutHref = intent.getStringExtra(HybridUndrstryPlatform.EXTRA_SHORTCUT_HREF)
    if (!shortcutHref.isNullOrBlank()) {
      HybridUndrstryPlatform.handleAppShortcut(shortcutHref)
      clearNavigationIntent()
      return
    }
    var consumed = false
    val url = intent.dataString
    if (url != null) {
      if (
        url.startsWith("undrstrynitro://") ||
        url.startsWith("undrstrynitro-dev://") ||
        url.startsWith("undrstrycode://") ||
        url.startsWith("undrstrycode-dev://") ||
        url.startsWith("undrstrycode-preview://") ||
        url.startsWith("https://app.undrstry.codes/threads/")
      ) {
        HybridUndrstryPlatform.handleOpenURL(url)
        consumed = true
      }
    }
    extractNotificationBody(intent)?.let { bodyJson ->
      HybridUndrstryPlatform.handleNotificationResponse(bodyJson)
      consumed = true
    }
    if (consumed) {
      clearNavigationIntent()
    }
  }

  private fun extractNotificationBody(intent: Intent): String? {
    val explicit = intent.getStringExtra(HybridUndrstryPlatform.EXTRA_NOTIFICATION_BODY)
    if (!explicit.isNullOrBlank()) return explicit
    val extras = intent.extras ?: return null
    val rawBody = extras.getString("body")
    if (!rawBody.isNullOrBlank()) return rawBody
    val envId = extras.getString("environmentId")
    val threadId = extras.getString("threadId")
    val deepLink = extras.getString("deepLink")
    if (envId.isNullOrBlank() && threadId.isNullOrBlank() && deepLink.isNullOrBlank()) return null
    return JSONObject().apply {
      if (!envId.isNullOrBlank()) put("environmentId", envId)
      if (!threadId.isNullOrBlank()) put("threadId", threadId)
      if (!deepLink.isNullOrBlank()) put("deepLink", deepLink)
    }.toString()
  }
}

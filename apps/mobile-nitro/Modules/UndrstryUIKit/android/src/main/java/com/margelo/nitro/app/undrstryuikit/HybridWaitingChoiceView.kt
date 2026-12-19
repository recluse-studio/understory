package com.margelo.nitro.app.undrstryuikit

import android.animation.ObjectAnimator
import android.animation.ValueAnimator
import android.content.Context
import android.database.ContentObserver
import android.graphics.Rect
import android.view.ViewTreeObserver
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.View
import com.margelo.nitro.core.Callback
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridWaitingChoiceView
private constructor(override val nativeState: ViewState) :
  HybridWaitingChoiceViewSpec(), NativeView, ViewOperations by nativeState {
  private val background get() = nativeState.view as ChoiceBackground

  init {
    nativeState.bind(this)
  }

  override fun setOnBlocked(listener: Callback<(blocked: Boolean) -> Unit>?) {
    background.listener = listener
    background.update()
  }

  override fun play(elapsedMs: Double, cycleMs: Double, cycles: Double) {
    background.play(elapsedMs, cycleMs, cycles)
  }

  override fun stop() = background.stop()

  companion object : HybridWaitingChoiceViewSpec.Companion {
    override fun constructor() = HybridWaitingChoiceView(ViewState(ChoiceBackground(AndroidHost.context)))

    fun contact(down: Boolean) {
      for (view in ChoiceBackground.attached) {
        view.touching = down
        view.update()
      }
    }
  }
}

private class ChoiceBackground(context: Context) : View(context) {
  companion object {
    val attached = mutableSetOf<ChoiceBackground>()
  }

  var touching = false
  var listener: Callback<(blocked: Boolean) -> Unit>? = null
    set(value) {
      field = value
      lastBlocked = null
    }
  private var lastBlocked: Boolean? = null
  private val visibleBounds = Rect()
  private val scroll = ViewTreeObserver.OnScrollChangedListener { update() }
  private val layout = ViewTreeObserver.OnGlobalLayoutListener { update() }
  private var animation: ObjectAnimator? = null
  private val motion = object : ContentObserver(Handler(Looper.getMainLooper())) {
    override fun onChange(selfChange: Boolean) = update()
  }

  init {
    alpha = 0f
    importantForAccessibility = IMPORTANT_FOR_ACCESSIBILITY_NO
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    attached.add(this)
    viewTreeObserver.addOnScrollChangedListener(scroll)
    viewTreeObserver.addOnGlobalLayoutListener(layout)
    context.contentResolver.registerContentObserver(
      Settings.Global.getUriFor(Settings.Global.ANIMATOR_DURATION_SCALE), false, motion)
    update()
  }

  override fun onDetachedFromWindow() {
    attached.remove(this)
    viewTreeObserver.removeOnScrollChangedListener(scroll)
    viewTreeObserver.removeOnGlobalLayoutListener(layout)
    lastBlocked = true
    context.contentResolver.unregisterContentObserver(motion)
    stop()
    listener?.callAndForget(true)
    super.onDetachedFromWindow()
  }

  override fun onWindowFocusChanged(hasWindowFocus: Boolean) {
    super.onWindowFocusChanged(hasWindowFocus)
    touching = false
    update()
  }

  private val blocked get() =
    !isAttachedToWindow || !hasWindowFocus() || touching || !ValueAnimator.areAnimatorsEnabled() ||
      !isShown || !getGlobalVisibleRect(visibleBounds)

  fun update() {
    val next = blocked
    if (next == lastBlocked) return
    lastBlocked = next
    if (next) stop()
    listener?.callAndForget(next)
  }

  fun play(elapsedMs: Double, cycleMs: Double, cycles: Double) {
    if (blocked) return
    stop()
    animation = ObjectAnimator.ofFloat(this, ALPHA, 0f, 0.08f).apply {
      duration = (cycleMs / 2).toLong()
      repeatMode = ValueAnimator.REVERSE
      repeatCount = (cycles * 2).toInt() - 1
      currentPlayTime = elapsedMs.toLong()
      start()
    }
  }

  fun stop() {
    animation?.cancel()
    animation = null
    alpha = 0f
  }
}

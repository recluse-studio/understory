package com.margelo.nitro.app.undrstryuikit

import android.view.Gravity
import android.widget.TextView
import com.margelo.nitro.renderer.AndroidHost
import com.margelo.nitro.renderer.NativeView
import com.margelo.nitro.renderer.ViewOperations
import com.margelo.nitro.renderer.ViewState

class HybridActivityIndicatorView
private constructor(
  override val nativeState: ViewState,
) : HybridActivityIndicatorViewSpec(), NativeView, ViewOperations by nativeState {
  init {
    nativeState.bind(this)
  }

  companion object : HybridActivityIndicatorViewSpec.Companion {
    override fun constructor(): HybridActivityIndicatorView {
      val view = TextView(AndroidHost.context).apply {
        text = "…"
        gravity = Gravity.CENTER
        includeFontPadding = false
        importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO
      }
      return HybridActivityIndicatorView(ViewState(view))
    }
  }
}

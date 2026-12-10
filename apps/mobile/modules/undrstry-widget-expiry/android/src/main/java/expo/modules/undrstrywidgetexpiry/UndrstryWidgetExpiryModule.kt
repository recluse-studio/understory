package expo.modules.undrstrywidgetexpiry

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class UndrstryWidgetExpiryModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("UndrstryWidgetExpiry")
    Function("schedule") { name: String, deadlines: List<Double> ->
      val context = appContext.reactContext ?: return@Function
      WidgetExpiryReceiver.schedule(context, name, deadlines.map { it.toLong() }.toLongArray())
    }
    Function("hasInstalledWidget") { name: String ->
      val context = appContext.reactContext ?: appContext.currentActivity ?: return@Function true
      WidgetExpiryReceiver.hasInstalledWidget(context, name)
    }
  }
}

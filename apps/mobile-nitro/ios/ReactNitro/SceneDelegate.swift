import NitroUIRuntime
import UndrstryPlatform
import UIKit

final class SceneDelegate: NitroUISceneDelegate {
  override func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    AppDelegate.markStartupPhase("Scene connecting")
    // The dev loader creates its window after this callback. Both launches inherit the scene.
    if let light = UserDefaults.standard.object(forKey: "UndrstryLightAppearance") as? Bool {
      (scene as? UIWindowScene)?.traitOverrides.userInterfaceStyle = light ? .light : .dark
    }
    super.scene(scene, willConnectTo: session, options: connectionOptions)
    window?.backgroundColor = UIColor(named: "LaunchBackground")
    // A link or quick action that launched the app arrives here rather than in runtime callbacks.
    for context in connectionOptions.urlContexts { UndrstryAppEvents.shared.open(context.url) }
    for activity in connectionOptions.userActivities { openUniversalLink(activity) }
    if let shortcutItem = connectionOptions.shortcutItem {
      UndrstryAppEvents.shared.openShortcut(shortcutItem)
    }
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    for context in URLContexts { UndrstryAppEvents.shared.open(context.url) }
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    openUniversalLink(userActivity)
  }

  func windowScene(
    _ windowScene: UIWindowScene,
    performActionFor shortcutItem: UIApplicationShortcutItem,
    completionHandler: @escaping (Bool) -> Void
  ) {
    UndrstryAppEvents.shared.openShortcut(shortcutItem)
    completionHandler(true)
  }

  private func openUniversalLink(_ userActivity: NSUserActivity) {
    guard userActivity.activityType == NSUserActivityTypeBrowsingWeb,
      let url = userActivity.webpageURL
    else { return }
    UndrstryAppEvents.shared.open(url)
  }
}

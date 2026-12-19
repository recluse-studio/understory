import ExpoModulesCore
import UIKit

// Expo shows the splash before the React Native preferences store opens.
public final class UndrstryLaunchAppearanceSubscriber: ExpoAppDelegateSubscriber {
  static let lightKey = "UndrstryLightAppearance"

  public func subscriberDidRegister() {
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(prepareWindow(_:)),
      name: UIWindow.didBecomeVisibleNotification,
      object: nil
    )
  }

  @objc private func prepareWindow(_ notification: Notification) {
    guard let window = notification.object as? UIWindow, window.windowLevel == .normal,
      let light = UserDefaults.standard.object(forKey: Self.lightKey) as? Bool
    else { return }
    window.overrideUserInterfaceStyle = light ? .light : .dark
  }
}

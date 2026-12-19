internal import NitroModules
internal import NitroUIRenderer
internal import UIKit

final class HybridActivityIndicatorView: HybridActivityIndicatorViewSpec {
  typealias AllowedChildrenType = Never

  let view = ActivityIndicatorHostView()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []
}

final class ActivityIndicatorHostView: UIImageView {
  init() {
    super.init(image: UIImage(systemName: "ellipsis"))
    tintColor = .secondaryLabel
    contentMode = .center
    isAccessibilityElement = false
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }
}

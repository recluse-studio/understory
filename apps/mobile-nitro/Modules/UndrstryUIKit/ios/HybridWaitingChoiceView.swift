internal import NitroModules
internal import NitroUIRenderer
internal import QuartzCore
internal import UIKit

final class HybridWaitingChoiceView: HybridWaitingChoiceViewSpec {
  typealias AllowedChildrenType = Never

  let view = WaitingChoiceBackground()
  let layoutNode = LayoutNode()
  var parentReference: (any HybridViewSpec)?
  var gestureRecognizers: [any HybridGestureRecognizerSpec] = []

  func setOnBlocked(listener: (any Callback<(Bool), Void>)?) throws {
    view.listener = listener
    view.update()
  }

  func play(elapsedMs: Double, cycleMs: Double, cycles: Double) throws {
    guard !view.blocked else { return }
    let brightness = CABasicAnimation(keyPath: "opacity")
    brightness.fromValue = 0
    brightness.toValue = 0.08
    brightness.duration = cycleMs / 2000
    brightness.autoreverses = true
    brightness.repeatCount = Float(cycles)
    brightness.timeOffset = elapsedMs / 1000
    brightness.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
    view.layer.add(brightness, forKey: "choice")
  }

  func stop() throws {
    view.layer.removeAnimation(forKey: "choice")
  }
}

// Observe contact anywhere in the window without claiming taps, scrolling or selection.
private final class ChoiceContact: UIGestureRecognizer {
  var onChange: ((Bool) -> Void)?
  override func canPrevent(_ other: UIGestureRecognizer) -> Bool { false }
  override func canBePrevented(by other: UIGestureRecognizer) -> Bool { false }

  override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent) {
    onChange?(true)
  }
  override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent) {
    if numberOfTouches <= touches.count { state = .failed }
  }
  override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent) {
    state = .failed
  }
  override func reset() {
    super.reset()
    onChange?(false)
  }
}

final class WaitingChoiceBackground: UIView {
  var listener: (any Callback<(Bool), Void>)? { didSet { lastBlocked = nil } }
  private let contact = ChoiceContact()
  private var touching = false
  private var lastBlocked: Bool?
  private var scrollObservations: [NSKeyValueObservation] = []

  override init(frame: CGRect) {
    super.init(frame: frame)
    isUserInteractionEnabled = false
    alpha = 0
    contact.cancelsTouchesInView = false
    contact.delaysTouchesBegan = false
    contact.delaysTouchesEnded = false
    contact.onChange = { [weak self] down in
      self?.touching = down
      self?.update()
    }
    NotificationCenter.default.addObserver(
      self, selector: #selector(update), name: UIAccessibility.reduceMotionStatusDidChangeNotification,
      object: nil)
    if #available(iOS 17, *) {
      registerForTraitChanges([UITraitSceneCaptureState.self]) { (view: Self, _) in view.update() }
    }
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    contact.view?.removeGestureRecognizer(contact)
    touching = false
    window?.addGestureRecognizer(contact)
    scrollObservations.removeAll()
    if window != nil {
      var parent = superview
      while let view = parent {
        if let scroll = view as? UIScrollView {
          scrollObservations.append(scroll.observe(\.contentOffset) { [weak self] _, _ in
            self?.update()
          })
        }
        parent = view.superview
      }
    }
    update()
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    update()
  }

  var blocked: Bool {
    if #available(iOS 17, *), traitCollection.sceneCaptureState == .active { return true }
    guard window != nil, !touching, !UIAccessibility.isReduceMotionEnabled, !bounds.isEmpty else { return true }
    var parent = superview
    while let view = parent {
      if view.isHidden || (view.clipsToBounds && !view.bounds.intersects(convert(bounds, to: view))) {
        return true
      }
      parent = view.superview
    }
    return false
  }

  @objc func update() {
    let next = blocked
    guard next != lastBlocked else { return }
    lastBlocked = next
    if next { layer.removeAnimation(forKey: "choice") }
    listener?.callAndForget(next)
  }
}

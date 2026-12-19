internal import Foundation
internal import UIKit

/// apps/mobile's terminal toolbar over the keyboard (arrows, esc, modifiers, tab, clear, symbols,
/// then paste and dismiss), as the input field's `inputAccessoryView` so it rides the keyboard.
/// JS owns what each key does; the bar only draws the items and reports taps.
final class TerminalAccessoryBar: UIView {
  struct Item: Decodable, Equatable {
    let key: String
    let label: String?
    let systemImage: String?
    let accessibilityLabel: String?
    let active: Bool?
    /// Pinned after the scrolling keys, like apps/mobile's paste and dismiss buttons.
    let trailing: Bool?
  }

  private static let rowHeight: CGFloat = 60
  private static let verticalPadding: CGFloat = 4
  static let height = rowHeight + verticalPadding * 2 + 1

  var onAction: ((String) -> Void)?

  private static let ink = UIColor { traits in
    UIColor(terminalHex: traits.userInterfaceStyle == .dark ? "#ecebe6" : "#0b0b0e")
  }
  private static let paper = UIColor { traits in
    UIColor(terminalHex: traits.userInterfaceStyle == .dark ? "#0b0b0e" : "#ecebe6")
  }

  private let border = UIView()
  private let scrollView = UIScrollView()
  private let keys = UIStackView()
  private let trailingKeys = UIStackView()
  private var items: [Item] = []

  static func decode(_ json: String) -> [Item] {
    guard !json.isEmpty, let data = json.data(using: .utf8) else { return [] }
    return (try? JSONDecoder().decode([Item].self, from: data)) ?? []
  }

  init() {
    super.init(frame: CGRect(x: 0, y: 0, width: 0, height: Self.height))
    autoresizingMask = .flexibleWidth

    border.backgroundColor = Self.ink.withAlphaComponent(0.18)
    border.translatesAutoresizingMaskIntoConstraints = false
    addSubview(border)

    scrollView.showsHorizontalScrollIndicator = false
    scrollView.alwaysBounceHorizontal = true
    scrollView.translatesAutoresizingMaskIntoConstraints = false
    addSubview(scrollView)

    for stack in [keys, trailingKeys] {
      stack.axis = .horizontal
      stack.spacing = 4
      stack.alignment = .center
      stack.translatesAutoresizingMaskIntoConstraints = false
    }
    scrollView.addSubview(keys)
    addSubview(trailingKeys)

    NSLayoutConstraint.activate([
      border.topAnchor.constraint(equalTo: topAnchor),
      border.leadingAnchor.constraint(equalTo: leadingAnchor),
      border.trailingAnchor.constraint(equalTo: trailingAnchor),
      border.heightAnchor.constraint(equalToConstant: 1 / max(UITraitCollection.current.displayScale, 1)),

      scrollView.leadingAnchor.constraint(equalTo: safeAreaLayoutGuide.leadingAnchor, constant: 12),
      scrollView.topAnchor.constraint(equalTo: topAnchor, constant: 1 + Self.verticalPadding),
      scrollView.heightAnchor.constraint(equalToConstant: Self.rowHeight),
      scrollView.trailingAnchor.constraint(equalTo: trailingKeys.leadingAnchor, constant: -4),

      keys.leadingAnchor.constraint(equalTo: scrollView.contentLayoutGuide.leadingAnchor),
      keys.trailingAnchor.constraint(equalTo: scrollView.contentLayoutGuide.trailingAnchor),
      keys.topAnchor.constraint(equalTo: scrollView.contentLayoutGuide.topAnchor),
      keys.bottomAnchor.constraint(equalTo: scrollView.contentLayoutGuide.bottomAnchor),
      keys.heightAnchor.constraint(equalTo: scrollView.frameLayoutGuide.heightAnchor),

      trailingKeys.trailingAnchor.constraint(equalTo: safeAreaLayoutGuide.trailingAnchor, constant: -12),
      trailingKeys.centerYAnchor.constraint(equalTo: scrollView.centerYAnchor),
    ])
  }

  required init?(coder: NSCoder) {
    return nil
  }

  override var intrinsicContentSize: CGSize {
    CGSize(width: UIView.noIntrinsicMetric, height: Self.height)
  }

  func update(items next: [Item]) {
    guard next != items else { return }
    items = next
    for stack in [keys, trailingKeys] {
      stack.arrangedSubviews.forEach { $0.removeFromSuperview() }
    }
    for item in next {
      let button = makeButton(item)
      (item.trailing == true ? trailingKeys : keys).addArrangedSubview(button)
    }
  }

  private func makeButton(_ item: Item) -> UIButton {
    let active = item.active == true
    var configuration = UIButton.Configuration.filled()
    configuration.background.backgroundInsets = NSDirectionalEdgeInsets(
      top: 8, leading: 8, bottom: 8, trailing: 8)
    configuration.cornerStyle = .capsule
    configuration.baseForegroundColor = active ? Self.paper : Self.ink
    configuration.baseBackgroundColor = active ? Self.ink : Self.ink.withAlphaComponent(0.09)
    if let systemImage = item.systemImage {
      configuration.image = UIImage(systemName: systemImage)
      configuration.preferredSymbolConfigurationForImage =
        UIImage.SymbolConfiguration(pointSize: 16, weight: .regular)
    }
    if let label = item.label {
      var title = AttributedString(label)
      title.font = UIFont.monospacedSystemFont(ofSize: 14, weight: .semibold)
      configuration.attributedTitle = title
    }
    configuration.contentInsets = NSDirectionalEdgeInsets(top: 8, leading: 12, bottom: 8, trailing: 12)
    let key = item.key
    let button = UIButton(
      configuration: configuration,
      primaryAction: UIAction { [weak self] _ in self?.onAction?(key) })
    button.accessibilityLabel = item.accessibilityLabel ?? item.label
    button.accessibilityTraits = active ? [.button, .selected] : .button
    // Keys keep their own width; the scrolling stack would otherwise stretch them.
    button.setContentHuggingPriority(.required, for: .horizontal)
    NSLayoutConstraint.activate([
      button.widthAnchor.constraint(greaterThanOrEqualToConstant: Self.rowHeight),
      button.heightAnchor.constraint(equalToConstant: Self.rowHeight),
    ])
    return button
  }
}

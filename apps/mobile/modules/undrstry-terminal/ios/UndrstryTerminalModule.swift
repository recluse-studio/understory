import ExpoModulesCore

public class UndrstryTerminalModule: Module {
  public func definition() -> ModuleDefinition {
    Name("UndrstryTerminalSurface")

    // Bumped when native hardware-keyboard handling changes; surfaced in the JS debug
    // logs so a stale native binary is distinguishable from a broken key pipeline.
    Constants([
      "hardwareKeyRevision": 4,
      "outputRevision": 1,
    ])

    View(UndrstryTerminalView.self) {
      AsyncFunction("writeOutput") { (view: UndrstryTerminalView, data: String, reset: Bool) in
        view.writeOutput(data, reset: reset)
      }

      AsyncFunction("resetInput") { (view: UndrstryTerminalView) in
        view.resetInputField()
      }

      Prop("terminalKey") { (view: UndrstryTerminalView, terminalKey: String) in
        view.terminalKey = terminalKey
      }

      Prop("initialBuffer") { (view: UndrstryTerminalView, initialBuffer: String) in
        view.initialBuffer = initialBuffer
      }

      Prop("fontSize") { (view: UndrstryTerminalView, fontSize: Double) in
        view.fontSize = CGFloat(fontSize)
      }

      Prop("fontFamily") { (view: UndrstryTerminalView, fontFamily: String) in
        view.fontFamily = fontFamily
      }

      Prop("focusRequest") { (view: UndrstryTerminalView, focusRequest: Double) in
        view.focusRequest = focusRequest
      }

      Prop("readOnly") { (view: UndrstryTerminalView, readOnly: Bool) in
        view.readOnly = readOnly
      }

      Prop("autoFocus") { (view: UndrstryTerminalView, autoFocus: Bool) in
        view.autoFocus = autoFocus
      }

      Prop("appearanceScheme") { (view: UndrstryTerminalView, appearanceScheme: String) in
        view.appearanceScheme = appearanceScheme
      }

      Prop("themeConfig") { (view: UndrstryTerminalView, themeConfig: String) in
        view.themeConfig = themeConfig
      }

      Prop("backgroundColor") { (view: UndrstryTerminalView, backgroundColor: String) in
        view.backgroundColorHex = backgroundColor
      }

      Prop("foregroundColor") { (view: UndrstryTerminalView, foregroundColor: String) in
        view.foregroundColorHex = foregroundColor
      }

      Prop("mutedForegroundColor") { (view: UndrstryTerminalView, mutedForegroundColor: String) in
        view.mutedForegroundColorHex = mutedForegroundColor
      }

      Prop("captureRequest") { (view: UndrstryTerminalView, request: Double) in
        view.captureRequest = request
      }

      Prop("sharedGrid") { (view: UndrstryTerminalView, sharedGrid: [Int]) in
        view.sharedGrid = sharedGrid
      }
      Events("onInput", "onResize", "onCapture", "onPaste")

      OnViewDidUpdateProps { (view: UndrstryTerminalView) in
        view.applyPendingBuffer()
      }
    }
  }
}

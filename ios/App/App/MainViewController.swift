import UIKit
import WebKit
import Capacitor

/// La vue de l'appli : enregistre le pont natif de Pom et transmet les réglages d'accessibilité à la page.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(PomBridgePlugin())
        webView?.configuration.userContentController.addUserScript(
            WKUserScript(source: Self.script, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        NotificationCenter.default.addObserver(self, selector: #selector(reglagesChanges),
                                               name: UIAccessibility.reduceTransparencyStatusDidChangeNotification, object: nil)
    }

    /// « Réduire la transparence » : la page remplace le verre dépoli par des fonds pleins.
    private static var script: String {
        "document.documentElement.classList.toggle('solid', \(UIAccessibility.isReduceTransparencyEnabled));"
    }

    @objc private func reglagesChanges() {
        webView?.evaluateJavaScript(Self.script, completionHandler: nil)
    }
}

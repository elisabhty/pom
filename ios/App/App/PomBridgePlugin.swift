import Foundation
import UIKit
import Capacitor
import WidgetKit

/// Pont entre la page et iOS : range ce que lisent les widgets dans l'App Group, et ouvre les réglages de l'iPhone.
@objc(PomBridgePlugin)
public class PomBridgePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PomBridgePlugin"
    public let jsName = "PomBridge"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSettings", returnType: CAPPluginReturnPromise),
    ]

    @objc func sync(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else {
            call.reject("json est requis")
            return
        }
        if PomShared.defaults.string(forKey: PomShared.cle) != json {
            PomShared.defaults.set(json, forKey: PomShared.cle)
            WidgetCenter.shared.reloadAllTimelines()
        }
        call.resolve()
    }

    @objc func openSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
            call.resolve()
        }
    }
}

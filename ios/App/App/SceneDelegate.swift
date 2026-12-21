import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = MainViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
        if let action = connectionOptions.shortcutItem { ouvrir(action, dans: 1.0) }
    }

    /// Appui long sur l'icône : « Souffler » ou « Écouter ».
    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        ouvrir(shortcutItem, dans: 0)
        completionHandler(true)
    }

    private func ouvrir(_ action: UIApplicationShortcutItem, dans delai: Double) {
        guard let url = URL(string: "pom://\(action.type)") else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + delai) { UIApplication.shared.open(url) }
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

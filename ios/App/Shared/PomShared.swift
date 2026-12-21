import Foundation

/// Ce que l'appli partage avec ses widgets (App Group). Écrit par PomBridgePlugin, au format de widgetPayload (src/lib/native.ts).
enum PomShared {
    static let groupe = "group.com.getupworkspace.pom"
    static let cle = "pom.widgets"
    static var defaults: UserDefaults { UserDefaults(suiteName: groupe) ?? .standard }

    static func lire() -> PomDonnees? {
        guard let texte = defaults.string(forKey: cle), let data = texte.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(PomDonnees.self, from: data)
    }

    static func jour(_ date: Date) -> String {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = .current
        let c = cal.dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
}

struct PomPhrase: Codable { let day: String; let text: String }

struct PomDonnees: Codable {
    let lang: String
    let name: String
    let day: String
    let done: Int
    let streak: Int
    let wish: String
    let theme: String
    let themeName: String
    let stage: Int
    let stageName: String
    let days: Int
    let phrases: [PomPhrase]

    static func exemple(_ fr: Bool, date: Date = Date()) -> PomDonnees {
        PomDonnees(lang: fr ? "fr" : "en", name: "", day: PomShared.jour(date), done: 2, streak: 7,
                   wish: fr ? "J’habite un appartement plein de lumière." : "I live in an apartment full of light.",
                   theme: "home", themeName: fr ? "Maison" : "Home", stage: 3, stageName: fr ? "Fleur" : "Flower", days: 8,
                   phrases: [PomPhrase(day: PomShared.jour(date), text: fr ? "Il existe un lieu pour moi." : "There is a place for me.")])
    }
}

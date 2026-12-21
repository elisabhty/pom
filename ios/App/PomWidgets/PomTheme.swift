import SwiftUI
import WidgetKit

enum Couleurs {
    static let encre = Color(red: 0.169, green: 0.114, blue: 0.247)
    static let soleil = Color(red: 1, green: 0.773, blue: 0.192)
    static let encreSoleil = Color(red: 0.227, green: 0.137, blue: 0)
}

struct PomEntree: TimelineEntry {
    let date: Date
    let d: PomDonnees
    let vide: Bool

    var fr: Bool { d.lang == "fr" }
    var nuit: Bool { let h = Calendar.current.component(.hour, from: date); return h >= 21 || h < 6 }
    var jour: String { PomShared.jour(date) }
    var fait: Int { d.day == jour ? min(3, d.done) : 0 }
    var phrase: String { d.phrases.first { $0.day == jour }?.text ?? d.phrases.last?.text ?? "" }
    func t(_ f: String, _ e: String) -> String { fr ? f : e }
}

struct PomFournisseur: TimelineProvider {
    private var fr: Bool { (Locale.preferredLanguages.first ?? "fr").hasPrefix("fr") }
    func placeholder(in context: Context) -> PomEntree { PomEntree(date: Date(), d: .exemple(fr), vide: false) }
    func getSnapshot(in context: Context, completion: @escaping (PomEntree) -> Void) {
        let lu = PomShared.lire()
        completion(PomEntree(date: Date(), d: lu ?? .exemple(fr), vide: false))
    }

    /// Une entrée maintenant, puis à chaque changement utile : minuit (nouvelle phrase), 6 h (jour) et 21 h (nuit).
    func getTimeline(in context: Context, completion: @escaping (Timeline<PomEntree>) -> Void) {
        let lu = PomShared.lire(); let d = lu ?? .exemple(fr); let now = Date(); let cal = Calendar.current
        var dates = [now]
        let minuit = cal.startOfDay(for: now)
        for j in 0..<6 {
            for h in [0, 6, 21] {
                if let jour = cal.date(byAdding: .day, value: j, to: minuit), let x = cal.date(bySettingHour: h, minute: 0, second: 0, of: jour), x > now { dates.append(x) }
            }
        }
        completion(Timeline(entries: dates.map { PomEntree(date: $0, d: d, vide: lu == nil) }, policy: .atEnd))
    }
}

/// La prairie en fond, de jour ou de nuit.
struct Fond: View {
    let nuit: Bool
    var body: some View {
        Image(nuit ? "PreNuit" : "PreJour").resizable().scaledToFill()
            .overlay(LinearGradient(colors: [nuit ? Color(red: 0.09, green: 0.09, blue: 0.27).opacity(0.75) : Color(red: 0.86, green: 0.89, blue: 1).opacity(0.72), .clear], startPoint: .top, endPoint: .center))
    }
}

extension Image {
    /// En mode teinté (iOS 18), Pom et les plantes gardent leurs couleurs.
    @ViewBuilder func couleurs() -> some View {
        if #available(iOS 18.0, *) { self.resizable().widgetAccentedRenderingMode(.fullColor).scaledToFit() } else { self.resizable().scaledToFit() }
    }
}

/// Les trois gestes du jour.
struct Gestes: View {
    let n: Int
    let clair: Bool
    var body: some View {
        HStack(spacing: 5) {
            ForEach(0..<3, id: \.self) { i in
                Circle().fill(i < n ? Couleurs.soleil : (clair ? Color.white.opacity(0.35) : Couleurs.encre.opacity(0.16))).frame(width: 9, height: 9)
            }
        }
    }
}

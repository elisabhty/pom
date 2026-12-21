import SwiftUI
import WidgetKit

@main
struct GalerieApp: App {
    var body: some Scene { WindowGroup { Planche() } }
}

struct Planche: View {
    private func e(_ h: Int, _ fait: Int, _ stade: Int, _ fr: Bool = true) -> PomEntree {
        let date = Calendar.current.date(bySettingHour: h, minute: 0, second: 0, of: Date())!
        let x = PomDonnees.exemple(fr, date: date)
        let noms = fr ? ["Graine", "Pousse", "Bouton", "Fleur", "Aigrette"] : ["Seed", "Sprout", "Bud", "Flower", "Puffball"]
        return PomEntree(date: date, d: PomDonnees(lang: x.lang, name: "", day: x.day, done: fait, streak: 7, wish: x.wish, theme: x.theme, themeName: x.themeName, stage: stade, stageName: noms[stade], days: [1, 2, 4, 8, 23][stade], phrases: x.phrases), vide: false)
    }
    private func cadre<V: View>(_ large: Bool, _ nuit: Bool, @ViewBuilder _ v: () -> V) -> some View {
        v().padding(16).frame(width: large ? 364 : 170, height: 170).background { Fond(nuit: nuit).frame(width: large ? 364 : 170, height: 170) }
            .clipShape(RoundedRectangle(cornerRadius: 26, style: .continuous))
    }
    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
                HStack(spacing: 24) { cadre(false, false) { PhraseVue(e: e(9, 0, 1), famille: .systemSmall) }; cadre(false, false) { PhraseVue(e: e(9, 3, 1), famille: .systemSmall) } }
                cadre(true, false) { PhraseVue(e: e(9, 2, 1), famille: .systemMedium) }
                HStack(spacing: 24) { cadre(false, false) { VoeuVue(e: e(9, 0, 2), famille: .systemSmall) }; cadre(false, true) { VoeuVue(e: e(22, 0, 4), famille: .systemSmall) } }
                cadre(true, true) { VoeuVue(e: e(22, 3, 3, false), famille: .systemMedium) }
                HStack(spacing: 24) { PhraseVue(e: e(9, 2, 1), famille: .accessoryCircular).frame(width: 72, height: 72); PhraseVue(e: e(9, 2, 1), famille: .accessoryRectangular).frame(width: 164, height: 72) }.foregroundStyle(.white).tint(.white).padding(14).background(Color(red: 0.2, green: 0.2, blue: 0.4), in: RoundedRectangle(cornerRadius: 22))
            }.padding(.vertical, 24)
        }.frame(maxWidth: .infinity).background(Color(red: 0.8, green: 0.84, blue: 0.95))
    }
}

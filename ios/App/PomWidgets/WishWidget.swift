import SwiftUI
import WidgetKit

/// Le vœu du moment, qui pousse dans la prairie.
struct WishWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "PomVoeu", provider: PomFournisseur()) { e in
            VoeuAdapte(e: e)
        }
        .configurationDisplayName("Prairie")
        .description("Ton vœu qui pousse. Your wish, growing.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

private struct VoeuAdapte: View {
    @Environment(\.widgetFamily) private var famille
    let e: PomEntree
    var body: some View {
        VoeuVue(e: e, famille: famille)
            .containerBackground(for: .widget) { Fond(nuit: e.nuit) }
            .widgetURL(URL(string: "pom://prairie"))
    }
}

struct VoeuVue: View {
    let e: PomEntree
    let famille: WidgetFamily
    private var encre: Color { e.nuit ? .white : Couleurs.encre }
    private var texte: String { e.d.wish.isEmpty ? e.t("Écris ton prochain vœu", "Write your next wish") : e.d.wish }
    private var jours: String { e.t(e.d.days > 1 ? "\(e.d.days) jours" : "\(e.d.days) jour", e.d.days == 1 ? "1 day" : "\(e.d.days) days") }

    var body: some View {
        if famille == .systemMedium {
            HStack(alignment: .bottom, spacing: 8) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(texte).font(.system(.title3, design: .serif).weight(.medium)).lineLimit(3).minimumScaleFactor(0.75).foregroundStyle(encre).widgetAccentable()
                    if !e.d.wish.isEmpty { Text("\(e.d.stageName), \(jours)").font(.system(.footnote, design: .rounded).weight(.bold)).foregroundStyle(encre.opacity(0.78)) }
                    Spacer(minLength: 0)
                    Link(destination: URL(string: "pom://souffler")!) {
                        Label(e.t("Souffler", "Blow"), systemImage: "wind").font(.system(.subheadline, design: .rounded).weight(.heavy))
                            .foregroundStyle(Couleurs.encreSoleil).padding(.horizontal, 14).padding(.vertical, 8).background(Couleurs.soleil, in: Capsule())
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                Image("Plante\(max(0, min(4, e.d.stage)))").couleurs().frame(height: 146).padding(.bottom, -8).accessibilityHidden(true)
            }
        } else {
            ZStack(alignment: .bottom) {
                Text(texte).font(.system(.subheadline, design: .rounded).weight(.bold)).lineLimit(3).minimumScaleFactor(0.75).foregroundStyle(encre).widgetAccentable()
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                HStack(alignment: .bottom) {
                    if !e.d.wish.isEmpty { Text(jours).font(.system(.footnote, design: .rounded).weight(.heavy)).foregroundStyle(.white).shadow(color: .black.opacity(0.35), radius: 3) }
                    Spacer(minLength: 0)
                    Image("Plante\(max(0, min(4, e.d.stage)))").couleurs().frame(height: 92).padding(.bottom, -8).padding(.trailing, -4).accessibilityHidden(true)
                }
            }
            .accessibilityElement(children: .combine)
        }
    }
}

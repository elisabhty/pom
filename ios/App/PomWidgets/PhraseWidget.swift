import SwiftUI
import WidgetKit

/// La phrase du jour, avec Pom qui se remplume à chaque geste.
struct PhraseWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "PomPhrase", provider: PomFournisseur()) { e in
            PhraseAdaptee(e: e)
        }
        .configurationDisplayName("Pom")
        .description("Ta phrase du jour. Your affirmation for today.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular, .accessoryCircular, .accessoryInline])
    }
}

private struct PhraseAdaptee: View {
    @Environment(\.widgetFamily) private var famille
    let e: PomEntree
    var body: some View {
        PhraseVue(e: e, famille: famille)
            .containerBackground(for: .widget) { Fond(nuit: e.nuit) }
            .widgetURL(URL(string: "pom://\(e.fait == 0 ? "ecouter" : "souffler")"))
    }
}

struct PhraseVue: View {
    let e: PomEntree
    let famille: WidgetFamily
    private var encre: Color { e.nuit ? .white : Couleurs.encre }
    private var pom: String { e.nuit && e.fait == 3 ? "PomNuit" : "Pom\(e.fait)" }

    var body: some View {
        switch famille {
        case .accessoryInline:
            Text(e.phrase)
        case .accessoryCircular:
            Gauge(value: Double(e.fait), in: 0...3) { Image(systemName: "wind") } currentValueLabel: { Text("\(e.d.streak)").fontDesign(.rounded).fontWeight(.bold) }
                .gaugeStyle(.accessoryCircular)
                .accessibilityLabel(e.t("Série : \(e.d.streak) jours. Gestes du jour : \(e.fait) sur 3", "Streak: \(e.d.streak) days. Today: \(e.fait) of 3"))
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 1) {
                Text("Pom").font(.caption2.weight(.bold)).opacity(0.7)
                Text(e.phrase).font(.system(.headline, design: .rounded)).lineLimit(2).minimumScaleFactor(0.8).widgetAccentable()
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        case .systemMedium:
            HStack(alignment: .bottom, spacing: 6) {
                VStack(alignment: .leading, spacing: 5) {
                    Text(e.t("Ta phrase du jour", "Today’s affirmation")).font(.system(.footnote, design: .rounded).weight(.bold)).opacity(0.75)
                    Text(e.phrase).font(.system(.title3, design: .serif).weight(.medium)).lineLimit(4).minimumScaleFactor(0.75).widgetAccentable()
                    Spacer(minLength: 0)
                    Gestes(n: e.fait, clair: true)
                }
                .foregroundStyle(encre)
                .frame(maxWidth: .infinity, alignment: .leading)
                Image(pom).couleurs().frame(width: 132).padding(.bottom, -10).accessibilityHidden(true)
            }
            .accessibilityElement(children: .combine)
        default:
            ZStack(alignment: .bottomTrailing) {
                Text(e.phrase).font(.system(.subheadline, design: .rounded).weight(.bold)).lineLimit(3).minimumScaleFactor(0.8).foregroundStyle(encre).widgetAccentable()
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                Image(pom).couleurs().frame(width: 92).padding(.trailing, -8).padding(.bottom, -10).accessibilityHidden(true)
                Gestes(n: e.fait, clair: true).frame(maxWidth: .infinity, alignment: .leading)
            }
            .accessibilityElement(children: .combine)
        }
    }
}

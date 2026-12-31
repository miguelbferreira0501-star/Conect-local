// Widget do Lumbi na tela do iPhone: o Lumbi, as tarefas de hoje, a água e a ofensiva.
// Os dados vêm do app pelo App Group (group.com.hamicare.app), gravados pelo plugin HamiWidget.
import SwiftUI
import WidgetKit

struct HamiEntry: TimelineEntry {
    let date: Date
    let name: String
    let line: String
    let done: Int
    let total: Int
    let water: String
    let streak: Int
    /// Frase da tela de bloqueio: qualquer um pode ler, então não traz nada da pessoa (src/data/falasTela.ts).
    var fala: String = "Tô aqui com você."
    var juntos: Int = 1

    static let sample = HamiEntry(date: Date(), name: "Lumbi", line: "Bora cuidar de você hoje?", done: 2, total: 5, water: "1 L de 2 L", streak: 3, fala: "Tô aqui com você.", juntos: 12)
}

struct HamiProvider: TimelineProvider {
    func placeholder(in context: Context) -> HamiEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (HamiEntry) -> Void) {
        completion(read() ?? .sample)
    }

    /// Um quadro para agora e um para cada virada (5 h, 12 h e 18 h) das próximas 24 horas: a frase da tela de
    /// bloqueio muda sozinha, sem gastar atualizações. O app pede um redesenho quando algo muda de verdade.
    func getTimeline(in context: Context, completion: @escaping (Timeline<HamiEntry>) -> Void) {
        let now = Date()
        let cal = Calendar.current
        var dates = [now]
        for day in 0...1 {
            for hour in [5, 12, 18] {
                guard let base = cal.date(byAdding: .day, value: day, to: now),
                      let at = cal.date(bySettingHour: hour, minute: 0, second: 0, of: base) else { continue }
                if at > now && at < now.addingTimeInterval(86_400) { dates.append(at) }
            }
        }
        completion(Timeline(entries: dates.map { read(at: $0) ?? .sample }, policy: .atEnd))
    }

    private func read(at date: Date = Date()) -> HamiEntry? {
        guard let data = UserDefaults(suiteName: "group.com.hamicare.app")?.data(forKey: "hamiWidget"),
              let o = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] else { return nil }
        // virou o dia com o app fechado: as tarefas e a água de ontem não contam para hoje
        let saved = Date(timeIntervalSince1970: ((o["updatedAt"] as? NSNumber)?.doubleValue ?? 0) / 1000)
        let days = Calendar.current.dateComponents([.day], from: Calendar.current.startOfDay(for: saved), to: Calendar.current.startOfDay(for: date)).day ?? 0
        return HamiEntry(
            date: date,
            name: o["name"] as? String ?? "Lumbi",
            line: o["line"] as? String ?? "",
            done: days > 0 ? 0 : (o["done"] as? NSNumber)?.intValue ?? 0,
            total: (o["total"] as? NSNumber)?.intValue ?? 0,
            water: days > 0 ? "" : o["water"] as? String ?? "",
            streak: (o["streak"] as? NSNumber)?.intValue ?? 0,
            fala: fala(o["falas"] as? [String: Any], at: date),
            juntos: ((o["together"] as? NSNumber)?.intValue ?? 1) + max(0, days)
        )
    }

    /// A mesma conta do app: parte do dia + número do dia.
    private func fala(_ falas: [String: Any]?, at date: Date) -> String {
        let h = Calendar.current.component(.hour, from: date)
        let key = h >= 5 && h < 12 ? "manha" : h >= 12 && h < 18 ? "tarde" : "noite"
        guard let list = falas?[key] as? [String], !list.isEmpty else { return "Tô aqui com você." }
        let local = date.timeIntervalSince1970 + Double(TimeZone.current.secondsFromGMT(for: date))
        return list[Int(local / 86_400) % list.count]
    }
}

private let ink = Color(red: 0.23, green: 0.18, blue: 0.29)
private let cream = Color(red: 1.0, green: 0.957, blue: 0.886)

struct HamiWidgetView: View {
    var entry: HamiEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        Group {
            if family == .systemSmall {
                VStack(spacing: 4) {
                    Image("Hami").resizable().scaledToFit().frame(maxHeight: 82)
                    HStack(spacing: 6) {
                        if entry.total > 0 { Text("\(entry.done)/\(entry.total)").font(.system(size: 15, weight: .heavy)).foregroundColor(.blue) }
                        if entry.streak > 0 { Text("🔥\(entry.streak)").font(.system(size: 14, weight: .bold)) }
                    }
                }
            } else {
                HStack(spacing: 12) {
                    Image("Hami").resizable().scaledToFit().frame(width: 96)
                    VStack(alignment: .leading, spacing: 4) {
                        Text(entry.name).font(.system(size: 18, weight: .heavy)).foregroundColor(ink)
                        if !entry.line.isEmpty { Text(entry.line).font(.system(size: 13)).foregroundColor(ink.opacity(0.8)).lineLimit(2) }
                        if entry.total > 0 { Text("\(entry.done)/\(entry.total) tarefas").font(.system(size: 15, weight: .bold)).foregroundColor(.blue) }
                        HStack(spacing: 10) {
                            if !entry.water.isEmpty { Text("💧 \(entry.water)") }
                            if entry.streak > 0 { Text("🔥 \(entry.streak) \(entry.streak == 1 ? "dia" : "dias")") }
                        }
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundColor(ink.opacity(0.85))
                    }
                    Spacer(minLength: 0)
                }
            }
        }
        .hamiBackground()
    }
}

private extension View {
    @ViewBuilder
    func hamiBackground() -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(cream, for: .widget)
        } else {
            self.padding().background(cream)
        }
    }
}

/// Tela de bloqueio (iOS 16+): redondinho com a carinha, retângulo com a frase e a linha acima do relógio.
struct LumbiTelaView: View {
    var entry: HamiEntry
    @Environment(\.widgetFamily) private var family

    var body: some View {
        conteudo.telaBackground()
    }

    @ViewBuilder
    private var conteudo: some View {
        switch family {
        case .accessoryInline:
            Text("\(entry.name): \(entry.juntos) \(entry.juntos == 1 ? "dia" : "dias") com você")
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                Image("LumbiRosto").resizable().scaledToFit().padding(10)
            }
        default:
            HStack(spacing: 8) {
                Image("LumbiRosto").resizable().scaledToFit().frame(width: 44)
                VStack(alignment: .leading, spacing: 1) {
                    Text(entry.name).font(.system(size: 15, weight: .heavy, design: .rounded)).lineLimit(1)
                    Text(entry.fala).font(.system(size: 13, weight: .medium, design: .rounded)).lineLimit(2).minimumScaleFactor(0.85)
                }
                Spacer(minLength: 0)
            }
        }
    }
}

private extension View {
    /// Na tela de bloqueio o fundo é o do celular.
    @ViewBuilder
    func telaBackground() -> some View {
        if #available(iOSApplicationExtension 17.0, *) {
            self.containerBackground(for: .widget) { Color.clear }
        } else {
            self
        }
    }
}

struct HamiWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "HamiWidget", provider: HamiProvider()) { entry in
            HamiWidgetView(entry: entry)
        }
        .configurationDisplayName("Lumbi")
        .description("O Lumbi, as tarefas de hoje, a água e a ofensiva.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct LumbiTelaWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "LumbiTela", provider: HamiProvider()) { entry in
            LumbiTelaView(entry: entry)
        }
        .configurationDisplayName("Lumbi na tela de bloqueio")
        .description("Ele fica pertinho, com um recadinho que muda ao longo do dia.")
        .supportedFamilies([.accessoryRectangular, .accessoryCircular, .accessoryInline])
    }
}

@main
struct LumbiWidgets: WidgetBundle {
    var body: some Widget {
        HamiWidget()
        LumbiTelaWidget()
    }
}

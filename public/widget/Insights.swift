// InsightEdge website insights: a desktop card with live counts from insightedge.org.in,
// refreshed every 5 minutes. Reads https://www.insightedge.org.in/api/stats with the private key in ~/InsightEdge insights/stats.key.
// Double-click to refresh; right-click for more. Drag to move.
import AppKit
import CoreText

let statsURL = URL(string: "https://www.insightedge.org.in/api/stats")!
let keyFile = NSHomeDirectory() + "/InsightEdge insights/stats.key"

func hex(_ v: Int, _ a: CGFloat = 1) -> NSColor {
  NSColor(red: CGFloat((v >> 16) & 255) / 255, green: CGFloat((v >> 8) & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: a)
}
let ink = hex(0x183D2C), cream = hex(0xFCF3E3), sage = hex(0xE3EED0), cleared = hex(0xBFDED7), felt = hex(0x9D5060)

func registerFonts() {
  for f in ["Fraunces-Light", "Fraunces-LightItalic", "Outfit-Light", "Outfit-Regular"] {
    if let u = Bundle.main.url(forResource: f, withExtension: "ttf") { CTFontManagerRegisterFontsForURL(u as CFURL, .process, nil) }
  }
}
func fraunces(_ s: CGFloat, italic: Bool = false) -> NSFont {
  NSFont(name: italic ? "Fraunces-LightItalic" : "Fraunces-Light", size: s) ?? NSFont(name: italic ? "Georgia-Italic" : "Georgia", size: s)!
}
func outfit(_ s: CGFloat, light: Bool = false) -> NSFont {
  NSFont(name: light ? "Outfit-Light" : "Outfit-Regular", size: s) ?? .systemFont(ofSize: s)
}

func pretty(_ p: String) -> String {
  if p == "/" { return "Home" }
  if p == "/planner/support" { return "Support page" }
  if p.hasPrefix("/planner/m"), let n = Int(p.dropFirst(10)) { return "Planner, month \(n)" }
  if p.hasPrefix("/planner/s"), let n = Int(p.dropFirst(10)) { return "Scratch card \(n)" }
  return p.dropFirst().replacingOccurrences(of: "-", with: " ").capitalized
}

struct Stats {
  var n: [String: (Int, Int, Int)] = [:]          // key -> (today, 7 days, all time)
  var top: [(String, Int)] = []
  var updated = "", error = false, loaded = false
  func get(_ k: String) -> (Int, Int, Int) { n[k] ?? (0, 0, 0) }
}
let tableRows: [(String, String, NSColor)] = [("visit", "Visitors", felt), ("view", "Pages opened", ink),
  ("planner", "Planner QR scans", hex(0x7FA36B)), ("scratch", "Scratch card scans", hex(0x5E9C92)), ("support", "Support page", hex(0x013D5A))]

class Card: NSView {
  var s = Stats()
  let logo = Bundle.main.url(forResource: "Icon", withExtension: "svg").flatMap { NSImage(contentsOf: $0) }
  override var isFlipped: Bool { true }

  func text(_ str: String, _ font: NSFont, _ color: NSColor, at p: NSPoint, right: Bool = false, kern: CGFloat = 0) {
    let a = NSAttributedString(string: str, attributes: [.font: font, .foregroundColor: color, .kern: kern])
    var o = p
    if right { o.x -= a.size().width }
    a.draw(at: o)
  }
  func width(_ str: String, _ font: NSFont) -> CGFloat { NSAttributedString(string: str, attributes: [.font: font]).size().width }

  override func draw(_ r: NSRect) {
    let W = bounds.width, H = bounds.height, pad: CGFloat = 22
    let card = NSBezierPath(roundedRect: bounds.insetBy(dx: 0.5, dy: 0.5), xRadius: 26, yRadius: 26)
    cream.setFill(); card.fill(); ink.withAlphaComponent(0.1).setStroke(); card.lineWidth = 1; card.stroke()
    NSGraphicsContext.saveGraphicsState(); card.addClip()

    // the logo's ring and disc, large and soft, tucked into the top-right corner
    let ring = NSBezierPath(ovalIn: NSRect(x: W - 78, y: -78, width: 124, height: 124))
    ring.lineWidth = 13; cleared.withAlphaComponent(0.45).setStroke(); ring.stroke()
    sage.withAlphaComponent(0.9).setFill(); NSBezierPath(ovalIn: NSRect(x: W - 40, y: 12, width: 24, height: 24)).fill()
    NSGraphicsContext.restoreGraphicsState()

    // header
    if let logo = logo {
      let h: CGFloat = 22, w = h * logo.size.width / max(logo.size.height, 1)
      logo.draw(in: NSRect(x: pad, y: 22, width: w, height: h), from: .zero, operation: .sourceOver, fraction: 1, respectFlipped: true, hints: nil)
      text("InsightEdge", fraunces(16), ink, at: NSPoint(x: pad + w + 7, y: 21))
    } else {
      text("InsightEdge", fraunces(16), ink, at: NSPoint(x: pad, y: 21))
    }

    // hero: visitors today, on one line
    let vt = s.get("visit"), hf = fraunces(46)
    text("\(vt.0)", hf, ink, at: NSPoint(x: pad - 2, y: 48), kern: -1)
    text(vt.0 == 1 ? "visitor today" : "visitors today", fraunces(16, italic: true), felt, at: NSPoint(x: pad + width("\(vt.0)", hf) + 8, y: 76))
    text("this week", outfit(10, light: true), ink.withAlphaComponent(0.55), at: NSPoint(x: W - pad, y: 62), right: true, kern: 0.3)
    text("\(vt.1)", fraunces(22), ink, at: NSPoint(x: W - pad, y: 74), right: true)

    // numbers table
    let cols: [CGFloat] = [W - pad - 100, W - pad - 50, W - pad]
    let hy: CGFloat = 118, small = outfit(10, light: true), rh: CGFloat = 26
    for (i, h) in ["Today", "7 days", "All time"].enumerated() {
      text(h, small, ink.withAlphaComponent(0.55), at: NSPoint(x: cols[i], y: hy), right: true, kern: 0.2)
    }
    for (i, row) in tableRows.enumerated() {
      let y = hy + 20 + CGFloat(i) * rh
      if i % 2 == 0 {
        sage.withAlphaComponent(0.55).setFill()
        NSBezierPath(roundedRect: NSRect(x: pad - 8, y: y - 4, width: W - 2 * pad + 16, height: 24), xRadius: 8, yRadius: 8).fill()
      }
      row.2.setFill(); NSBezierPath(ovalIn: NSRect(x: pad, y: y + 5, width: 6, height: 6)).fill()
      text(row.1, outfit(12), ink, at: NSPoint(x: pad + 13, y: y))
      let v = s.get(row.0)
      text("\(v.0)", fraunces(15), ink, at: NSPoint(x: cols[0], y: y - 2), right: true)
      text("\(v.1)", outfit(12), ink.withAlphaComponent(0.75), at: NSPoint(x: cols[1], y: y), right: true)
      text("\(v.2)", outfit(12, light: true), ink.withAlphaComponent(0.6), at: NSPoint(x: cols[2], y: y), right: true)
    }

    // footer: top page this week and last refresh
    let fy: CGFloat = H - 30, ff = outfit(10.5, light: true)
    ink.withAlphaComponent(0.1).setFill(); NSBezierPath(rect: NSRect(x: pad, y: fy - 9, width: W - 2 * pad, height: 1)).fill()
    let foot: String
    if s.error { foot = "Can't reach the counter, retrying" }
    else if !s.loaded { foot = "Loading…" }
    else if let t = s.top.first { foot = "Top this week: \(pretty(t.0))" }
    else { foot = "insightedge.org.in" }
    text(foot, ff, ink.withAlphaComponent(0.65), at: NSPoint(x: pad, y: fy))
    if !s.updated.isEmpty {
      felt.setFill(); NSBezierPath(ovalIn: NSRect(x: W - pad - width(s.updated, ff) - 10, y: fy + 5, width: 5, height: 5)).fill()
      text(s.updated, ff, ink.withAlphaComponent(0.5), at: NSPoint(x: W - pad, y: fy), right: true)
    }
  }

  override func mouseUp(with e: NSEvent) { if e.clickCount == 2 { (NSApp.delegate as? App)?.refresh() } }
  override func menu(for e: NSEvent) -> NSMenu? {
    let m = NSMenu()
    m.addItem(withTitle: "Refresh now", action: #selector(App.refreshAction), keyEquivalent: "")
    m.addItem(withTitle: "Open insightedge.org.in", action: #selector(App.openSite), keyEquivalent: "")
    m.addItem(.separator())
    m.addItem(withTitle: "Quit InsightEdge Insights", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "")
    return m
  }
}

class App: NSObject, NSApplicationDelegate {
  var win: NSWindow!
  let card = Card(frame: NSRect(x: 0, y: 0, width: 300, height: 300))

  func applicationDidFinishLaunching(_ n: Notification) {
    registerFonts()
    let W = card.frame.width, H = card.frame.height
    let vf = NSScreen.main!.visibleFrame
    win = NSWindow(contentRect: NSRect(x: vf.maxX - W - 24, y: vf.minY + 260, width: W, height: H), styleMask: .borderless, backing: .buffered, defer: false)
    win.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.desktopIconWindow)) + 1)
    win.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
    win.isOpaque = false; win.backgroundColor = .clear; win.hasShadow = true
    win.isMovableByWindowBackground = true
    if let s = UserDefaults.standard.string(forKey: "origin") { win.setFrameOrigin(NSPointFromString(s)) }
    NotificationCenter.default.addObserver(forName: NSWindow.didMoveNotification, object: win, queue: nil) { [weak self] _ in
      if let o = self?.win.frame.origin { UserDefaults.standard.set(NSStringFromPoint(o), forKey: "origin") }
    }
    win.contentView = card
    win.orderFront(nil)
    refresh()
    Timer.scheduledTimer(withTimeInterval: 300, repeats: true) { [weak self] _ in self?.refresh() }
  }

  @objc func refreshAction() { refresh() }
  @objc func openSite() { NSWorkspace.shared.open(URL(string: "https://insightedge.org.in")!) }

  func refresh() {
    let key = ((try? String(contentsOfFile: keyFile, encoding: .utf8)) ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    var req = URLRequest(url: statsURL, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 20)
    req.setValue(key, forHTTPHeaderField: "x-stats-key")
    URLSession.shared.dataTask(with: req) { data, resp, _ in
      let ok = (resp as? HTTPURLResponse)?.statusCode == 200
      let j = ok ? (data.flatMap { try? JSONSerialization.jsonObject(with: $0) } as? [String: Any]) : nil
      DispatchQueue.main.async {
        var s = self.card.s
        guard let j = j else { s.error = true; self.card.s = s; self.card.needsDisplay = true; return }
        func v(_ k: String) -> (Int, Int, Int) {
          let d = j[k] as? [String: Any]
          return ((d?["today"] as? Int) ?? 0, (d?["week"] as? Int) ?? 0, (d?["total"] as? Int) ?? 0)
        }
        for k in ["visit", "view", "planner", "scratch", "support"] { s.n[k] = v(k) }
        s.top = ((j["top"] as? [[String: Any]]) ?? []).map { d in ((d["page"] as? String) ?? "", (d["n"] as? Int) ?? 0) }
        let f = DateFormatter(); f.dateFormat = "h:mm a"; s.updated = f.string(from: Date())
        s.error = false; s.loaded = true
        self.card.s = s; self.card.needsDisplay = true
      }
    }.resume()
  }
}

let app = NSApplication.shared
let delegate = App()
app.delegate = delegate
app.setActivationPolicy(.accessory)
app.run()

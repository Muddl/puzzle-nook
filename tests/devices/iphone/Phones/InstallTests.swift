// Adding the app to the Home Screen on Apple's own iPhone software, and looking at the icon that comes out.
// When an iPhone can't find an icon it draws a letter on a plain tile, so the picture itself is compared with ours.
import UIKit
import XCTest

final class InstallTests: InstallSteps {
  func testFromSafari() {
    fromSafari(setting("SITE"), name: "Puzzles", picture: "safari")
    XCTAssertLessThan(difference("Puzzles"), 0.15, "That isn't our icon")
  }

  func testTheWayChromeDoes() {
    install(setting("CHROME_SITE"), "Chrome", asFirefox: false)
    XCTAssertLessThan(difference("Chrome"), 0.15, "That isn't our icon")
  }

  func testTheWayFirefoxDoes() {
    install(setting("SITE"), "Firefox")
    XCTAssertLessThan(difference("Firefox"), 0.15, "That isn't our icon")
  }

  // The same site with every icon missing, to be sure this would notice a letter on a plain tile.
  func testAMissingIconIsNoticed() {
    install(setting("BARE_SITE"), "Without", asFirefox: false)
    XCTAssertGreaterThan(difference("Without"), 0.15, "This can't tell a missing icon from ours")
  }

  func install(_ site: String, _ name: String, asFirefox: Bool = true) {
    let browser = XCUIApplication()
    browser.launchEnvironment = asFirefox ? ["SITE": site, "NAME": name] : ["SITE": site]
    for go in 1...8 {
      browser.launch()
      let share = browser.buttons["Share this page"]
      XCTAssert(share.waitForExistence(timeout: 30))
      expectation(for: NSPredicate(format: "isEnabled == true"), evaluatedWith: share)
      waitForExpectations(timeout: 120)
      share.tap()
      if add(from: browser, name: name, picture: name) { return }
      print("STEP the iPhone's own sheet came up empty or not at all, try \(go)") // the simulator does this now and then
    }
    lost(browser, "No Add button in eight tries")
  }

  // How far the icon on the Home Screen is from ours: 0 is the same, 1 is as different as can be.
  func difference(_ name: String) -> Double {
    let icon = home.icons[name].firstMatch, screen = XCUIScreen.main.screenshot().image, side = icon.frame.width
    let ours = UIImage(contentsOfFile: Bundle(for: Self.self).path(forResource: "apple-touch-icon", ofType: "png")!)!
    let there = colors(screen, CGRect(x: icon.frame.minX, y: icon.frame.minY, width: side, height: side))
    let here = colors(ours, CGRect(origin: .zero, size: ours.size))
    var apart = 0.0
    for (one, other) in zip(there, here) { apart += abs(Double(one) - Double(other)) / 255 }
    apart /= Double(here.count)
    print("STEP \(name) is \(String(format: "%.3f", apart)) away from our icon")
    return apart
  }
  func colors(_ image: UIImage, _ part: CGRect) -> [UInt8] { // the middle, as 12 by 12 dots, without the rounded corners
    let inside = part.insetBy(dx: part.width * 0.18, dy: part.height * 0.18), dots = 12, scale = image.scale
    let cut = image.cgImage!.cropping(to: CGRect(x: inside.minX * scale, y: inside.minY * scale, width: inside.width * scale, height: inside.height * scale))!
    var bytes = [UInt8](repeating: 0, count: dots * dots * 4)
    bytes.withUnsafeMutableBytes { room in
      let pen = CGContext(data: room.baseAddress, width: dots, height: dots, bitsPerComponent: 8, bytesPerRow: dots * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
      pen.interpolationQuality = .high
      pen.draw(cut, in: CGRect(x: 0, y: 0, width: dots, height: dots))
    }
    var colors: [UInt8] = []
    for (place, value) in bytes.enumerated() where place % 4 != 3 { colors.append(value) }
    return colors
  }
}

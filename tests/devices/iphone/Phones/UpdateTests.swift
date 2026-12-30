// Going from one release to the next in the app on the Home Screen, on Apple's own iPhone software.
// RELEASES is the site from three-releases.mjs, whose home page says which release it is. Opening /publish/second there puts that one online.
import XCTest

final class UpdateTests: InstallSteps {
  let app = XCUIApplication(bundleIdentifier: "com.apple.webapp") // what iPhones open Home Screen websites in

  func testANewVersionInTheApp() {
    fromSafari(setting("RELEASES"), name: "Releases", picture: "releases")
    openFromHome()
    // Not with tap(), which takes a Continue for the keyboard's tip while it looks, and puts it away.
    guard let welcome = find(app, ["Continue"], wait: 60) else { return lost(app, "The welcome didn't come up") }
    welcome.tap()
    tap(app, "Let’s play")
    see("This is the first release")
    sleep(20) // the whole release is saved in the background

    // Left open while they do something else, as people do.
    publish("second")
    openFromHome()
    see("A new version is ready")
    see("This is the first release")
    picture("update-ready")
    tap(app, "Update")
    see("This is the second release")
    sleep(5)
    XCTAssertFalse(words("A new version is ready").exists, "It still says there's a new one")
    picture("update-done")

    // Closed, and opened again after a release. The first time is usually still the one before, and says so.
    app.terminate()
    publish("third")
    openFromHome()
    // Now and then the iPhone loads the page twice as it opens the app, and the second time is the new one already.
    if words("This is the third release").waitForExistence(timeout: 15) {
      print("STEP it came up as the third release straight away")
    } else {
      see("This is the second release")
      see("A new version is ready")
    }
    picture("update-ready-after-closing")
    // Left alone, it's simply there the next time.
    app.terminate()
    openFromHome()
    see("This is the third release")
    sleep(5)
    XCTAssertFalse(words("A new version is ready").exists, "It still says there's a new one")
    picture("update-left-alone")
  }

  func words(_ some: String) -> XCUIElement { app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", some)).firstMatch }
  func see(_ some: String) {
    if !words(some).waitForExistence(timeout: 90) { return lost(app, "Never saw “\(some)”") }
    print("STEP saw \(some)")
  }
  func publish(_ which: String) { // by opening an address in Safari, so the app is also really left
    XCUIDevice.shared.system.open(URL(string: setting("RELEASES") + "publish/" + which)!)
    let done = safari.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "The \(which) release is online")).firstMatch
    if !done.waitForExistence(timeout: 60) { return lost(safari, "Safari didn't open the page that publishes") }
    print("STEP published the \(which) release")
  }
  func openFromHome() {
    XCUIDevice.shared.press(.home)
    sleep(2)
    let icon = home.icons["Releases"].firstMatch
    for _ in 0..<4 where !(icon.waitForExistence(timeout: 4) && icon.isHittable) { home.swipeLeft() }
    if !icon.isHittable { return lost(home, "The app isn't on the Home Screen") }
    sleep(2) // a tap while the pages are still sliding does nothing
    icon.tap()
    if !app.wait(for: .runningForeground, timeout: 15) { icon.tap() }
    XCTAssert(app.wait(for: .runningForeground, timeout: 30), "The app didn't open")
    print("STEP opened the app")
  }
}

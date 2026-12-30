// Putting the app on the Home Screen from Safari, and from any share list. For every check that starts with that.
import XCTest

class InstallSteps: Phone {
  func fromSafari(_ site: String, name: String, picture called: String) {
    XCUIDevice.shared.system.open(URL(string: site)!)
    XCTAssert(safari.wait(for: .runningForeground, timeout: 60), "Safari didn't open")
    if find(safari, ["Not now"], wait: 90) == nil { XCUIDevice.shared.system.open(URL(string: site)!) } // a new phone's first page can take very long
    if find(safari, ["Not now"], wait: 90) == nil { return lost(safari, "The page didn't load") }
    sleep(6)
    putTipsAway(safari)
    picture(called + "-steps") // our arrow should point at Safari's button
    if find(safari, ["Share", "ShareButton"], wait: 3) == nil { tap(safari, "MoreMenuButton", "More", "Page Menu") }
    tap(safari, "Share", "ShareButton")
    if !add(from: safari, name: name, picture: called) { return lost(safari, "No Add button") }
  }

  // From the open share sheet to the Home Screen.
  @discardableResult func add(from app: XCUIApplication, name: String, picture called: String) -> Bool { // false if there was no Add button to press
    sleep(3) // a tap while the list is still sliding in misses
    picture(called + "-share")
    // It may be at the end of the bottom row, under View More, which a new phone calls just More, as it does another at the end of the row of apps.
    // The first tap can be lost while the list is still filling up.
    let more = app.cells.matching(NSPredicate(format: "identifier == 'actionGroupCell' AND label IN {'More', 'View More'}")).firstMatch
    for _ in 1...3 where find(app, ["Add to Home Screen"], wait: 5) == nil && ready(more, false) {
      print("STEP it may be under \(more.label)")
      more.tap()
      sleep(2)
    }
    for _ in 0..<3 where find(app, ["Add to Home Screen"], wait: 3) == nil { app.swipeUp() }
    sleep(2)
    guard find(app, ["Add to Home Screen"], wait: 10) != nil else { return false } // now and then the list doesn't open at all, so ask for it again
    tap(app, "Add to Home Screen")
    let until = Date().addingTimeInterval(30)
    while find(app, ["Add"], wait: 2, enabled: true) == nil { // it stays gray on an empty sheet, which may then close by itself
      if Date() > until { return false }
      sleep(1)
    }
    sleep(6) // it needs a moment to fetch the icon
    picture(called + "-add")
    guard find(app, ["Add"], wait: 2, enabled: true) != nil else { return false }
    for _ in 1...3 { // a tap can go to a tip that is just coming up
      putTipsAway(app)
      guard let button = find(app, ["Add"], wait: 2, enabled: true) else { break }
      button.tap()
      print("STEP tapped Add")
      if app.buttons["Add"].firstMatch.waitForNonExistence(timeout: 20) { break }
    }
    XCTAssert(!app.buttons["Add"].firstMatch.exists, "Add didn't add it")
    sleep(3)
    XCUIDevice.shared.press(.home)
    let icon = home.icons[name].firstMatch
    for _ in 0..<4 where !(icon.waitForExistence(timeout: 4) && icon.isHittable) { home.swipeLeft() }
    if !icon.isHittable { lost(home, "\(name) isn't on the Home Screen") }
    picture(called + "-home")
    return true
  }
}

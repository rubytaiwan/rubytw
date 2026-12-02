import { Controller } from "@hotwired/stimulus"

const SCROLL_SETTLE_FRAMES = 5
const SCROLL_MIN_MS = 150
const SCROLL_MAX_MS = 3000

export default class extends Controller {
  static targets = ["wrapper", "button"]
  static values = {
    collapsedText: String,
    expandedText: String,
    scrollOnCollapse: Boolean,
    scrollOffset: { type: Number, default: 57 },
  }

  toggle() {
    if (this.scrolling) return

    const expanding = !this.wrapperTarget.classList.contains("more--visible")

    if (expanding || !this.scrollOnCollapseValue) {
      this.setExpanded(expanding)
      return
    }

    // 先捲回區塊開頭再收合：收合會讓內容瞬間變短，若先收合，
    // 瀏覽器會把畫面擠到頁尾，捲動就變成從底部開始。
    this.scrolling = true
    this.scrollToSection(() => {
      this.setExpanded(false)
      this.scrolling = false
    })
  }

  setExpanded(expanded) {
    this.wrapperTarget.classList.toggle("more--visible", expanded)

    if (this.hasButtonTarget && this.hasExpandedTextValue) {
      this.buttonTarget.textContent = expanded
        ? this.expandedTextValue
        : this.collapsedTextValue
    }
  }

  scrollToSection(done) {
    const top =
      this.element.getBoundingClientRect().top +
      window.scrollY -
      this.scrollOffsetValue

    window.scrollTo({ top, behavior: "smooth" })

    const started = performance.now()
    let lastY = window.scrollY
    let idleFrames = 0

    // 捲動結束的判定：抵達目標、或位置連續數幀不再變動（使用者中途自行捲動
    // 會讓瀏覽器取消平滑捲動），最長不超過 SCROLL_MAX_MS。
    const settle = () => {
      const elapsed = performance.now() - started
      const y = window.scrollY

      if (Math.abs(y - top) <= 2 || elapsed > SCROLL_MAX_MS) return done()

      idleFrames = y === lastY ? idleFrames + 1 : 0
      lastY = y

      if (elapsed > SCROLL_MIN_MS && idleFrames >= SCROLL_SETTLE_FRAMES) {
        return done()
      }

      requestAnimationFrame(settle)
    }

    requestAnimationFrame(settle)
  }
}

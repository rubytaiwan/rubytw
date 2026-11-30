import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["wrapper", "button"]
  static values = {
    collapsedText: String,
    expandedText: String,
    scrollOnCollapse: Boolean,
    scrollOffset: { type: Number, default: 57 },
  }

  toggle() {
    const expanded = this.wrapperTarget.classList.toggle("more--visible")

    if (this.hasButtonTarget && this.hasExpandedTextValue) {
      this.buttonTarget.textContent = expanded
        ? this.expandedTextValue
        : this.collapsedTextValue
    }

    // 收合時列表會大幅縮短，把畫面帶回區塊開頭避免停在不相干的位置
    if (!expanded && this.scrollOnCollapseValue) this.scrollToSection()
  }

  scrollToSection() {
    const top =
      this.element.getBoundingClientRect().top +
      window.scrollY -
      this.scrollOffsetValue
    window.scrollTo({ top, behavior: "smooth" })
  }
}

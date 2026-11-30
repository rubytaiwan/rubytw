import { Controller } from "@hotwired/stimulus"

const IDLE = "idle"
const OPEN = "open"
const CLOSING = "closing"
const TRANSITION_DURATION = 300

export default class extends Controller {
  static targets = ["dialog"]
  static values = { history: { type: Boolean, default: true } }

  connect() {
    this.forceClose()
    this.state = IDLE
    window.addEventListener("popstate", this.onPopstate)
  }

  disconnect() {
    window.removeEventListener("popstate", this.onPopstate)
    this.forceClose()
  }

  open(event) {
    if (this.state !== IDLE) return

    const index = event?.params?.index ?? 0
    this.activeDialog = this.dialogTargets[index]
    if (!this.activeDialog) return

    this.activeDialog.style.display = "block"
    document.body.classList.add("modal-open")
    this.addBackdrop()
    requestAnimationFrame(() => this.activeDialog.classList.add("in"))
    this.state = OPEN
  }

  close() {
    if (this.state !== OPEN) return
    this.state = CLOSING

    const dialog = this.activeDialog
    dialog.classList.remove("in")
    this.removeBackdrop()

    setTimeout(() => {
      dialog.style.display = "none"
      document.body.classList.remove("modal-open")
      this.state = IDLE
      if (this.historyValue) history.back()
    }, TRANSITION_DURATION)
  }

  closeOnOverlay(event) {
    if (event.target === this.activeDialog) this.close()
  }

  onPopstate = () => {
    if (this.state === OPEN) this.forceClose()
  }

  forceClose() {
    this.dialogTargets.forEach((dialog) => {
      dialog.classList.remove("in")
      dialog.style.display = "none"
    })
    document.body.classList.remove("modal-open")
    this.removeBackdrop()
    this.activeDialog = null
    this.state = IDLE
  }

  addBackdrop() {
    this.removeBackdrop()
    this.backdrop = document.createElement("div")
    this.backdrop.className = "modal-backdrop fade in"
    this.backdrop.addEventListener("click", () => this.close())
    document.body.appendChild(this.backdrop)
  }

  removeBackdrop() {
    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove())
    this.backdrop = null
  }
}

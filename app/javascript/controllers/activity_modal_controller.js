import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["sheet", "activity", "category", "faaSpec", "projectSpec", "description"]

  open(event) {
    const el = event.currentTarget

    this.activityTarget.textContent = el.dataset.activityCode || ""
    this.categoryTarget.textContent = el.dataset.category || ""
    this.faaSpecTarget.textContent = el.dataset.faaSpec || ""
    this.projectSpecTarget.textContent = el.dataset.projectSpec || ""
    this.descriptionTarget.textContent = el.dataset.activityDescription || ""

    this.sheetTarget.classList.add("is-open")
    this.sheetTarget.setAttribute("aria-hidden", "false")
    document.body.classList.add("has-sheet")

    const panel = this.sheetTarget.querySelector(".sheet__panel")
    panel?.focus()
  }

  close() {
    this.sheetTarget.classList.remove("is-open")
    this.sheetTarget.setAttribute("aria-hidden", "true")
    document.body.classList.remove("has-sheet")
  }

  closeOnEscape(event) {
    if (event.key === "Escape") this.close()
  }
}

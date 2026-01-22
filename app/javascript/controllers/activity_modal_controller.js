import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["dialog", "activity", "category", "faaSpec", "projectSpec", "description"]

  open(event) {
    const el = event.currentTarget

    this.activityTarget.textContent = el.dataset.activityCode || ""
    this.categoryTarget.textContent = el.dataset.category || ""
    this.faaSpecTarget.textContent = el.dataset.faaSpec || ""
    this.projectSpecTarget.textContent = el.dataset.projectSpec || ""
    this.descriptionTarget.textContent = el.dataset.activityDescription || ""

    this.dialogTarget.showModal()
  }

  close() {
    this.dialogTarget.close()
  }

  closeOnBackdrop(event) {
    // Close when clicking outside the dialog content
    if (event.target === this.dialogTarget) this.close()
  }
}

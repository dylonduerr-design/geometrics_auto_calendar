import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  submit() {
    // Submit the nearest form (supports GET filters)
    const form = this.element.closest("form")
    if (!form) return

    form.requestSubmit()
  }

  selectAllCategories(event) {
    event?.preventDefault()
    this.setAllCategoryCheckboxes(true)
    this.submit()
  }

  deselectAllCategories(event) {
    event?.preventDefault()
    this.setAllCategoryCheckboxes(false)
    this.submit()
  }

  setAllCategoryCheckboxes(checked) {
    const form = this.element.closest("form")
    if (!form) return

    const boxes = form.querySelectorAll('input[type="checkbox"][name="categories[]"]')
    boxes.forEach((box) => {
      box.checked = checked
    })
  }

  selectAllPhases(event) {
    event?.preventDefault()
    this.setAllPhaseCheckboxes(true)
    this.submit()
  }

  deselectAllPhases(event) {
    event?.preventDefault()
    this.setAllPhaseCheckboxes(false)
    this.submit()
  }

  setAllPhaseCheckboxes(checked) {
    const form = this.element.closest("form")
    if (!form) return

    const boxes = form.querySelectorAll('input[type="checkbox"][name="phases[]"]')
    boxes.forEach((box) => {
      box.checked = checked
    })
  }
}

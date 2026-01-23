import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  connect() {
    this.refresh = this.refresh.bind(this)
    this.refresh()
    window.addEventListener("resize", this.refresh, { passive: true })
  }

  disconnect() {
    window.removeEventListener("resize", this.refresh)
  }

  refresh() {
    const bars = this.element.querySelectorAll(".bar")
    bars.forEach((bar) => {
      // Ensure measurement is based on the text being inside the bar
      bar.classList.remove("bar--label-outside")
      const needsOutside = bar.scrollWidth > bar.clientWidth
      bar.classList.toggle("bar--label-outside", needsOutside)
    })
  }
}

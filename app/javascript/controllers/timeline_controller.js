import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["lineStart", "lineEnd"]

  connect() {
    this.activeElement = null
    this.dayHeadersByIndex = new Map()
    this.highlighted = { start: null, end: null }
    this.onScrollOrResize = this.onScrollOrResize.bind(this)

    this.element.querySelectorAll("[data-timeline-day-index]").forEach((el) => {
      const idx = Number(el.dataset.timelineDayIndex)
      if (!Number.isNaN(idx)) this.dayHeadersByIndex.set(idx, el)
    })
  }

  show(event) {
    const el = event.currentTarget
    this.activeElement = el
    this.updateLines()

    this.element.addEventListener("scroll", this.onScrollOrResize, { passive: true })
    window.addEventListener("resize", this.onScrollOrResize, { passive: true })
  }

  hide() {
    this.activeElement = null
    this.lineStartTarget.style.opacity = "0"
    this.lineEndTarget.style.opacity = "0"

    this.clearHighlights()

    this.element.removeEventListener("scroll", this.onScrollOrResize)
    window.removeEventListener("resize", this.onScrollOrResize)
  }

  onScrollOrResize() {
    if (!this.activeElement) return
    this.updateLines()
  }

  updateLines() {
    if (!this.activeElement) return

    const containerRect = this.element.getBoundingClientRect()
    const startIndex = Number(this.activeElement.dataset.timelineStartIndex)
    const endIndex = Number(this.activeElement.dataset.timelineEndIndex)

    const startHeader = this.dayHeadersByIndex.get(startIndex)
    const endHeader = this.dayHeadersByIndex.get(endIndex)

    if (startHeader && endHeader) {
      const startRect = startHeader.getBoundingClientRect()
      const endRect = endHeader.getBoundingClientRect()

      const left = startRect.left - containerRect.left
      const right = endRect.right - containerRect.left

      this.lineStartTarget.style.left = `${Math.max(0, left)}px`
      this.lineEndTarget.style.left = `${Math.max(0, right)}px`
      this.applyHighlights(startHeader, endHeader)
    } else {
      const barRect = this.activeElement.getBoundingClientRect()
      const left = barRect.left - containerRect.left
      const right = barRect.right - containerRect.left

      this.lineStartTarget.style.left = `${Math.max(0, left)}px`
      this.lineEndTarget.style.left = `${Math.max(0, right)}px`
      this.clearHighlights()
    }

    this.lineStartTarget.style.opacity = "1"
    this.lineEndTarget.style.opacity = "1"
  }

  clearHighlights() {
    if (this.highlighted.start) this.highlighted.start.classList.remove("is-hover-start")
    if (this.highlighted.end) this.highlighted.end.classList.remove("is-hover-end")
    this.highlighted = { start: null, end: null }
  }

  applyHighlights(startHeader, endHeader) {
    if (this.highlighted.start !== startHeader || this.highlighted.end !== endHeader) {
      this.clearHighlights()
      startHeader.classList.add("is-hover-start")
      endHeader.classList.add("is-hover-end")
      this.highlighted = { start: startHeader, end: endHeader }
    }
  }
}

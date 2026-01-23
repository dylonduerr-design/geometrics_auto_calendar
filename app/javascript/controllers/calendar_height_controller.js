import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
	static values = {
		min: Number,
		bottomPadding: Number,
	}

	connect() {
		this.recompute = this.recompute.bind(this)
		this.recompute()
		window.addEventListener("resize", this.recompute)
	}

	disconnect() {
		window.removeEventListener("resize", this.recompute)
	}

	recompute() {
		const rect = this.element.getBoundingClientRect()
		const bottomPadding = this.hasBottomPaddingValue ? this.bottomPaddingValue : 14
		const min = this.hasMinValue ? this.minValue : 320

		// Height left in the viewport for the calendar element.
		const available = window.innerHeight - rect.top - bottomPadding
		this.element.style.height = `${Math.max(min, available)}px`
	}
}

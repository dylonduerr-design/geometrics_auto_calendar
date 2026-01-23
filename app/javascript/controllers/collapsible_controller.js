import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
	static targets = ["body", "toggle"]
	static values = { collapsed: Boolean }

	connect() {
		this.apply()
	}

	toggle(event) {
		event?.preventDefault()
		this.collapsedValue = !this.collapsedValue
		this.apply()
	}

	apply() {
		this.element.classList.toggle("is-collapsed", this.collapsedValue)
		if (this.hasBodyTarget) {
			this.bodyTarget.hidden = this.collapsedValue
		}
		if (this.hasToggleTarget) {
			this.toggleTarget.setAttribute("aria-expanded", this.collapsedValue ? "false" : "true")
		}
	}
}

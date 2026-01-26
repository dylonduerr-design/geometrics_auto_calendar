import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
	static targets = ["body", "toggle"]
	static values = { collapsed: Boolean, storageKey: String }

	connect() {
		this.restoreCollapsedState()
		this.apply()
	}

	restoreCollapsedState() {
		if (!this.hasStorageKeyValue) return

		try {
			const raw = window.localStorage.getItem(this.storageKeyName())
			if (raw === null) return
			this.collapsedValue = raw === "true"
		} catch {
			// ignore storage errors (private mode, disabled storage, etc)
		}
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
		this.persistCollapsedState()
	}

	persistCollapsedState() {
		if (!this.hasStorageKeyValue) return

		try {
			window.localStorage.setItem(this.storageKeyName(), String(this.collapsedValue))
		} catch {
			// ignore storage errors
		}
	}

	storageKeyName() {
		return `collapsible:${this.storageKeyValue}`
	}
}

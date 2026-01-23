import { Controller } from "@hotwired/stimulus"

const STORAGE_KEY = "auto_calendar_theme"

export default class extends Controller {
	static targets = ["toggle"]

	connect() {
		this.apply(this.initialTheme())
	}

	toggle() {
		const next = this.currentTheme() === "dark" ? "light" : "dark"
		this.apply(next)
		localStorage.setItem(STORAGE_KEY, next)
	}

	initialTheme() {
		const saved = localStorage.getItem(STORAGE_KEY)
		if (saved === "dark" || saved === "light") return saved
		return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light"
	}

	currentTheme() {
		return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
	}

	apply(theme) {
		document.documentElement.dataset.theme = theme
		if (this.hasToggleTarget) {
			this.toggleTarget.setAttribute("aria-pressed", theme === "dark" ? "true" : "false")
		}
	}
}

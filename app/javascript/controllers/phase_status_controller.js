import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
	static targets = ["countdown"]
	static values = { nextStart: String }

	connect() {
		this.update = this.update.bind(this)
		this.update()
		this.timer = window.setInterval(this.update, 60 * 1000)
	}

	disconnect() {
		if (this.timer) window.clearInterval(this.timer)
	}

	update() {
		if (!this.hasCountdownTarget) return
		if (!this.hasNextStartValue || !this.nextStartValue) {
			this.countdownTarget.textContent = ""
			return
		}

		const target = new Date(this.nextStartValue)
		if (Number.isNaN(target.getTime())) {
			this.countdownTarget.textContent = ""
			return
		}

		const now = new Date()
		let ms = target.getTime() - now.getTime()

		if (ms <= 0) {
			this.countdownTarget.textContent = "0h"
			return
		}

		const totalHours = Math.floor(ms / (1000 * 60 * 60))
		const days = Math.floor(totalHours / 24)
		const hours = totalHours % 24

		if (days > 0) {
			this.countdownTarget.textContent = `in ${days}d ${hours}h`
		} else {
			this.countdownTarget.textContent = `in ${hours}h`
		}
	}
}

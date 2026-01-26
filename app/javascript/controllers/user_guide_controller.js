import { Controller } from "@hotwired/stimulus"

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function safeShowModal(dialog) {
  if (!dialog) return

  // IMPORTANT: do NOT use showModal() here.
  // A modal <dialog> makes the rest of the page inert, which would prevent
  // the user from clicking the highlighted UI during the tutorial.
  if (typeof dialog.show === "function") {
    if (!dialog.open) dialog.show()
    return
  }

  dialog.setAttribute("open", "")
}

function safeCloseDialog(dialog) {
  if (!dialog) return
  if (typeof dialog.close === "function") {
    if (dialog.open) dialog.close()
    return
  }

  dialog.removeAttribute("open")
}

export default class extends Controller {
  static targets = [
    "dialog",
    "stepTitle",
    "stepCounter",
    "stepText",
    "overlay",
    "shadeTop",
    "shadeLeft",
    "shadeRight",
    "shadeBottom",
    "spotlight",
  ]

  connect() {
    this.state = this.loadRuntimeState() || this.defaultState()

    this.boundCapture = this.handleEventCapture.bind(this)
    this.boundUpdate = this.updateOverlay.bind(this)

    document.addEventListener("click", this.boundCapture, true)
    document.addEventListener("change", this.boundCapture, true)
    document.addEventListener("keydown", this.boundCapture, true)
    window.addEventListener("resize", this.boundUpdate)
    window.addEventListener("scroll", this.boundUpdate, true)

    // Resume only while the tutorial is actively running (runtime-only, not persisted).
    if (this.state.running) {
      this.open()
      this.showStep(this.state.stepIndex)
    }
  }

  disconnect() {
    document.removeEventListener("click", this.boundCapture, true)
    document.removeEventListener("change", this.boundCapture, true)
    document.removeEventListener("keydown", this.boundCapture, true)
    window.removeEventListener("resize", this.boundUpdate)
    window.removeEventListener("scroll", this.boundUpdate, true)
  }

  start() {
    // Always start fresh from the beginning when the user clicks USER GUIDE.
    this.state = this.defaultState()
    this.state.running = true
    this.saveRuntimeState(this.state)

    this.open()
    this.showStep(0)
  }

  close() {
    this.state.running = false
    this.saveRuntimeState(this.state)

    this.hideOverlay()
    safeCloseDialog(this.dialogTarget)
  }

  back() {
    if (!this.state.running) return

    const nextIndex = clamp(this.state.stepIndex - 1, 0, this.steps.length - 1)
    this.state.stepIndex = nextIndex
    this.saveRuntimeState(this.state)
    this.showStep(nextIndex)
  }

  skip() {
    if (!this.state.running) return
    this.advance()
  }

  restart() {
    this.state = this.defaultState()
    this.state.running = true
    this.saveRuntimeState(this.state)

    this.open()
    this.showStep(this.state.stepIndex)
  }

  loadRuntimeState() {
    return window.__autoCalendarUserGuideState || null
  }

  saveRuntimeState(state) {
    window.__autoCalendarUserGuideState = state
  }

  open() {
    safeShowModal(this.dialogTarget)
    this.showOverlay()
  }

  defaultState() {
    return {
      running: false,
      completed: false,
      stepIndex: 0,
      flags: {
        startWeekChanged: false,
        endWeekChanged: false,
      },
    }
  }

  get steps() {
    return [
      {
        id: "theme",
        title: "Switch themes",
        text: "Use the theme button in the top right to toggle dark/light mode.",
        selector: '[data-theme-target="toggle"]',
      },
      {
        id: "weeks",
        title: "Pick your date range",
        text: "Use Start week and End week to set the visible date range.",
        selectors: ["#start_week", "#end_week"],
      },
      {
        id: "expand_categories",
        title: "Open spec categories",
        text: "Click the chevrons to expand Spec and Phase categories.",
        selectors: [
          '.schedule-card--specs [data-collapsible-target="toggle"]',
          '.schedule-card--phases [data-collapsible-target="toggle"]',
        ],
      },
      {
        id: "toggle_category",
        title: "Toggle a category",
        text: "Click a circle next to any category to show/hide those items in the calendar.",
        selector: ".schedule-card--specs .filter__toggle",
        ensureExpandedSelector: ".schedule-card--specs",
      },
      {
        id: "toggle_phase",
        title: "Toggle a phase",
        text: "Works the same way with the Phase categories too.",
        selector: ".schedule-card--phases .filter__toggle",
        ensureExpandedSelector: ".schedule-card--phases",
      },
      {
        id: "zoom_phase",
        title: "Zoom to a phase",
        text: "Click the phase badge to automatically zoom the date range to only that phase.",
        selector: ".schedule-card--phases .phase-pill",
        ensureExpandedSelector: ".schedule-card--phases",
      },
      {
        id: "open_item",
        title: "Open an item",
        text: "Hover your mouse over an item to highlight the start and end days. Click on an item to see more details.",
        selector: ".calendar .bar[role=\"button\"]",
      },
      {
        id: "confirm_panel",
        title: "Details panel",
        text: "That's it! Ignore the spec items within the categories for now — that data hasn't been entered yet. Everything else is good to go!",
        selector: ".sheet.is-open .sheet__panel",
      },
    ]
  }

  currentStep() {
    const idx = clamp(this.state.stepIndex, 0, this.steps.length - 1)
    return this.steps[idx]
  }

  showStep(index) {
    const stepIndex = clamp(index, 0, this.steps.length - 1)
    this.state.stepIndex = stepIndex
    this.saveRuntimeState(this.state)

    const step = this.steps[stepIndex]

    const dockInCorner = stepIndex >= 1
    this.dialogTarget.classList.toggle("user-guide-modal--corner", dockInCorner)

    if (this.hasStepTitleTarget) this.stepTitleTarget.textContent = "User guide"
    if (this.hasStepCounterTarget) {
      this.stepCounterTarget.textContent = `Step ${stepIndex + 1} of ${this.steps.length}`
    }
    if (this.hasStepTextTarget) {
      this.stepTextTarget.textContent = step.text
    }

    if (step.ensureExpandedSelector) this.ensureExpanded(step.ensureExpandedSelector)

    this.showOverlay()
    this.updateOverlay()
  }

  ensureExpanded(cardSelector) {
    const card = document.querySelector(cardSelector)
    if (!card) return

    const toggle = card.querySelector('[data-collapsible-target="toggle"]')
    if (!toggle) return

    const expanded = toggle.getAttribute("aria-expanded") === "true"
    if (!expanded) toggle.click()
  }

  showOverlay() {
    if (!this.hasOverlayTarget) return
    this.overlayTarget.hidden = false
    this.overlayTarget.classList.add("is-active")
  }

  hideOverlay() {
    if (!this.hasOverlayTarget) return
    this.overlayTarget.classList.remove("is-active")
    this.overlayTarget.hidden = true
  }

  updateOverlay() {
    if (!this.state.running) return
    if (!this.hasOverlayTarget) return

    const step = this.currentStep()
    const rect = this.resolveHighlightRect(step)

    if (!rect) {
      this.hideOverlay()
      return
    }

    const padding = 10
    const top = clamp(rect.top - padding, 0, window.innerHeight)
    const left = clamp(rect.left - padding, 0, window.innerWidth)
    const right = clamp(rect.right + padding, 0, window.innerWidth)
    const bottom = clamp(rect.bottom + padding, 0, window.innerHeight)

    const width = Math.max(0, right - left)
    const height = Math.max(0, bottom - top)

    if (this.hasShadeTopTarget) {
      Object.assign(this.shadeTopTarget.style, {
        top: "0px",
        left: "0px",
        width: "100vw",
        height: `${top}px`,
      })
    }

    if (this.hasShadeBottomTarget) {
      Object.assign(this.shadeBottomTarget.style, {
        top: `${bottom}px`,
        left: "0px",
        width: "100vw",
        height: `${Math.max(0, window.innerHeight - bottom)}px`,
      })
    }

    if (this.hasShadeLeftTarget) {
      Object.assign(this.shadeLeftTarget.style, {
        top: `${top}px`,
        left: "0px",
        width: `${left}px`,
        height: `${height}px`,
      })
    }

    if (this.hasShadeRightTarget) {
      Object.assign(this.shadeRightTarget.style, {
        top: `${top}px`,
        left: `${right}px`,
        width: `${Math.max(0, window.innerWidth - right)}px`,
        height: `${height}px`,
      })
    }

    if (this.hasSpotlightTarget) {
      Object.assign(this.spotlightTarget.style, {
        top: `${top}px`,
        left: `${left}px`,
        width: `${width}px`,
        height: `${height}px`,
      })
    }
  }

  resolveHighlightRect(step) {
    const elements = []

    if (step.selectors) {
      step.selectors.forEach((sel) => {
        const el = document.querySelector(sel)
        if (el) elements.push(el)
      })
    } else if (step.selector) {
      const el = document.querySelector(step.selector)
      if (el) elements.push(el)
    }

    if (elements.length === 0) return null

    // If at least one element isn't visible, try to scroll the first into view.
    try {
      elements[0].scrollIntoView({ behavior: "smooth", block: "center", inline: "center" })
    } catch {
      // ignore
    }

    const rects = elements.map((el) => el.getBoundingClientRect())

    const top = Math.min(...rects.map((r) => r.top))
    const left = Math.min(...rects.map((r) => r.left))
    const right = Math.max(...rects.map((r) => r.right))
    const bottom = Math.max(...rects.map((r) => r.bottom))

    return { top, left, right, bottom }
  }

  advance() {
    const nextIndex = this.state.stepIndex + 1

    if (nextIndex >= this.steps.length) {
      this.finish()
      return
    }

    this.state.stepIndex = nextIndex
    this.saveRuntimeState(this.state)
    this.showStep(nextIndex)
  }

  finish() {
    this.state.running = false
    this.state.completed = true
    this.saveRuntimeState(this.state)

    this.hideOverlay()
    safeCloseDialog(this.dialogTarget)
  }

  handleEventCapture(event) {
    if (!this.state.running) return

    if (event.type === "keydown" && event.key === "Escape") {
      this.close()
      return
    }

    const step = this.currentStep()

    switch (step.id) {
      case "weeks": {
        if (event.type !== "change") return
        const target = event.target
        if (!(target instanceof HTMLElement)) return

        if (target.id === "start_week") this.state.flags.startWeekChanged = true
        if (target.id === "end_week") this.state.flags.endWeekChanged = true
        this.saveRuntimeState(this.state)

        if (this.state.flags.startWeekChanged && this.state.flags.endWeekChanged) {
          this.advance()
        }
        return
      }

      case "expand_categories": {
        if (event.type !== "click") return
        const clickedToggle = event.target?.closest?.(
          '.schedule-card--specs [data-collapsible-target="toggle"], .schedule-card--phases [data-collapsible-target="toggle"]'
        )
        if (!clickedToggle) return

        // Wait a tick for the collapsible controller(s) to update aria-expanded
        setTimeout(() => {
          const specsToggle = document.querySelector(
            '.schedule-card--specs [data-collapsible-target="toggle"]'
          )
          const phasesToggle = document.querySelector(
            '.schedule-card--phases [data-collapsible-target="toggle"]'
          )

          const specsExpanded = specsToggle?.getAttribute("aria-expanded") === "true"
          const phasesExpanded = phasesToggle ? phasesToggle.getAttribute("aria-expanded") === "true" : true

          if (specsExpanded && phasesExpanded) this.advance()
        }, 0)
        return
      }

      case "toggle_category": {
        if (event.type !== "change") return
        const input = event.target?.closest?.('input[type="checkbox"][name="categories[]"]')
        if (!input) return

        const inCard = input.closest(".schedule-card--specs")
        if (!inCard) return

        this.advance()
        return
      }

      case "toggle_phase": {
        if (event.type !== "change") return
        const input = event.target?.closest?.('input[type="checkbox"][name="phases[]"]')
        if (!input) return

        const inCard = input.closest(".schedule-card--phases")
        if (!inCard) return

        this.advance()
        return
      }

      case "zoom_phase": {
        if (event.type !== "click") return
        const button = event.target?.closest?.("button.phase-pill")
        if (!button) return

        const inCard = button.closest(".schedule-card--phases")
        if (!inCard) return

        this.advance()
        return
      }

      case "open_item": {
        if (event.type !== "click") return
        const bar = event.target?.closest?.('.calendar .bar[role="button"]')
        if (!bar) return

        // Let the activity modal open first (Stimulus click handler runs after capture).
        setTimeout(() => {
          this.advance()
        }, 0)
        return
      }

      case "confirm_panel": {
        // This step is informational; user can click Next/Close.
        return
      }

      default:
        return
    }
  }
}

import { Controller } from "@hotwired/stimulus"

// Connects to data-controller="popout"
export default class extends Controller {
  static values = {
    mode: String  // "main" or "popout"
  }

  connect() {
    // Determine if we're in popout mode from URL
    const params = new URLSearchParams(window.location.search)
    this.modeValue = params.get('popout') === 'true' ? 'popout' : 'main'

    // Set up BroadcastChannel for cross-tab communication
    this.channel = new BroadcastChannel('calendar-sync')

    if (this.isPopout) {
      // Listen for filter changes from main tab
      this.channel.onmessage = (event) => {
        if (event.data.type === 'filters-changed') {
          // Update the URL and reload
          window.location.href = event.data.url
        }
      }

      // Apply popout styling
      document.body.classList.add('is-popout')
    } else {
      // In main tab, listen for form submissions to broadcast changes
      this.element.addEventListener('submit', this.broadcastFilterChange.bind(this))
    }
  }

  disconnect() {
    if (this.channel) {
      this.channel.close()
    }
  }

  get isPopout() {
    return this.modeValue === 'popout'
  }

  openPopout(event) {
    event.preventDefault()

    // Build URL with popout parameter
    const url = new URL(window.location.href)
    url.searchParams.set('popout', 'true')

    // Open in new window with reasonable size
    const width = Math.min(1600, screen.width - 100)
    const height = Math.min(1000, screen.height - 100)
    const left = (screen.width - width) / 2
    const top = (screen.height - height) / 2

    window.open(
      url.toString(),
      'calendar-popout',
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    )
  }

  broadcastFilterChange(event) {
    // After form submission, broadcast the new URL to popout windows
    // We need to wait a tiny bit for the URL to update
    setTimeout(() => {
      this.channel.postMessage({
        type: 'filters-changed',
        url: window.location.href,
        timestamp: Date.now()
      })
    }, 100)
  }
}

import {
	store,
	getContext,
	getElement,
	withScope,
} from '@wordpress/interactivity'

const { state } = store('seon/customer-journey', {
	state: {
		get isActive() {
			const context = getContext()
			return context.index === context.activeStage
		},

		get isHoldingActive() {
			const context = getContext()
			return context.hoveredStage === context.activeStage
		},

		get isAdvancing() {
			const context = getContext()
			return (
				context.totalStages > 1 &&
				!context.paused &&
				!context.focus &&
				!state.isHoldingActive
			)
		},

		get shouldPlayVideo() {
			const context = getContext()
			return state.isActive && !context.paused && !state.isHoldingActive
		},

		get playPauseLabel() {
			const context = getContext()
			return context.paused ? state.labels.play : state.labels.pause
		},
	},
	actions: {
		select() {
			const context = getContext()
			context.activeStage = context.index
			context.hoveredStage = null
			if (!context.reducedMotion) context.paused = false
		},
		hover(event) {
			if (event.pointerType !== 'mouse') return
			const context = getContext()
			if (event.type === 'pointerenter') {
				context.hoveredStage = context.index
			} else if (context.hoveredStage === context.index) {
				context.hoveredStage = null
			}
		},
		focus(event) {
			const context = getContext()
			if (event.type === 'focusin') {
				if (event.target.matches(':focus-visible')) context.focus = true
			} else if (!event.currentTarget.contains(event.relatedTarget)) {
				context.focus = false
			}
		},
		togglePaused() {
			const context = getContext()
			context.paused = !context.paused
		},
	},
	callbacks: {
		// start paused if users prefer reduced motion
		watchReducedMotion() {
			const context = getContext()
			const prefersReducedMotion = matchMedia(
				'(prefers-reduced-motion: reduce)'
			)
			context.reducedMotion = prefersReducedMotion.matches
			if (prefersReducedMotion.matches) context.paused = true

			const onChange = withScope((e) => {
				context.reducedMotion = e.matches
				if (e.matches) context.paused = true
			})
			prefersReducedMotion.addEventListener('change', onChange)

			// clean up
			return () =>
				prefersReducedMotion.removeEventListener('change', onChange)
		},

		syncVideo() {
			const shouldPlay = state.shouldPlayVideo
			const { ref } = getElement()
			const video = ref.querySelector('video')

			if (!video) return // don't try and run if there's no video

			if (shouldPlay) {
				video.play().catch(() => {}) // discard errors
			} else {
				video.pause()
				// rewind only when the stage closes
				if (!state.isActive) video.currentTime = 0
			}
		},

		startAutoplay() {
			const context = getContext()
			const advancing = state.isAdvancing
			const current = context.activeStage

			if (!advancing) return

			const timer = setTimeout(
				withScope(() => {
					context.activeStage = (current + 1) % context.totalStages
				}),
				context.interval * 1000
			)

			// cleanup
			return () => clearTimeout(timer)
		},
	},
})

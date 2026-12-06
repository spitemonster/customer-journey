import {
	store,
	getContext,
	getElement,
	withScope,
} from '@wordpress/interactivity';

function modifierHeld( event ) {
	return event.ctrlKey || event.shiftKey || event.altKey || event.metaKey;
}

const { state } = store( 'seon/customer-journey', {
	state: {
		get isActive() {
			const context = getContext();
			return context.index === context.activeStage;
		},

		get isCompleted() {
			const context = getContext();
			return context.index < context.activeStage;
		},

		get isUpcoming() {
			const context = getContext();
			return context.index > context.activeStage;
		},

		get isHeld() {
			const context = getContext();
			return context.hoveredStage === context.activeStage;
		},

		get isPaused() {
			return getContext().paused || state.isHeld;
		},

		get isAdvancing() {
			const context = getContext();
			return (
				context.totalStages > 1 && context.inView && ! state.isPaused
			);
		},

		get shouldPlayVideo() {
			const context = getContext();
			return state.isActive && context.inView && ! state.isPaused;
		},

		get playPauseLabel() {
			return state.isPaused ? state.labels.play : state.labels.pause;
		},
	},
	actions: {
		select() {
			const context = getContext();
			context.activeStage = context.index;
			if ( context.activeStage !== context.hoveredStage ) {
				context.hoveredStage = null;
			}

			if ( ! context.reducedMotion ) {
				context.paused = false;
			}
		},
		hover( event ) {
			if ( event.pointerType !== 'mouse' ) {
				return;
			}

			const context = getContext();

			if ( event.type === 'pointerenter' ) {
				context.hoveredStage = context.index;
			} else if ( context.hoveredStage === context.index ) {
				context.hoveredStage = null;
			}
		},
		focus( event ) {
			const context = getContext();

			if ( event.type === 'focus' ) {
				if ( event.target.matches( ':focus-visible' ) ) {
					context.focusedStage = context.index;
				}
				return;
			}

			if ( context.focusedStage === context.index ) {
				context.focusedStage = null;
			}
		},
		keydown( event ) {
			// skip if user is holding a modifier key
			if ( modifierHeld( event ) ) {
				return;
			}

			const keys = {
				ArrowDown: 1,
				ArrowUp: -1,
				Home: -Infinity,
				End: Infinity,
			};

			// skip if a key we don't care about was pressed
			if ( ! ( event.key in keys ) ) {
				return;
			}

			const t = event.target;

			const toggles = [
				...event.currentTarget.querySelectorAll(
					'.customer-journey-tab__toggle'
				),
			];

			if ( toggles.indexOf( t ) < 0 ) {
				return;
			}

			event.preventDefault();

			const { totalStages } = getContext();
			const idx = Number( t.dataset.stageIndex );
			const dir = keys[ event.key ];
			const nextStep = Math.max(
				0,
				Math.min( totalStages - 1, idx + dir )
			);

			toggles[ nextStep ].focus();
		},
		togglePaused() {
			const context = getContext();
			context.paused = ! context.paused;
		},
		advance( event ) {
			if ( event.animationName !== 'cj-progress' ) {
				return;
			}

			const context = getContext();
			context.activeStage =
				( context.activeStage + 1 ) % context.totalStages;
		},
	},
	callbacks: {
		// css gates the accordion on this, so no-js gets every stage open
		enhance() {
			getContext().enhanced = true;
		},

		// start paused if users prefer reduced motion
		watchReducedMotion() {
			const context = getContext();
			const prefersReducedMotion = matchMedia(
				'(prefers-reduced-motion: reduce)'
			);
			context.reducedMotion = prefersReducedMotion.matches;
			if ( prefersReducedMotion.matches ) {
				context.paused = true;
			}

			const onChange = withScope( ( e ) => {
				context.reducedMotion = e.matches;
				if ( e.matches ) {
					context.paused = true;
				}
			} );
			prefersReducedMotion.addEventListener( 'change', onChange );

			// clean up
			return () =>
				prefersReducedMotion.removeEventListener( 'change', onChange );
		},

		// only autoplay while the section is meaningfully on screen
		watchInView() {
			const context = getContext();
			const { ref } = getElement();

			const observer = new IntersectionObserver(
				withScope( ( [ entry ] ) => {
					context.inView = entry.isIntersecting;
				} ),
				{ rootMargin: '-25% 0px' } // must reach the middle half of the viewport
			);
			observer.observe( ref );

			return () => observer.disconnect();
		},

		syncVideo() {
			const { ref } = getElement();
			const video = ref.querySelector( 'video' );

			if ( ! video ) {
				return;
			}

			if ( state.shouldPlayVideo ) {
				video.play().catch( () => {} ); // discard errors
				return;
			}

			video.pause();

			// only rewind when the stage closes, not when it's held/paused
			if ( ! state.isActive ) {
				video.currentTime = 0;
			}
		},
	},
} );

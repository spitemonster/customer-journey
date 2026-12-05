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

		// only the active stage reads its description on focus
		get describedBy() {
			return state.isActive ? getContext().descriptionId : null;
		},

		get videoHidden() {
			return getContext().enhanced ? 'true' : null;
		},

		get isHoldingActive() {
			const context = getContext();
			return context.hoveredStage === context.activeStage;
		},

		get isAdvancing() {
			const context = getContext();
			return (
				context.totalStages > 1 &&
				context.inView &&
				! context.paused &&
				! context.focus &&
				! state.isHoldingActive
			);
		},

		get shouldPlayVideo() {
			const context = getContext();
			return (
				state.isActive &&
				context.inView &&
				! context.paused &&
				! state.isHoldingActive
			);
		},

		get playPauseLabel() {
			const context = getContext();
			return context.paused ? state.labels.play : state.labels.pause;
		},
	},
	actions: {
		select() {
			const context = getContext();
			context.activeStage = context.index;
			context.hoveredStage = null;
			context.elapsed = 0;
			context.isAdvancing = false;
			if ( context.reducedMotion ) {
				context.paused = true;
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
			if ( event.type === 'focusin' ) {
				if (
					event.target.matches( '.customer-journey__play-button' )
				) {
					context.focus = false;
				} else if ( event.target.matches( ':focus-visible' ) ) {
					context.focus = true;
				}
			} else if (
				! event.currentTarget.contains( event.relatedTarget )
			) {
				context.focus = false;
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
			const shouldPlay = state.shouldPlayVideo;
			const { ref } = getElement();
			const video = ref.querySelector( 'video' );

			// don't try and run if there's no video
			if ( ! video ) {
				return;
			}

			if ( shouldPlay ) {
				video.play().catch( () => {} ); // discard errors
			} else {
				video.pause();
				// rewind when step closes
				if ( ! state.isActive ) {
					video.currentTime = 0;
				}
			}
		},

		startAutoplay() {
			if ( ! state.isAdvancing ) {
				return;
			}

			const context = getContext();
			let stopped = false;
			let frame;
			let last;

			const tick = withScope( ( now ) => {
				if ( stopped ) {
					return;
				}

				// cap the delta so returning from a background tab doesn't skip ahead
				if ( last ) {
					context.elapsed += Math.min( now - last, 100 );
				}
				last = now;

				if ( context.elapsed >= context.interval * 1000 ) {
					context.elapsed = 0;
					context.activeStage =
						( context.activeStage + 1 ) % context.totalStages;
				}

				frame = requestAnimationFrame( tick );
			} );

			frame = requestAnimationFrame( tick );

			// cleanup, also runs when activeStage changes and this watch restarts
			return () => {
				stopped = true;
				cancelAnimationFrame( frame );
			};
		},

		syncProgress() {
			const context = getContext();
			const { ref } = getElement();
			const progress = Math.min(
				1,
				context.elapsed / ( context.interval * 1000 )
			);
			ref.style.setProperty( '--cj-progress', `${ progress * 100 }%` );
		},
	},
} );

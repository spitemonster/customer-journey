import { store, getContext, getElement } from '@wordpress/interactivity';

const { state } = store('seon/customer-journey', {
	state: {
		get isActive() {
			const context = getContext();
			return context.index === context.activeStage;
		},
	},
	actions: {
		select() {
			const context = getContext();
			context.activeStage = context.index;
		}
	},
	callbacks: {
		syncVideo() {
			const { ref } = getElement();
			const video = ref.querySelector('video');

			if (!video) return;

			if (state.isActive) {
				video.currentTime = 0;
				video.play();
			} else {
				video.pause();
			}
		}
	}
})
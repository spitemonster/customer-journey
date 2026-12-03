import { store, getContext } from '@wordpress/interactivity';

const { state } = store('seon/customer-journey', {
	state: {
		get isActive() {
			const context = getContext();
			return context.index === context.activeStage;
		}
	},
	actions: {
		select() {
			const context = getContext();
			context.activeStage = context.index;
		}
	}
})
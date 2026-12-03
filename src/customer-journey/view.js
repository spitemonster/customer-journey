function initCustomerJourneyBlock(el) {
	if (el.dataset.initialized) return;
	el.dataset.initialized = 'true';

	const tabs = el.querySelectorAll('.customer-journey__stages > li');

	const setActive = (activeTab) => {
		tabs.forEach((t) => {
			const isActive = t === activeTab;
			t.classList.toggle('is-active', isActive);
			t.querySelector('.customer-journey-tab__toggle')
				.setAttribute('aria-expanded', String(isActive));
		});
	};

	tabs.forEach((tab) => {
		tab.querySelector('.customer-journey-tab__toggle')
			.addEventListener('click', () => setActive(tab));
	});
}

document
	.querySelectorAll('.wp-block-seon-customer-journey')
	.forEach(initCustomerJourneyBlock);
/******/ (() => { // webpackBootstrap
/*!**************************************!*\
  !*** ./src/customer-journey/view.js ***!
  \**************************************/
console.log('customer journey view script');
function initCustomerJourneyBlock(el) {
  console.log('test');
  if (el.dataset.initialized) return;
  el.dataset.initialized = "true";
  const tabs = el.querySelectorAll('[role="tab"]');
  const idx = 0;
  tabs.forEach(tab => {
    tab.addEventListener('click', e => {
      tab.setAttribute('aria-selected', true);
    });
  });
}
document.querySelectorAll('.wp-block-seon-customer-journey').forEach(initCustomerJourneyBlock);
/******/ })()
;
//# sourceMappingURL=view.js.map
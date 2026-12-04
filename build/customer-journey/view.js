import * as __WEBPACK_EXTERNAL_MODULE__wordpress_interactivity_8e89b257__ from "@wordpress/interactivity";
/******/ var __webpack_modules__ = ({

/***/ "@wordpress/interactivity"
/*!*******************************************!*\
  !*** external "@wordpress/interactivity" ***!
  \*******************************************/
(module) {

module.exports = __WEBPACK_EXTERNAL_MODULE__wordpress_interactivity_8e89b257__;

/***/ }

/******/ });
/************************************************************************/
/******/ // The module cache
/******/ const __webpack_module_cache__ = {};
/******/ 
/******/ // The require function
/******/ function __webpack_require__(moduleId) {
/******/ 	// Check if module is in cache
/******/ 	const cachedModule = __webpack_module_cache__[moduleId];
/******/ 	if (cachedModule !== undefined) {
/******/ 		return cachedModule.exports;
/******/ 	}
/******/ 	// Create a new module (and put it into the cache)
/******/ 	const module = __webpack_module_cache__[moduleId] = {
/******/ 		// no module.id needed
/******/ 		// no module.loaded needed
/******/ 		exports: {}
/******/ 	};
/******/ 
/******/ 	// Execute the module function
/******/ 	if (!(moduleId in __webpack_modules__)) {
/******/ 		delete __webpack_module_cache__[moduleId];
/******/ 		const e = new Error("Cannot find module '" + moduleId + "'");
/******/ 		e.code = 'MODULE_NOT_FOUND';
/******/ 		throw e;
/******/ 	}
/******/ 	__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 
/******/ 	// Return the exports of the module
/******/ 	return module.exports;
/******/ }
/******/ 
/************************************************************************/
/******/ /* webpack/runtime/make namespace object */
/******/ // define __esModule on exports
/******/ __webpack_require__.r = (exports) => {
/******/ 	Object.defineProperties(exports, { [Symbol.toStringTag]: { value: 'Module' }, __esModule: { value: true } });
/******/ };
/******/ 
/************************************************************************/
let __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!**************************************!*\
  !*** ./src/customer-journey/view.js ***!
  \**************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/interactivity */ "@wordpress/interactivity");

function modifierHeld(event) {
  return event.ctrlKey || event.shiftKey || event.altKey || event.metaKey;
}
const {
  state
} = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.store)('seon/customer-journey', {
  state: {
    get isActive() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.index === context.activeStage;
    },
    get isCompleted() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.index < context.activeStage;
    },
    get isUpcoming() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.index > context.activeStage;
    },
    get isHoldingActive() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.hoveredStage === context.activeStage;
    },
    get isAdvancing() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.totalStages > 1 && !context.paused && !context.focus && !state.isHoldingActive;
    },
    get shouldPlayVideo() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return state.isActive && !context.paused && !state.isHoldingActive;
    },
    get playPauseLabel() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      return context.paused ? state.labels.play : state.labels.pause;
    }
  },
  actions: {
    select() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      context.activeStage = context.index;
      context.hoveredStage = null;
      if (context.reducedMotion) context.paused = true;
    },
    hover(event) {
      if (event.pointerType !== 'mouse') return;
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      if (event.type === 'pointerenter') {
        context.hoveredStage = context.index;
      } else if (context.hoveredStage === context.index) {
        context.hoveredStage = null;
      }
    },
    focus(event) {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      if (event.type === 'focusin') {
        if (event.target.matches(':focus-visible')) context.focus = true;
      } else if (!event.currentTarget.contains(event.relatedTarget)) {
        context.focus = false;
      }
    },
    keydown(event) {
      if (modifierHeld(event)) return; // skip if user is holding a modifier key

      const keys = {
        ArrowDown: 1,
        ArrowUp: -1
      };
      if (!(event.key in keys)) return; // skip if a key we don't care about was pressed

      const {
        totalStages
      } = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      const t = event.target;
      const toggles = [...event.currentTarget.querySelectorAll('.customer-journey-tab__toggle')];
      if (toggles.indexOf(t) < 0) return;
      event.preventDefault();
      const idx = Number(t.dataset.stageIndex);
      const dir = keys[event.key];
      const nextStep = Math.max(0, Math.min(totalStages - 1, idx + dir));
      toggles[nextStep].click();
      toggles[nextStep].focus();
    },
    togglePaused() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      context.paused = !context.paused;
    }
  },
  callbacks: {
    // start paused if users prefer reduced motion
    watchReducedMotion() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      context.reducedMotion = prefersReducedMotion.matches;
      if (prefersReducedMotion.matches) context.paused = true;
      const onChange = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.withScope)(e => {
        context.reducedMotion = e.matches;
        if (e.matches) context.paused = true;
      });
      prefersReducedMotion.addEventListener('change', onChange);

      // clean up
      return () => prefersReducedMotion.removeEventListener('change', onChange);
    },
    syncVideo() {
      const shouldPlay = state.shouldPlayVideo;
      const {
        ref
      } = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getElement)();
      const video = ref.querySelector('video');
      if (!video) return; // don't try and run if there's no video

      if (shouldPlay) {
        video.play().catch(() => {}); // discard errors
      } else {
        video.pause();
        // rewind when step closes
        if (!state.isActive) video.currentTime = 0;
      }
    },
    startAutoplay() {
      const context = (0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.getContext)();
      const advancing = state.isAdvancing;
      const current = context.activeStage;
      if (!advancing) return;
      const timer = setTimeout((0,_wordpress_interactivity__WEBPACK_IMPORTED_MODULE_0__.withScope)(() => {
        context.activeStage = (current + 1) % context.totalStages;
      }), context.interval * 1000);

      // cleanup
      return () => clearTimeout(timer);
    }
  }
});
})();


//# sourceMappingURL=view.js.map
// #602's probe: delays the delivery of every intersection observer report by
// 100 ms. The rows' file imports it first, so each observer of the rows, the
// hook's and the rows' own, takes the delay.
const Native = IntersectionObserver;

globalThis.IntersectionObserver = class extends Native {
  constructor(
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    super((entries, observer) => {
      setTimeout(() => {
        callback(entries, observer);
      }, 100);
    }, options);
  }
};

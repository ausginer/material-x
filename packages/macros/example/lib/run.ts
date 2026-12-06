// Runs the library's built JavaScript, which needs no plugin.
import { Counter } from './dist/counter.js';

const counter = new Counter();
const report = counter.reporter();
counter.increment();
console.log('the built Counter, its detached private method:', report());

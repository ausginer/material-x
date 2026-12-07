// What @bind's expansion relies on: a class's methods, private ones included,
// exist before its first field initializer runs, so a field placed first can
// bind them, and every later initializer reads the bound function.
class Base {
  seen = this.method; // a later field reads the bound public method
  method = this.method.bind(this);
  #method = this.#method$impl.bind(this);
  early = this.#method; // a later field reads the bound private method
  method() {
    return this;
  }
  #method$impl() {
    return this;
  }
  static check(o) {
    return #method in o;
  }
  read() {
    return this.#method;
  }
}
class Sub extends Base {
  method() {
    return ['sub', this];
  }
}
const a = new Base();
const { method } = a;
const priv = a.read();
console.log('public bound:', method() === a);
console.log(
  'private bound:',
  priv() === a,
  'same per read:',
  a.read() === priv,
);
console.log(
  'own vs prototype:',
  Object.hasOwn(a, 'method'),
  typeof Base.prototype.method,
);
console.log('#method in o:', Base.check(a), Base.check({}));
console.log('field placed first sees bound private:', a.early() === a);
console.log(
  'field before the bind field sees the unbound prototype method:',
  a.seen === Base.prototype.method,
);
const s = new Sub();
console.log('subclass override bound by the base field:', s.method()[1] === s);

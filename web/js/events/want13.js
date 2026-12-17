/* want13: gay / bisexual players — romance is judged from the player's side; the other person's orientation only changes how hard it is */
(function () {
  'use strict';
  var N = G.N, P = function () { return G.S.p; };
  var strict = N.compatible;
  N.mutual = strict;
  N.compatible = function (n) {
    var p = P();
    if (!p || p.orient === 'het' || !n) return strict(n);
    return p.orient === 'bi' || n.g === p.g;
  };
  var attract = N.attract;
  N.attract = function (n) {
    var a = attract.apply(this, arguments);
    var p = P();
    if (p && p.orient !== 'het' && a > 0 && !strict(n)) a *= .4;
    return a;
  };
})();

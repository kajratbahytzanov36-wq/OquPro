/* BALA WORLD — іске қосу */
(function () {
  'use strict';
  var BW = window.BW;
  (BW.state.admin.customTopics || []).forEach(function (t) { BW.topicById[t.id] = t; });
  function start() {
    BW.renderFooter();
    BW.initBot();
    BW.render();
    if (BW.cloud && BW.cloud.init) BW.cloud.init();
  }
  window.addEventListener('hashchange', BW.render);
  window.addEventListener('error', function (e) { console.error(e.error || e.message); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

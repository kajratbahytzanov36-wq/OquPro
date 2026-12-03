/* BALA WORLD — Supabase интеграциясы (міндетті емес).
   index.html ішіндегі window.BALA_CONFIG.supabaseUrl және supabaseAnonKey толтырылса қосылады.
   Anon кілт — ашық кілт, қауіпсіздікті Row Level Security (supabase/schema.sql) қамтамасыз етеді.
   service_role кілтін ЕШҚАШАН клиентке қоймаңыз. */
(function () {
  'use strict';
  var BW = window.BW, cfg = window.BALA_CONFIG || {};
  var client = null;
  BW.cloud = {
    enabled: !!(cfg.supabaseUrl && cfg.supabaseAnonKey),
    init: function () {
      if (!this.enabled) return;
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
      s.onload = function () {
        try { client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey); BW.cloud.client = client; BW.cloud.pull(); }
        catch (e) { console.warn('Supabase init error', e); }
      };
      document.head.appendChild(s);
    },
    signIn: async function (email, password) {
      if (!client) throw new Error('Supabase әлі жүктелмеді');
      var r = await client.auth.signInWithPassword({ email: email, password: password });
      if (r.error) throw new Error(r.error.message);
      var p = await client.from('profiles').select('*').eq('id', r.data.user.id).single();
      return p.data;
    },
    signUp: async function (email, password, profile) {
      if (!client) throw new Error('Supabase әлі жүктелмеді');
      var r = await client.auth.signUp({ email: email, password: password, options: { data: profile } });
      if (r.error) throw new Error(r.error.message);
      return r.data;
    },
    pushLesson: async function (topicId, rec) {
      if (!client) return;
      var u = (await client.auth.getUser()).data.user; if (!u) return;
      await client.from('progress').upsert({ user_id: u.id, topic_id: topicId, score: rec.score, total: rec.total, stars: rec.stars, mistakes: rec.mistakes, updated_at: new Date().toISOString() }, { onConflict: 'user_id,topic_id' });
    },
    pull: async function () {
      if (!client) return;
      var u = (await client.auth.getUser()).data.user; if (!u) return;
      var r = await client.from('progress').select('*').eq('user_id', u.id);
      (r.data || []).forEach(function (row) { BW.state.done[row.topic_id] = { score: row.score, total: row.total, stars: row.stars, date: String(row.updated_at).slice(0, 10), mistakes: row.mistakes || [] }; });
      BW.save();
    }
  };
  var orig = BW.completeLesson;
  BW.completeLesson = function (id, score, total, mistakes) {
    var res = orig.apply(this, arguments);
    if (BW.cloud.enabled) BW.cloud.pushLesson(id, BW.state.done[id]).catch(function (e) { console.warn(e); });
    return res;
  };
})();

/* ===== SupabaseRealtime v1.0 — 윈도우 98 웹 타임머신 공용 실시간 모듈 =====
   Supabase Realtime Broadcast + Presence 를 아주 가벼운 자체 WebSocket(Phoenix 프로토콜) 클라이언트로 다룹니다.
   - SQL 마이그레이션·테이블 없이 공개(publishable) 키만으로 방(채널) 단위 실시간 메시지·접속자(Presence) 동기화
   - 트래블타운 v7.0 에서 먼저 사용하고, 4인 고스톱·NSN Messenger 가 같은 모듈을 재사용합니다.

   사용법:
     const ch = window.SupabaseRealtime.channel("traveltown:K7M2", {
       onStatus(status) {},                  // connecting | connected | reconnecting | error | closed
       onBroadcast(event, payload) {},       // 상대가 보낸 broadcast
       onPresence(peers) {},                 // [{key, metas:[...], state:{...}}]
       onJoined() {}, onReconnected() {}, onError(msg) {}
     });
     ch.join({ key: myClientKey, track: { name: "지후", ... } });   // 입장 + 내 상태 추적
     ch.send("action", { ... });                                     // broadcast (내게는 안 돌아옴)
     ch.track({ name: "지후", charId: "jihu" });                     // presence 갱신
     ch.leave();                                                     // 나가기
*/
(function () {
  "use strict";

  const PROJECT_URL = "https://uipunwjaztipafjvszaa.supabase.co";
  const WS_URL = "wss://uipunwjaztipafjvszaa.supabase.co/realtime/v1/websocket";
  const PUBLISHABLE_KEY = "sb_publishable_j36FvHtfAe9iyOKdsIiaNA_FnLvnDCL";
  const HEARTBEAT_MS = 25000;

  const randKey = (n) => {
    const s = "abcdefghijklmnopqrstuvwxyz0123456789";
    let out = "";
    try {
      const arr = new Uint8Array(n || 10);
      (window.crypto || window.msCrypto).getRandomValues(arr);
      for (let i = 0; i < arr.length; i++) out += s[arr[i] % s.length];
      return out;
    } catch {
      for (let i = 0; i < (n || 10); i++) out += s[Math.floor(Math.random() * s.length)];
      return out;
    }
  };

  function channel(topic, handlers) {
    const h = handlers || {};
    const clientKey = h.key || randKey(10);
    const fullTopic = "realtime:" + topic;
    let ws = null, ref = 0, joinRef = null;
    let joined = false, everJoined = false, closedByUser = false;
    let status = "connecting";
    let trackState = null;
    let peers = {};           /* key -> { metas: [...] } */
    let hbTimer = null, retryTimer = null, retry = 0;
    const queue = [];         /* join 전에 보낸 메시지 */

    const emitStatus = (s, extra) => {
      status = s;
      try { h && h.onStatus && h.onStatus(s, extra || null); } catch (e) { console.warn("[realtime] onStatus", e); }
    };
    const nextRef = () => String(++ref);

    function wsUrl() {
      return WS_URL + "?apikey=" + encodeURIComponent(PUBLISHABLE_KEY) + "&vsn=1.0.0";
    }

    function sendRaw(obj) {
      try {
        if (ws && ws.readyState === 1) { ws.send(JSON.stringify(obj)); return true; }
      } catch {}
      return false;
    }

    function send(type, event, payload) {
      if (!ws || ws.readyState !== 1) return false;
      return sendRaw({ topic: fullTopic, event: type, payload: payload, ref: nextRef() });
    }

    function broadcast(event, payload) {
      if (!joined || !ws || ws.readyState !== 1) { queue.push(["b", event, payload]); return false; }
      return send("broadcast", "", { type: "broadcast", event: event, payload: payload });
    }

    function track(state) {
      trackState = state;
      if (!joined || !ws || ws.readyState !== 1) return false;
      return send("presence", "", { type: "presence", event: "track", payload: state || {} });
    }

    function presenceList() {
      return Object.keys(peers).map((k) => {
        const m = (peers[k] && peers[k].metas && peers[k].metas[0]) || {};
        return { key: k, state: m, metas: (peers[k] && peers[k].metas) || [] };
      });
    }
    const emitPresence = () => { try { h && h.onPresence && h.onPresence(presenceList()); } catch (e) { console.warn("[realtime] onPresence", e); } };

    function applyPresenceState(payload) {
      const next = {};
      Object.keys(payload || {}).forEach((k) => { next[k] = { metas: (payload[k] && payload[k].metas) || [] }; });
      peers = next;
      emitPresence();
    }
    function applyPresenceDiff(payload) {
      const joins = (payload && payload.joins) || {}, leaves = (payload && payload.leaves) || {};
      Object.keys(leaves).forEach((k) => { delete peers[k]; });
      Object.keys(joins).forEach((k) => {
        const metas = (joins[k] && joins[k].metas) || [];
        if (peers[k] && peers[k].metas) {
          const seen = {};
          peers[k].metas.forEach((m) => { seen[m.phx_ref] = m; });
          metas.forEach((m) => { seen[m.phx_ref] = m; });
          peers[k].metas = Object.keys(seen).map((r) => seen[r]);
        } else peers[k] = { metas: metas };
      });
      emitPresence();
    }

    function joinChannel() {
      joined = false;
      joinRef = nextRef();
      const ok = sendRaw({
        topic: fullTopic,
        event: "phx_join",
        payload: {
          config: {
            broadcast: { ack: false, self: h.self === true },
            presence: { key: clientKey },
            private: false
          },
          access_token: PUBLISHABLE_KEY
        },
        ref: joinRef,
        join_ref: joinRef
      });
      return ok;
    }

    function startHeartbeat() {
      stopHeartbeat();
      hbTimer = setInterval(() => {
        if (!ws || ws.readyState !== 1) return;
        sendRaw({ topic: "phoenix", event: "heartbeat", payload: {}, ref: nextRef() });
      }, HEARTBEAT_MS);
    }
    function stopHeartbeat() { if (hbTimer) { clearInterval(hbTimer); hbTimer = null; } }

    function onMessage(ev) {
      let m;
      try { m = JSON.parse(ev.data); } catch { return; }
      if (!m || !m.event) return;
      if (m.event === "phx_reply") {
        if (m.ref === joinRef) {
          const st = m.payload && m.payload.status;
          if (st === "ok") {
            joined = true; retry = 0;
            emitStatus("connected");
            if (trackState) send("presence", "", { type: "presence", event: "track", payload: trackState });
            while (queue.length) {
              const q = queue.shift();
              if (q[0] === "b") send("broadcast", "", { type: "broadcast", event: q[1], payload: q[2] });
            }
            if (everJoined) { try { h.onReconnected && h.onReconnected(); } catch {} }
            everJoined = true;
            try { h.onJoined && h.onJoined(); } catch {}
          } else {
            const msg = (m.payload && (m.payload.response && (m.payload.response.reason || m.payload.response.message))) || "채널 입장 실패";
            emitStatus("error", msg);
            try { h.onError && h.onError(String(msg)); } catch {}
          }
        }
        return;
      }
      if (m.event === "presence_state") { applyPresenceState(m.payload); return; }
      if (m.event === "presence_diff") { applyPresenceDiff(m.payload); return; }
      if (m.event === "broadcast") {
        const p = m.payload || {};
        try { h.onBroadcast && h.onBroadcast(p.event, p.payload); } catch (e) { console.warn("[realtime] onBroadcast", e); }
        return;
      }
      if (m.event === "phx_error" && joined) {
        joined = false;
        emitStatus("reconnecting");
        scheduleReconnect(300);
      }
    }

    function scheduleReconnect(delay) {
      if (closedByUser) return;
      clearTimeout(retryTimer);
      retry++;
      const wait = delay != null ? delay : Math.min(8000, 500 * Math.pow(1.7, Math.min(retry, 8)));
      retryTimer = setTimeout(connect, wait);
    }

    function connect() {
      if (closedByUser) return;
      clearTimeout(retryTimer);
      try { if (ws) { ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; try { ws.close(); } catch {} } } catch {}
      peers = {};
      let opened = false;
      try {
        ws = new WebSocket(wsUrl());
      } catch (e) {
        emitStatus("reconnecting");
        scheduleReconnect();
        return;
      }
      ws.onopen = () => {
        opened = true;
        emitStatus(joined ? "connected" : "connecting");
        joinChannel();
        startHeartbeat();
      };
      ws.onmessage = onMessage;
      ws.onerror = () => { /* onclose 가 뒤따름 */ };
      ws.onclose = () => {
        stopHeartbeat();
        const wasJoined = joined;
        joined = false;
        if (closedByUser) { emitStatus("closed"); return; }
        emitStatus("reconnecting");
        if (!opened && !everJoined && retry >= 4) {
          try { h.onError && h.onError("연결할 수 없습니다"); } catch {}
        }
        scheduleReconnect(opened || wasJoined ? 700 : undefined);
      };
    }

    function join(opts) {
      if (opts && opts.track) trackState = opts.track;
      closedByUser = false;
      emitStatus("connecting");
      connect();
      return api;
    }

    function leave() {
      closedByUser = true;
      clearTimeout(retryTimer);
      stopHeartbeat();
      if (joined && ws && ws.readyState === 1) {
        try { sendRaw({ topic: fullTopic, event: "phx_leave", payload: {}, ref: nextRef() }); } catch {}
      }
      try { if (ws) ws.close(); } catch {}
      joined = false; ws = null; peers = {};
      emitStatus("closed");
    }

    const api = {
      topic, clientKey,
      join, leave, broadcast, track,
      send: broadcast,
      status: () => status,
      isJoined: () => joined,
      peers: presenceList,
      getPeer: (key) => presenceList().find((p) => p.key === key) || null
    };
    return api;
  }

  window.SupabaseRealtime = {
    PROJECT_URL,
    WS_URL,
    PUBLISHABLE_KEY,
    channel,
    clientKey: randKey(12),
    isConfigured: () => true
  };
})();

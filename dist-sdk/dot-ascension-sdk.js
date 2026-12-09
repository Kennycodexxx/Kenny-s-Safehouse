import e, { useCallback as t, useEffect as n, useMemo as r, useRef as i, useState as a } from "react";
import { createRoot as o } from "react-dom/client";
import * as s from "three";
import { BackSide as c, BoxGeometry as l, InstancedMesh as u, Mesh as d, MeshLambertMaterial as f, MeshStandardMaterial as p, Object3D as m, PointLight as h, Scene as g } from "three";
// \0rolldown/runtime.js
var _ = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), v = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof require < "u" ? require : e)[t] }) : e)(function(e) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
});
// src/audio/soundEngine.ts
function y(e) {
	if (!e) return .5;
	let t = e.replace("#", "").trim();
	if (t.length < 6) return .5;
	let n = parseInt(t.slice(0, 2), 16), r = parseInt(t.slice(4, 6), 16);
	return Number.isNaN(n) || Number.isNaN(r) ? .5 : Math.max(0, Math.min(1, .5 + (n - r) / 510));
}
var b = {
	jump: {
		id: "jump",
		category: "movement",
		description: "Dot jump lift"
	},
	land: {
		id: "land",
		category: "movement",
		description: "Dot surface landing thud"
	},
	ink_splash: {
		id: "ink_splash",
		category: "movement",
		description: "Thick ink pool splash"
	},
	water_splash: {
		id: "water_splash",
		category: "movement",
		description: "Clear water pool splash"
	},
	liquid_step: {
		id: "liquid_step",
		category: "movement",
		description: "Liquid wading step"
	},
	ink_dissolve_tick: {
		id: "ink_dissolve_tick",
		category: "hazard",
		description: "Unstable ink dissolve fizz"
	},
	double_jump: {
		id: "double_jump",
		category: "movement",
		description: "Mid-air double jump lift"
	},
	phase_shift: {
		id: "phase_shift",
		category: "movement",
		description: "Blueprint plane toggle"
	},
	spring: {
		id: "spring",
		category: "movement",
		description: "Launch spring bounce"
	},
	coin: {
		id: "coin",
		category: "collectible",
		description: "Ink coin pickup"
	},
	prism: {
		id: "prism",
		category: "collectible",
		description: "Refraction prism pickup"
	},
	power_up: {
		id: "power_up",
		category: "collectible",
		description: "Velocity or Aegis pickup"
	},
	switch: {
		id: "switch",
		category: "movement",
		description: "Bridge/gate switch activation"
	},
	lumen: {
		id: "lumen",
		category: "collectible",
		description: "Lumen shard pickup"
	},
	checkpoint: {
		id: "checkpoint",
		category: "portal",
		description: "Checkpoint resonance"
	},
	death: {
		id: "death",
		category: "hazard",
		description: "Standard hazard defeat"
	},
	ink_blob_alert: {
		id: "ink_blob_alert",
		category: "hazard",
		description: "Ink-Blob proximity squelch alert"
	},
	ink_blob_hit: {
		id: "ink_blob_hit",
		category: "hazard",
		description: "Ink-Blob contact engulfment"
	},
	ink_blob_disperse: {
		id: "ink_blob_disperse",
		category: "hazard",
		description: "Aegis Ward disperses Ink-Blob"
	},
	ink_portal: {
		id: "ink_portal",
		category: "portal",
		description: "Dimensional Ink-Portal warp & fanfare"
	},
	ink_portal_hum: {
		id: "ink_portal_hum",
		category: "portal",
		description: "Act 2+ Ink-Portal proximity resonance"
	},
	chapter_fanfare: {
		id: "chapter_fanfare",
		category: "portal",
		description: "Chapter completion chord progression"
	},
	ascension_chord: {
		id: "ascension_chord",
		category: "portal",
		description: "3D Sanctuary ascension harmonic"
	},
	dialogue_blip: {
		id: "dialogue_blip",
		category: "ambient",
		description: "Lore beacon & dialogue chime"
	},
	hint_chime: {
		id: "hint_chime",
		category: "ambient",
		description: "Context-aware path hint toggle"
	},
	achievement_unlock: {
		id: "achievement_unlock",
		category: "portal",
		description: "Milestone badge unlock resonance"
	},
	shop_purchase: {
		id: "shop_purchase",
		category: "collectible",
		description: "Skin purchase lumen exchange chime"
	},
	shop_equip: {
		id: "shop_equip",
		category: "ambient",
		description: "Skin equip confirmation tone"
	},
	quest_complete: {
		id: "quest_complete",
		category: "portal",
		description: "Daily quest completion lumen reward chime"
	},
	sanctuary_drone: {
		id: "sanctuary_drone",
		category: "ambient",
		description: "3D Sanctuary sustained drone"
	},
	ambient_bed: {
		id: "ambient_bed",
		category: "ambient",
		description: "Chapter-reactive adaptive ambient soundtrack"
	},
	gravity_flip: {
		id: "gravity_flip",
		category: "movement",
		description: "Gravity prism polarity inversion sweep"
	},
	echo_spawn: {
		id: "echo_spawn",
		category: "movement",
		description: "Temporal Echo clone harmonic resonance"
	},
	ink_cast: {
		id: "ink_cast",
		category: "movement",
		description: "Self-cast temporary ink ledge stamp"
	},
	ink_stream: {
		id: "ink_stream",
		category: "movement",
		description: "Ink-Stream spline conduit glide"
	},
	seal_shatter: {
		id: "seal_shatter",
		category: "portal",
		description: "Boss or hub seal pylon shatter"
	},
	boss_defeat: {
		id: "boss_defeat",
		category: "portal",
		description: "Polytope warden defeat chord"
	}
}, x = new class {
	constructor() {
		this.ctx = null, this.muted = !1, this.droneNodes = null, this.inkPortalFanfareTimer = null, this.ambientMasterGain = null, this.activeAmbient = null, this.fadingAmbients = /* @__PURE__ */ new Set(), this.pendingAmbient = null, this.ambientDucked = !1, this.noiseBuffer = null, this.pageHidden = !1, typeof document < "u" && (this.pageHidden = document.hidden, document.addEventListener("visibilitychange", () => {
			this.pageHidden = document.hidden, this.pageHidden ? this.suspendForBackground() : this.resumeFromBackground();
		})), typeof window < "u" && (window.addEventListener("pagehide", () => {
			this.pageHidden = !0, this.suspendForBackground();
		}), window.addEventListener("pageshow", () => {
			this.pageHidden = typeof document < "u" && document.hidden, this.pageHidden || this.resumeFromBackground();
		}));
	}
	suspendForBackground() {
		this.ctx && this.ctx.state === "running" && this.ctx.suspend().catch(() => {});
	}
	resumeFromBackground() {
		this.muted || this.pageHidden || !this.ctx || (this.ctx.state === "suspended" ? this.ctx.resume().then(() => {
			this.syncPendingAmbientIfRunning();
		}).catch(() => {}) : this.ctx.state === "running" && this.syncPendingAmbientIfRunning());
	}
	getRegisteredCues() {
		return Object.keys(b);
	}
	isCueRegistered(e) {
		return Object.prototype.hasOwnProperty.call(b, e);
	}
	getCueMetadata(e) {
		return b[e];
	}
	ensureContext() {
		if (this.muted || this.pageHidden) return null;
		if (!this.ctx && typeof window < "u") {
			let e = window.AudioContext || window.webkitAudioContext;
			if (e) {
				let t = new e();
				t.onstatechange = () => {
					this.ctx === t && t.state === "running" && !this.muted && !this.pageHidden && this.syncPendingAmbientIfRunning();
				}, this.ctx = t;
			}
		}
		return this.ctx && this.ctx.state === "suspended" && this.ctx.resume().then(() => {
			this.syncPendingAmbientIfRunning();
		}).catch(() => {}), this.ctx;
	}
	unlock() {
		let e = this.ensureContext();
		e && e.state === "running" && this.syncPendingAmbientIfRunning();
	}
	setMuted(e) {
		if (this.muted = e, e) this.inkPortalFanfareTimer !== null && typeof window < "u" && (window.clearTimeout(this.inkPortalFanfareTimer), this.inkPortalFanfareTimer = null), this.stopSanctuaryDrone(), this.teardownAllAmbientImmediate(), this.ctx && this.ctx.state === "running" && this.ctx.suspend().catch(() => {});
		else if (!this.pageHidden) {
			let e = this.ensureContext();
			e && (this.setAmbientDucked(this.ambientDucked), e.state === "running" && this.syncPendingAmbientIfRunning());
		}
	}
	isMuted() {
		return this.muted;
	}
	playJump() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(260, t), n.frequency.exponentialRampToValueAtTime(520, t + .11), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.11, t + .015), r.gain.exponentialRampToValueAtTime(.001, t + .14), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .15);
	}
	playLand() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "triangle", n.frequency.setValueAtTime(140, t), n.frequency.exponentialRampToValueAtTime(65, t + .06), r.gain.setValueAtTime(.07, t), r.gain.exponentialRampToValueAtTime(.001, t + .07), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .08);
	}
	playInkSplash(e = .75, t = "ink") {
		let n = this.ensureContext();
		if (!n) return;
		let r = n.currentTime, i = Math.max(.35, Math.min(1.2, e)), a = t === "ink", o = a ? .19 : .22, s = Math.floor(n.sampleRate * o), c = n.createBuffer(1, s, n.sampleRate), l = c.getChannelData(0);
		for (let e = 0; e < s; e++) {
			let t = (1 - e / s) ** (a ? 1.5 : 1.25);
			l[e] = (Math.random() * 2 - 1) * t;
		}
		let u = n.createBufferSource();
		u.buffer = c;
		let d = n.createBiquadFilter();
		d.type = "bandpass", d.Q.value = a ? 2.2 : 1.45, a ? (d.frequency.setValueAtTime(1350, r), d.frequency.exponentialRampToValueAtTime(340, r + o)) : (d.frequency.setValueAtTime(1750, r), d.frequency.exponentialRampToValueAtTime(3600, r + o * .7));
		let f = n.createGain();
		f.gain.setValueAtTime(.001, r), f.gain.linearRampToValueAtTime((a ? .13 : .11) * i, r + .012), f.gain.exponentialRampToValueAtTime(.001, r + o), u.connect(d), d.connect(f), f.connect(n.destination), u.start(r);
		let p = n.createOscillator(), m = n.createGain();
		if (p.type = "sine", a ? (p.frequency.setValueAtTime(155, r), p.frequency.exponentialRampToValueAtTime(390, r + .065), p.frequency.exponentialRampToValueAtTime(220, r + .12)) : (p.frequency.setValueAtTime(290, r), p.frequency.exponentialRampToValueAtTime(760, r + .085)), m.gain.setValueAtTime(.001, r), m.gain.linearRampToValueAtTime(.11 * i, r + .01), m.gain.exponentialRampToValueAtTime(.001, r + .13), p.connect(m), m.connect(n.destination), p.start(r), p.stop(r + .14), a) {
			let e = n.createOscillator(), t = n.createGain();
			e.type = "triangle", e.frequency.setValueAtTime(122, r), e.frequency.exponentialRampToValueAtTime(54, r + .08), t.gain.setValueAtTime(.075 * i, r), t.gain.exponentialRampToValueAtTime(.001, r + .09), e.connect(t), t.connect(n.destination), e.start(r), e.stop(r + .1);
		}
		[
			.028,
			.062,
			.098
		].forEach((e, t) => {
			let o = n.createOscillator(), s = n.createGain();
			o.type = "sine";
			let c = a ? 500 + t * 140 + Math.random() * 90 : 860 + t * 240 + Math.random() * 160, l = r + e;
			o.frequency.setValueAtTime(c, l), o.frequency.exponentialRampToValueAtTime(c * 1.45, l + .04), s.gain.setValueAtTime(.001, l), s.gain.linearRampToValueAtTime((.048 - t * .009) * i, l + .006), s.gain.exponentialRampToValueAtTime(.001, l + .055), o.connect(s), s.connect(n.destination), o.start(l), o.stop(l + .065);
		});
	}
	playWaterSplash(e = .75) {
		this.playInkSplash(e, "water");
	}
	playLiquidStep(e = "ink") {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime, r = e === "ink", i = .07, a = Math.floor(t.sampleRate * i), o = t.createBuffer(1, a, t.sampleRate), s = o.getChannelData(0);
		for (let e = 0; e < a; e++) s[e] = (Math.random() * 2 - 1) * (1 - e / a);
		let c = t.createBufferSource();
		c.buffer = o;
		let l = t.createBiquadFilter();
		l.type = "bandpass", l.frequency.setValueAtTime(r ? 900 : 2100, n), l.Q.value = r ? 2 : 1.5;
		let u = t.createGain();
		u.gain.setValueAtTime(.036, n), u.gain.exponentialRampToValueAtTime(.001, n + i), c.connect(l), l.connect(u), u.connect(t.destination), c.start(n);
		let d = t.createOscillator(), f = t.createGain();
		d.type = "sine";
		let p = (r ? 310 : 540) + Math.random() * 80;
		d.frequency.setValueAtTime(p, n), d.frequency.exponentialRampToValueAtTime(p * 1.55, n + .045), f.gain.setValueAtTime(.001, n), f.gain.linearRampToValueAtTime(.032, n + .006), f.gain.exponentialRampToValueAtTime(.001, n + .055), d.connect(f), f.connect(t.destination), d.start(n), d.stop(n + .06);
	}
	playInkDissolveTick(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime, r = 1 - Math.max(0, Math.min(1, e)), i = t.createOscillator(), a = t.createGain();
		i.type = "sine";
		let o = 220 + r * 290 + Math.random() * 40;
		i.frequency.setValueAtTime(o, n), i.frequency.exponentialRampToValueAtTime(o * .72, n + .065), a.gain.setValueAtTime(.001, n), a.gain.linearRampToValueAtTime(.026 + r * .028, n + .008), a.gain.exponentialRampToValueAtTime(.001, n + .075), i.connect(a), a.connect(t.destination), i.start(n), i.stop(n + .08);
	}
	playDoubleJump() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[392, 587.33].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain(), o = t + r * .032;
			i.type = r === 0 ? "sine" : "triangle", i.frequency.setValueAtTime(n * .92, o), i.frequency.exponentialRampToValueAtTime(n * 1.18, o + .11), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(r === 0 ? .085 : .065, o + .014), a.gain.exponentialRampToValueAtTime(.001, o + .16), i.connect(a), a.connect(e.destination), i.start(o), i.stop(o + .18);
		});
	}
	playPhaseShift(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime;
		(e ? [392, 587.33] : [329.63, 493.88]).forEach((e, r) => {
			let i = t.createOscillator(), a = t.createGain();
			i.type = "sine", i.frequency.setValueAtTime(e, n + r * .03), a.gain.setValueAtTime(.001, n + r * .03), a.gain.linearRampToValueAtTime(.07, n + r * .03 + .015), a.gain.exponentialRampToValueAtTime(.001, n + r * .03 + .18), i.connect(a), a.connect(t.destination), i.start(n + r * .03), i.stop(n + r * .03 + .2);
		});
	}
	playSpring() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(220, t), n.frequency.exponentialRampToValueAtTime(880, t + .22), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.12, t + .02), r.gain.exponentialRampToValueAtTime(.001, t + .25), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .26);
	}
	playCoin() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(880, t), n.frequency.setValueAtTime(1174.66, t + .045), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.07, t + .01), r.gain.exponentialRampToValueAtTime(.001, t + .16), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .17);
	}
	playPrism() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[659.25, 987.77].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain();
			i.type = "triangle", i.frequency.setValueAtTime(n, t + r * .04), a.gain.setValueAtTime(.001, t + r * .04), a.gain.linearRampToValueAtTime(.08, t + r * .04 + .015), a.gain.exponentialRampToValueAtTime(.001, t + r * .04 + .22), i.connect(a), a.connect(e.destination), i.start(t + r * .04), i.stop(t + r * .04 + .24);
		});
	}
	playPowerUp(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime;
		({
			speed: [
				392,
				523.25,
				659.25,
				783.99
			],
			invincible: [
				329.63,
				440,
				554.37,
				659.25
			],
			magnet: [
				293.66,
				440,
				587.33,
				880
			],
			beacon: [
				523.25,
				659.25,
				783.99,
				1046.5
			],
			feather: [
				440,
				587.33,
				739.99,
				987.77
			],
			shield: [
				349.23,
				440,
				523.25,
				698.46
			],
			time_dilation: [
				659.25,
				587.33,
				493.88,
				392
			],
			void_blink: [
				587.33,
				880,
				1174.66,
				1567.98
			]
		})[e].forEach((r, i) => {
			let a = t.createOscillator(), o = t.createGain();
			a.type = e === "beacon" || e === "feather" ? "sine" : "triangle", a.frequency.setValueAtTime(r, n + i * .045), o.gain.setValueAtTime(.001, n + i * .045), o.gain.linearRampToValueAtTime(.08, n + i * .045 + .015), o.gain.exponentialRampToValueAtTime(.001, n + i * .045 + .25), a.connect(o), o.connect(t.destination), a.start(n + i * .045), a.stop(n + i * .045 + .27);
		});
	}
	playSwitch() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			293.66,
			440,
			587.33
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain();
			i.type = "sine", i.frequency.setValueAtTime(n, t + r * .05), a.gain.setValueAtTime(.001, t + r * .05), a.gain.linearRampToValueAtTime(.09, t + r * .05 + .015), a.gain.exponentialRampToValueAtTime(.001, t + r * .05 + .25), i.connect(a), a.connect(e.destination), i.start(t + r * .05), i.stop(t + r * .05 + .27);
		});
	}
	playLumen(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime, r = [
			523.25,
			587.33,
			659.25,
			783.99,
			880,
			1046.5
		], i = r[e % r.length];
		[i, i * 1.5].forEach((e, r) => {
			let i = t.createOscillator(), a = t.createGain();
			i.type = r === 0 ? "sine" : "triangle", i.frequency.setValueAtTime(e, n + r * .045), a.gain.setValueAtTime(.001, n + r * .045), a.gain.linearRampToValueAtTime(r === 0 ? .11 : .06, n + r * .045 + .015), a.gain.exponentialRampToValueAtTime(.001, n + r * .045 + .34), i.connect(a), a.connect(t.destination), i.start(n + r * .045), i.stop(n + r * .045 + .36);
		});
	}
	playCheckpoint() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			440,
			554.37,
			659.25
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain();
			i.type = "sine", i.frequency.setValueAtTime(n, t + r * .06), a.gain.setValueAtTime(.001, t + r * .06), a.gain.linearRampToValueAtTime(.07, t + r * .06 + .015), a.gain.exponentialRampToValueAtTime(.001, t + r * .06 + .28), i.connect(a), a.connect(e.destination), i.start(t + r * .06), i.stop(t + r * .06 + .3);
		});
	}
	playInkWarp() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "triangle", n.frequency.setValueAtTime(620, t), n.frequency.exponentialRampToValueAtTime(195, t + .11), n.frequency.exponentialRampToValueAtTime(840, t + .24), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.11, t + .02), r.gain.exponentialRampToValueAtTime(.001, t + .27), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .29), [
			493.88,
			739.99,
			1108.73
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain(), o = t + r * .038;
			i.type = "sine", i.frequency.setValueAtTime(n, o), i.detune.setValueAtTime(r % 2 == 0 ? -14 : 16, o), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(.06, o + .01), a.gain.exponentialRampToValueAtTime(.001, o + .21), i.connect(a), a.connect(e.destination), i.start(o), i.stop(o + .23);
		});
	}
	playDeath() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sawtooth", n.frequency.setValueAtTime(190, t), n.frequency.exponentialRampToValueAtTime(55, t + .24), r.gain.setValueAtTime(.09, t), r.gain.exponentialRampToValueAtTime(.001, t + .26), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .27);
	}
	playInkBlobEncounter(e = "hit") {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime;
		if (e === "alert") {
			let e = t.createOscillator(), r = t.createGain();
			e.type = "triangle", e.frequency.setValueAtTime(142, n), e.frequency.exponentialRampToValueAtTime(206, n + .055), e.frequency.exponentialRampToValueAtTime(128, n + .14), r.gain.setValueAtTime(.001, n), r.gain.linearRampToValueAtTime(.06, n + .018), r.gain.exponentialRampToValueAtTime(.001, n + .16), e.connect(r), r.connect(t.destination), e.start(n), e.stop(n + .17);
			let i = .11, a = Math.floor(t.sampleRate * i), o = t.createBuffer(1, a, t.sampleRate), s = o.getChannelData(0);
			for (let e = 0; e < a; e++) s[e] = (Math.random() * 2 - 1) * (1 - e / a) ** 1.4;
			let c = t.createBufferSource();
			c.buffer = o;
			let l = t.createBiquadFilter();
			l.type = "bandpass", l.Q.value = 3, l.frequency.setValueAtTime(640, n), l.frequency.exponentialRampToValueAtTime(980, n + i);
			let u = t.createGain();
			u.gain.setValueAtTime(.04, n), u.gain.exponentialRampToValueAtTime(.001, n + i), c.connect(l), l.connect(u), u.connect(t.destination), c.start(n);
			return;
		}
		if (e === "disperse") {
			let e = .18, r = Math.floor(t.sampleRate * e), i = t.createBuffer(1, r, t.sampleRate), a = i.getChannelData(0);
			for (let e = 0; e < r; e++) a[e] = (Math.random() * 2 - 1) * (1 - e / r) ** 1.3;
			let o = t.createBufferSource();
			o.buffer = i;
			let s = t.createBiquadFilter();
			s.type = "bandpass", s.Q.value = 1.9, s.frequency.setValueAtTime(920, n), s.frequency.exponentialRampToValueAtTime(2700, n + e);
			let c = t.createGain();
			c.gain.setValueAtTime(.001, n), c.gain.linearRampToValueAtTime(.11, n + .014), c.gain.exponentialRampToValueAtTime(.001, n + e), o.connect(s), s.connect(c), c.connect(t.destination), o.start(n), [
				523.25,
				783.99,
				1046.5
			].forEach((e, r) => {
				let i = t.createOscillator(), a = t.createGain();
				i.type = r === 0 ? "triangle" : "sine";
				let o = n + r * .032;
				i.frequency.setValueAtTime(e * .86, o), i.frequency.exponentialRampToValueAtTime(e, o + .07), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(.085 - r * .015, o + .012), a.gain.exponentialRampToValueAtTime(.001, o + .22), i.connect(a), a.connect(t.destination), i.start(o), i.stop(o + .24);
			});
			return;
		}
		let r = .24, i = Math.floor(t.sampleRate * r), a = t.createBuffer(1, i, t.sampleRate), o = a.getChannelData(0);
		for (let e = 0; e < i; e++) o[e] = (Math.random() * 2 - 1) * (1 - e / i) ** 1.35;
		let s = t.createBufferSource();
		s.buffer = a;
		let c = t.createBiquadFilter();
		c.type = "bandpass", c.Q.value = 2.4, c.frequency.setValueAtTime(1180, n), c.frequency.exponentialRampToValueAtTime(240, n + r);
		let l = t.createGain();
		l.gain.setValueAtTime(.001, n), l.gain.linearRampToValueAtTime(.14, n + .014), l.gain.exponentialRampToValueAtTime(.001, n + r), s.connect(c), c.connect(l), l.connect(t.destination), s.start(n);
		let u = t.createOscillator(), d = t.createGain();
		u.type = "sawtooth", u.frequency.setValueAtTime(225, n), u.frequency.exponentialRampToValueAtTime(58, n + .24);
		let f = t.createBiquadFilter();
		f.type = "lowpass", f.frequency.setValueAtTime(1250, n), f.frequency.exponentialRampToValueAtTime(320, n + .24), d.gain.setValueAtTime(.09, n), d.gain.exponentialRampToValueAtTime(.001, n + .26), u.connect(f), f.connect(d), d.connect(t.destination), u.start(n), u.stop(n + .27);
		let p = t.createOscillator(), m = t.createGain();
		p.type = "triangle", p.frequency.setValueAtTime(132, n), p.frequency.exponentialRampToValueAtTime(42, n + .18), m.gain.setValueAtTime(.095, n), m.gain.exponentialRampToValueAtTime(.001, n + .2), p.connect(m), m.connect(t.destination), p.start(n), p.stop(n + .21);
	}
	playChapterFanfare(e, t) {
		let n = this.ensureContext();
		if (!n) return;
		let r = n.currentTime, i = Math.max(0, Math.min(1.6, t?.depthHint ?? .35)), a = t?.isLightBg ?? e === 0, o = y(t?.accent), s = n.createGain();
		s.gain.setValueAtTime(.88, r);
		let c = n.createBiquadFilter();
		c.type = "lowpass", c.Q.value = .7;
		let l = a ? 3100 + o * 600 : 4200 + i * 1300 + (1 - o) * 900;
		c.frequency.setValueAtTime(l, r);
		let u = n.createDynamicsCompressor();
		if (u.threshold.setValueAtTime(-14, r), u.ratio.setValueAtTime(4, r), s.connect(c), c.connect(u), u.connect(n.destination), i > .05) {
			let e = n.createDelay(.6);
			e.delayTime.setValueAtTime(.13 + i * .045, r);
			let t = n.createGain();
			t.gain.setValueAtTime(Math.min(.36, .1 + i * .17), r);
			let a = n.createBiquadFilter();
			a.type = "lowpass", a.frequency.setValueAtTime(2400 + i * 900, r);
			let o = n.createGain();
			o.gain.setValueAtTime(.16 + i * .12, r), c.connect(e), e.connect(a), a.connect(o), o.connect(u), a.connect(t), t.connect(e);
		}
		let d = 1 + i * .32, f;
		f = e === 0 ? [
			{
				freq: 130.81,
				time: 0,
				dur: 1.05,
				vel: .075,
				wave: "triangle"
			},
			{
				freq: 261.63,
				time: 0,
				dur: .34,
				vel: .095,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .25
			},
			{
				freq: 329.63,
				time: .085,
				dur: .34,
				vel: .095,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .25
			},
			{
				freq: 392,
				time: .17,
				dur: .36,
				vel: .1,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .28
			},
			{
				freq: 493.88,
				time: .255,
				dur: .42,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 523.25,
				time: .34,
				dur: .95,
				vel: .11,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .22
			},
			{
				freq: 392,
				time: .34,
				dur: .95,
				vel: .065,
				wave: "triangle"
			},
			{
				freq: 659.25,
				time: .43,
				dur: 1.05,
				vel: .085,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .15
			}
		] : e === 1 ? [
			{
				freq: 146.83,
				time: 0,
				dur: .9,
				vel: .07,
				wave: "triangle"
			},
			{
				freq: 293.66,
				time: 0,
				dur: .26,
				vel: .09,
				wave: "sine",
				harmonicRatio: 3,
				harmonicLevel: .22
			},
			{
				freq: 369.99,
				time: .07,
				dur: .26,
				vel: .09,
				wave: "sine",
				harmonicRatio: 3,
				harmonicLevel: .24
			},
			{
				freq: 440,
				time: .135,
				dur: .28,
				vel: .095,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .28
			},
			{
				freq: 554.37,
				time: .195,
				dur: .32,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .3
			},
			{
				freq: 622.25,
				time: .25,
				dur: .34,
				vel: .085,
				wave: "sine",
				detuneCents: 6
			},
			{
				freq: 587.33,
				time: .31,
				dur: 1.05,
				vel: .11,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .24,
				detuneCents: -4
			},
			{
				freq: 739.99,
				time: .36,
				dur: 1.05,
				vel: .09,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 880,
				time: .41,
				dur: 1.15,
				vel: .085,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .18
			}
		] : e === 2 ? [
			{
				freq: 329.63,
				time: 0,
				dur: .32,
				vel: .09,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 493.88,
				time: .075,
				dur: .32,
				vel: .085,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 392,
				time: .15,
				dur: .32,
				vel: .09,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 587.33,
				time: .225,
				dur: .34,
				vel: .085,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 440,
				time: .3,
				dur: .36,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 164.81,
				time: .39,
				dur: 1.25,
				vel: .085,
				wave: "triangle"
			},
			{
				freq: 329.63,
				time: .39,
				dur: 1.2,
				vel: .075,
				wave: "sine"
			},
			{
				freq: 493.88,
				time: .42,
				dur: 1.2,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 739.99,
				time: .45,
				dur: 1.25,
				vel: .075,
				wave: "sine",
				detuneCents: 5
			},
			{
				freq: 830.61,
				time: .48,
				dur: 1.35,
				vel: .09,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .18
			}
		] : e === 3 ? [
			{
				freq: 196,
				time: 0,
				dur: 1.55,
				vel: .09,
				wave: "sawtooth",
				detuneCents: -4
			},
			{
				freq: 293.66,
				time: .06,
				dur: .42,
				vel: .09,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .22
			},
			{
				freq: 392,
				time: .15,
				dur: .42,
				vel: .095,
				wave: "triangle",
				harmonicRatio: 2,
				harmonicLevel: .24
			},
			{
				freq: 440,
				time: .24,
				dur: .38,
				vel: .09,
				wave: "sine"
			},
			{
				freq: 493.88,
				time: .32,
				dur: .45,
				vel: .095,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 587.33,
				time: .41,
				dur: .52,
				vel: .1,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .25
			},
			{
				freq: 392,
				time: .52,
				dur: 1.4,
				vel: .085,
				wave: "sawtooth",
				detuneCents: 4
			},
			{
				freq: 493.88,
				time: .54,
				dur: 1.4,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 587.33,
				time: .56,
				dur: 1.45,
				vel: .085,
				wave: "sine"
			},
			{
				freq: 783.99,
				time: .58,
				dur: 1.55,
				vel: .1,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 1174.66,
				time: .64,
				dur: 1.35,
				vel: .055,
				wave: "sine",
				detuneCents: 7
			}
		] : e === 5 ? [
			{
				freq: 110,
				time: 0,
				dur: 1.75,
				vel: .075,
				wave: "triangle"
			},
			{
				freq: 220,
				time: 0,
				dur: 1.65,
				vel: .08,
				wave: "sine",
				harmonicRatio: 1.5,
				harmonicLevel: .25
			},
			{
				freq: 329.63,
				time: .08,
				dur: .38,
				vel: .085,
				wave: "sine",
				detuneCents: -7
			},
			{
				freq: 415.3,
				time: .16,
				dur: .38,
				vel: .09,
				wave: "triangle",
				detuneCents: 7
			},
			{
				freq: 523.25,
				time: .24,
				dur: .42,
				vel: .09,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .24
			},
			{
				freq: 659.25,
				time: .32,
				dur: .46,
				vel: .095,
				wave: "sine",
				detuneCents: -5
			},
			{
				freq: 830.61,
				time: .4,
				dur: .55,
				vel: .095,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 1244.51,
				time: .48,
				dur: .65,
				vel: .07,
				wave: "sine",
				harmonicRatio: 1.5,
				harmonicLevel: .18
			},
			{
				freq: 440,
				time: .56,
				dur: 1.5,
				vel: .075,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 659.25,
				time: .58,
				dur: 1.55,
				vel: .08,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 830.61,
				time: .6,
				dur: 1.6,
				vel: .085,
				wave: "sine"
			},
			{
				freq: 987.77,
				time: .63,
				dur: 1.65,
				vel: .075,
				wave: "sine",
				detuneCents: 8
			},
			{
				freq: 1318.51,
				time: .66,
				dur: 1.75,
				vel: .065,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .16
			}
		] : e === 6 ? [
			{
				freq: 164.81,
				time: 0,
				dur: 1.8,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 246.94,
				time: .05,
				dur: 1.7,
				vel: .075,
				wave: "sine"
			},
			{
				freq: 329.63,
				time: .1,
				dur: .4,
				vel: .09,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 415.3,
				time: .17,
				dur: .42,
				vel: .09,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 493.88,
				time: .24,
				dur: .44,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .22
			},
			{
				freq: 622.25,
				time: .31,
				dur: .48,
				vel: .095,
				wave: "sine"
			},
			{
				freq: 739.99,
				time: .38,
				dur: .56,
				vel: .1,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 987.77,
				time: .46,
				dur: .68,
				vel: .085,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 659.25,
				time: .54,
				dur: 1.65,
				vel: .085,
				wave: "sine",
				detuneCents: -5
			},
			{
				freq: 830.61,
				time: .57,
				dur: 1.7,
				vel: .085,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 1108.73,
				time: .6,
				dur: 1.75,
				vel: .075,
				wave: "sine"
			},
			{
				freq: 1318.51,
				time: .64,
				dur: 1.85,
				vel: .07,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .16
			}
		] : e === 7 || e === 8 ? [
			{
				freq: 146.83,
				time: 0,
				dur: 1.85,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 220,
				time: .05,
				dur: 1.75,
				vel: .075,
				wave: "sine"
			},
			{
				freq: 293.66,
				time: .1,
				dur: .42,
				vel: .09,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 369.99,
				time: .17,
				dur: .44,
				vel: .09,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 440,
				time: .24,
				dur: .46,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .22
			},
			{
				freq: 554.37,
				time: .31,
				dur: .5,
				vel: .095,
				wave: "sine"
			},
			{
				freq: 659.25,
				time: .38,
				dur: .58,
				vel: .1,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 880,
				time: .46,
				dur: .72,
				vel: .085,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 587.33,
				time: .54,
				dur: 1.7,
				vel: .085,
				wave: "sine",
				detuneCents: -5
			},
			{
				freq: 739.99,
				time: .57,
				dur: 1.75,
				vel: .085,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 1174.66,
				time: .62,
				dur: 1.85,
				vel: .07,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .16
			}
		] : e >= 85 ? [
			{
				freq: 146.83,
				time: 0,
				dur: 1.9,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 220,
				time: .04,
				dur: 1.8,
				vel: .075,
				wave: "sine"
			},
			{
				freq: 329.63,
				time: .08,
				dur: .42,
				vel: .09,
				wave: "sine",
				detuneCents: -6
			},
			{
				freq: 440,
				time: .15,
				dur: .44,
				vel: .09,
				wave: "triangle",
				detuneCents: 6
			},
			{
				freq: 587.33,
				time: .22,
				dur: .48,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .22
			},
			{
				freq: 739.99,
				time: .3,
				dur: .54,
				vel: .095,
				wave: "sine"
			},
			{
				freq: 987.77,
				time: .38,
				dur: .65,
				vel: .1,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 1174.66,
				time: .46,
				dur: .8,
				vel: .085,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 1479.98,
				time: .55,
				dur: 1.85,
				vel: .075,
				wave: "sine",
				detuneCents: 6
			}
		] : e >= 73 ? [
			{
				freq: 185,
				time: 0,
				dur: 1.5,
				vel: .08,
				wave: "triangle"
			},
			{
				freq: 277.18,
				time: .07,
				dur: .36,
				vel: .09,
				wave: "sine",
				detuneCents: -5
			},
			{
				freq: 329.63,
				time: .14,
				dur: .38,
				vel: .09,
				wave: "triangle",
				detuneCents: 5
			},
			{
				freq: 440,
				time: .22,
				dur: .42,
				vel: .095,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .2
			},
			{
				freq: 554.37,
				time: .31,
				dur: .48,
				vel: .095,
				wave: "sine"
			},
			{
				freq: 739.99,
				time: .4,
				dur: 1.4,
				vel: .09,
				wave: "sine",
				detuneCents: 4
			},
			{
				freq: 1108.73,
				time: .48,
				dur: 1.5,
				vel: .065,
				wave: "sine",
				harmonicRatio: 2,
				harmonicLevel: .15
			}
		] : [
			{
				freq: 261.63,
				time: 0,
				dur: .75,
				vel: .08,
				wave: "sine"
			},
			{
				freq: 329.63,
				time: .07,
				dur: .75,
				vel: .08,
				wave: "sine"
			},
			{
				freq: 392,
				time: .14,
				dur: .8,
				vel: .085,
				wave: "triangle"
			},
			{
				freq: 523.25,
				time: .21,
				dur: .9,
				vel: .09,
				wave: "sine"
			},
			{
				freq: 659.25,
				time: .28,
				dur: 1,
				vel: .08,
				wave: "sine"
			}
		], f.forEach((e) => {
			let t = r + e.time, i = e.dur * d, a = e.wave === "sawtooth" ? .065 : .018, c = n.createOscillator(), l = n.createGain();
			if (c.type = e.wave, c.frequency.setValueAtTime(e.freq, t), e.detuneCents && c.detune.setValueAtTime(e.detuneCents, t), e.wave === "sawtooth") {
				let e = n.createBiquadFilter();
				e.type = "lowpass", e.frequency.setValueAtTime(650, t), e.frequency.exponentialRampToValueAtTime(2100 + o * 600, t + .16), e.frequency.exponentialRampToValueAtTime(900, t + i), c.connect(e), e.connect(l);
			} else c.connect(l);
			if (l.gain.setValueAtTime(8e-4, t), l.gain.linearRampToValueAtTime(e.vel, t + a), l.gain.exponentialRampToValueAtTime(8e-4, t + i), l.connect(s), c.start(t), c.stop(t + i + .04), e.harmonicRatio && e.harmonicLevel) {
				let r = n.createOscillator(), o = n.createGain();
				r.type = "sine", r.frequency.setValueAtTime(e.freq * e.harmonicRatio, t), o.gain.setValueAtTime(8e-4, t), o.gain.linearRampToValueAtTime(e.vel * e.harmonicLevel, t + a * .8), o.gain.exponentialRampToValueAtTime(8e-4, t + i * .72), r.connect(o), o.connect(s), r.start(t), r.stop(t + i * .75 + .03);
			}
		});
	}
	playPortalProximityHum(e, t = 2) {
		if (t < 2) return;
		let n = this.ensureContext();
		if (!n) return;
		let r = n.currentTime, i = Math.max(.1, Math.min(1, e)), a = t === 6 ? 349.23 : t === 5 ? 311.13 : t === 4 ? 293.66 : t === 3 ? 246.94 : 220;
		[a, a * 1.5].forEach((e, t) => {
			let a = n.createOscillator(), o = n.createGain();
			a.type = "sine", a.frequency.setValueAtTime(e * .99, r), a.frequency.exponentialRampToValueAtTime(e * 1.02, r + .45), o.gain.setValueAtTime(8e-4, r), o.gain.linearRampToValueAtTime((t === 0 ? .022 : .013) * i, r + .14), o.gain.exponentialRampToValueAtTime(8e-4, r + .56), a.connect(o), o.connect(n.destination), a.start(r), a.stop(r + .58);
		});
	}
	playInkPortal(e = 0, t, n = !1, r = 1) {
		let i = this.ensureContext();
		if (!i) return;
		let a = i.currentTime, o = r >= 2, s = n ? .62 : o ? .52 : .42, c = Math.floor(i.sampleRate * s), l = i.createBuffer(1, c, i.sampleRate), u = l.getChannelData(0);
		for (let e = 0; e < c; e++) {
			let t = e / c, n = Math.sin(Math.PI * t ** .72);
			u[e] = (Math.random() * 2 - 1) * n;
		}
		let d = i.createBufferSource();
		d.buffer = l;
		let f = i.createBiquadFilter();
		f.type = "bandpass", f.Q.value = n ? 2.8 : o ? 2.5 : 2.3, f.frequency.setValueAtTime(o ? 240 : 280, a), f.frequency.exponentialRampToValueAtTime(n ? 2800 : o ? 2400 : 2100, a + s * .48), f.frequency.exponentialRampToValueAtTime(640, a + s);
		let p = i.createGain();
		p.gain.setValueAtTime(.001, a), p.gain.linearRampToValueAtTime(n ? .15 : o ? .135 : .12, a + .05), p.gain.exponentialRampToValueAtTime(.001, a + s), d.connect(f), f.connect(p), p.connect(i.destination), d.start(a);
		let m = n ? 146.83 : o ? 164.81 : 196, h = o ? [
			m * .5,
			m,
			m * 1.5
		] : [m, m * 1.5];
		h.forEach((e, t) => {
			let n = i.createOscillator(), r = i.createGain();
			n.type = t <= +!!o ? "triangle" : "sine", n.frequency.setValueAtTime(e, a), n.frequency.exponentialRampToValueAtTime(e * 2, a + (o ? .36 : .28)), t === h.length - 1 && n.detune.setValueAtTime(7, a), r.gain.setValueAtTime(.001, a), r.gain.linearRampToValueAtTime(t === 0 ? .095 : t === 1 ? .075 : .06, a + .045), r.gain.exponentialRampToValueAtTime(.001, a + (o ? .52 : .42)), n.connect(r), r.connect(i.destination), n.start(a), n.stop(a + (o ? .55 : .44));
		}), (r === 6 ? [
			739.99,
			987.77,
			1318.51,
			1661.22,
			1975.53
		] : r === 5 ? [
			622.25,
			830.61,
			1108.73,
			1479.98
		] : r === 4 ? [
			659.25,
			880,
			1174.66,
			1479.98,
			1760
		] : r === 3 ? [
			587.33,
			880,
			1174.66,
			1567.98
		] : o ? [
			659.25,
			987.77,
			1318.51,
			1661.22
		] : [
			783.99,
			1046.5,
			1318.51
		]).forEach((e, t) => {
			let n = i.createOscillator(), r = i.createGain(), o = a + .04 + t * .045;
			n.type = "sine", n.frequency.setValueAtTime(e * .92, o), n.frequency.exponentialRampToValueAtTime(e * 1.06, o + .14), r.gain.setValueAtTime(.001, o), r.gain.linearRampToValueAtTime(.046 - t * .007, o + .015), r.gain.exponentialRampToValueAtTime(.001, o + .22), n.connect(r), r.connect(i.destination), n.start(o), n.stop(o + .24);
		}), typeof window < "u" ? (this.inkPortalFanfareTimer !== null && window.clearTimeout(this.inkPortalFanfareTimer), this.inkPortalFanfareTimer = window.setTimeout(() => {
			this.inkPortalFanfareTimer = null, this.muted || this.playChapterFanfare(e, t);
		}, o ? 175 : 140)) : this.playChapterFanfare(e, t);
	}
	playPortal(e = 0, t, n = !1, r = 1) {
		this.playInkPortal(e, t, n, r);
	}
	playAscensionChord() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			196,
			293.66,
			392,
			493.88,
			587.33,
			783.99
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain();
			i.type = r < 2 ? "triangle" : "sine", i.frequency.setValueAtTime(n * .98, t + r * .09), i.frequency.exponentialRampToValueAtTime(n, t + r * .09 + .4), a.gain.setValueAtTime(.001, t + r * .09), a.gain.linearRampToValueAtTime(.065, t + r * .09 + .12), a.gain.exponentialRampToValueAtTime(.001, t + 2.4), i.connect(a), a.connect(e.destination), i.start(t + r * .09), i.stop(t + 2.45);
		});
	}
	playDialogueBlip() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(440, t), n.frequency.exponentialRampToValueAtTime(660, t + .08), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.055, t + .015), r.gain.exponentialRampToValueAtTime(.001, t + .14), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .15);
	}
	playHintToggle(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime;
		(e ? [523.25, 783.99] : [587.33, 440]).forEach((r, i) => {
			let a = t.createOscillator(), o = t.createGain(), s = n + i * .045;
			a.type = "sine", a.frequency.setValueAtTime(r, s), o.gain.setValueAtTime(.001, s), o.gain.linearRampToValueAtTime(e ? .055 : .04, s + .012), o.gain.exponentialRampToValueAtTime(.001, s + .22), a.connect(o), o.connect(t.destination), a.start(s), a.stop(s + .24);
		});
	}
	playAchievementUnlock() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = [
			523.25,
			659.25,
			783.99,
			1046.5
		];
		n.forEach((r, i) => {
			let a = e.createOscillator(), o = e.createGain(), s = t + i * .06;
			a.type = i === n.length - 1 ? "triangle" : "sine", a.frequency.setValueAtTime(r, s), o.gain.setValueAtTime(.001, s), o.gain.linearRampToValueAtTime(i === n.length - 1 ? .08 : .055, s + .015), o.gain.exponentialRampToValueAtTime(.001, s + .36), a.connect(o), o.connect(e.destination), a.start(s), a.stop(s + .38);
		});
	}
	playShopPurchase() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = [
			587.33,
			739.99,
			880,
			1174.66
		];
		n.forEach((r, i) => {
			let a = e.createOscillator(), o = e.createGain(), s = t + i * .045;
			a.type = i === n.length - 1 ? "triangle" : "sine", a.frequency.setValueAtTime(r, s), o.gain.setValueAtTime(.001, s), o.gain.linearRampToValueAtTime(.075, s + .012), o.gain.exponentialRampToValueAtTime(.001, s + .28), a.connect(o), o.connect(e.destination), a.start(s), a.stop(s + .3);
		});
	}
	playShopEquip() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(523.25, t), n.frequency.exponentialRampToValueAtTime(659.25, t + .08), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.06, t + .01), r.gain.exponentialRampToValueAtTime(.001, t + .14), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .16);
	}
	playQuestComplete() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = [
			440,
			554.37,
			659.25,
			880
		];
		n.forEach((r, i) => {
			let a = e.createOscillator(), o = e.createGain(), s = t + i * .055;
			a.type = i === n.length - 1 ? "triangle" : "sine", a.frequency.setValueAtTime(r, s), o.gain.setValueAtTime(.001, s), o.gain.linearRampToValueAtTime(.075, s + .014), o.gain.exponentialRampToValueAtTime(.001, s + .34), a.connect(o), o.connect(e.destination), a.start(s), a.stop(s + .36);
		});
	}
	playGravityFlip(e) {
		let t = this.ensureContext();
		if (!t) return;
		let n = t.currentTime, r = t.createOscillator(), i = t.createGain();
		r.type = "sine", e ? (r.frequency.setValueAtTime(240, n), r.frequency.exponentialRampToValueAtTime(640, n + .19)) : (r.frequency.setValueAtTime(620, n), r.frequency.exponentialRampToValueAtTime(230, n + .19)), i.gain.setValueAtTime(.001, n), i.gain.linearRampToValueAtTime(.095, n + .02), i.gain.exponentialRampToValueAtTime(.001, n + .22), r.connect(i), i.connect(t.destination), r.start(n), r.stop(n + .24);
	}
	playEchoSpawn() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			440,
			659.25,
			880
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain(), o = t + r * .032;
			i.type = "sine", i.frequency.setValueAtTime(n, o), i.detune.setValueAtTime(r % 2 == 0 ? -8 : 8, o), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(.065, o + .014), a.gain.exponentialRampToValueAtTime(.001, o + .26), i.connect(a), a.connect(e.destination), i.start(o), i.stop(o + .28);
		});
	}
	playInkCast() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "triangle", n.frequency.setValueAtTime(340, t), n.frequency.exponentialRampToValueAtTime(160, t + .12), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.1, t + .012), r.gain.exponentialRampToValueAtTime(.001, t + .15), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .16);
	}
	playInkStream() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime, n = e.createOscillator(), r = e.createGain();
		n.type = "sine", n.frequency.setValueAtTime(329.63, t), n.frequency.exponentialRampToValueAtTime(987.77, t + .24), r.gain.setValueAtTime(.001, t), r.gain.linearRampToValueAtTime(.085, t + .03), r.gain.exponentialRampToValueAtTime(.001, t + .28), n.connect(r), r.connect(e.destination), n.start(t), n.stop(t + .3);
	}
	playSealShatter() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			523.25,
			783.99,
			1046.5,
			1318.51
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain(), o = t + r * .025;
			i.type = r === 0 ? "triangle" : "sine", i.frequency.setValueAtTime(n, o), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(.085, o + .012), a.gain.exponentialRampToValueAtTime(.001, o + .32), i.connect(a), a.connect(e.destination), i.start(o), i.stop(o + .34);
		});
	}
	playBossDefeat() {
		let e = this.ensureContext();
		if (!e) return;
		let t = e.currentTime;
		[
			220,
			329.63,
			440,
			659.25,
			880,
			1318.51
		].forEach((n, r) => {
			let i = e.createOscillator(), a = e.createGain(), o = t + r * .055;
			i.type = r < 2 ? "triangle" : "sine", i.frequency.setValueAtTime(n, o), a.gain.setValueAtTime(.001, o), a.gain.linearRampToValueAtTime(.09, o + .02), a.gain.exponentialRampToValueAtTime(.001, o + .72), i.connect(a), a.connect(e.destination), i.start(o), i.stop(o + .75);
		});
	}
	ensureAmbientMasterGain(e) {
		if (!this.ambientMasterGain) {
			let t = e.createGain();
			t.gain.setValueAtTime(this.ambientDucked ? .3 : 1, e.currentTime), t.connect(e.destination), this.ambientMasterGain = t;
		}
		return this.ambientMasterGain;
	}
	getOrCreateNoiseBuffer(e) {
		if (this.noiseBuffer && this.noiseBuffer.sampleRate === e.sampleRate) return this.noiseBuffer;
		let t = Math.floor(e.sampleRate * 4), n = e.createBuffer(1, t, e.sampleRate), r = n.getChannelData(0), i = 0;
		for (let e = 0; e < t; e++) {
			let t = Math.random() * 2 - 1;
			i = (i + .025 * t) / 1.025, r[e] = i * 1.6;
		}
		let a = Math.min(Math.floor(e.sampleRate * .12), Math.floor(t * .15));
		for (let e = 0; e < a; e++) {
			let n = e / a, i = t - a + e, o = r[i] * (1 - n) + r[e] * n;
			r[e] = o, r[i] = o;
		}
		return this.noiseBuffer = n, n;
	}
	syncPendingAmbientIfRunning() {
		if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running" || !this.pendingAmbient) return;
		let { trackId: e, warmth: t, stageIntensity: n } = this.pendingAmbient;
		e === "silent" ? this.activeAmbient &&= (this.fadeOutAmbientInstance(this.activeAmbient, .7), null) : this.activeAmbient && this.activeAmbient.trackId === e || this.startOrCrossfadeAmbient(e, t, n);
	}
	getCurrentAmbientTrack() {
		return this.pendingAmbient?.trackId ?? "silent";
	}
	setAmbientDucked(e) {
		if (this.ambientDucked = e, !this.ctx || !this.ambientMasterGain) return;
		let t = this.ctx.currentTime;
		try {
			this.ambientMasterGain.gain.cancelScheduledValues(t), this.ambientMasterGain.gain.setValueAtTime(this.ambientMasterGain.gain.value, t), this.ambientMasterGain.gain.linearRampToValueAtTime(e ? .3 : 1, t + .35);
		} catch {}
	}
	setAmbientTrack(e, t, n = .5) {
		let r = y(t?.accent), i = Math.max(0, Math.min(1, n));
		if (this.pendingAmbient = {
			trackId: e,
			warmth: r,
			stageIntensity: i
		}, this.muted || this.pageHidden) return;
		let a = this.ctx;
		if (a && a.state === "running") {
			if (e === "silent") this.activeAmbient &&= (this.fadeOutAmbientInstance(this.activeAmbient, .9), null);
			else if (this.activeAmbient && this.activeAmbient.trackId === e) {
				if (this.activeAmbient.toneFilter) {
					let t = a.currentTime, n = e === "act1_ink" ? 320 + r * 140 : e === "act1_blueprint" ? 430 + r * 170 : e === "act2_liminal" ? 760 + r * 260 : e === "act3_ethereal" ? 1150 + r * 420 + i * 260 : e === "act4_sovereign" ? 1280 + r * 440 + i * 320 : e === "act5_unwritten" ? 920 + r * 320 + i * 260 : e === "act6_singularity" ? 1440 + r * 480 + i * 340 : 580 + r * 180;
					try {
						this.activeAmbient.toneFilter.frequency.cancelScheduledValues(t), this.activeAmbient.toneFilter.frequency.setValueAtTime(this.activeAmbient.toneFilter.frequency.value, t), this.activeAmbient.toneFilter.frequency.linearRampToValueAtTime(n, t + .8);
					} catch {}
				}
			} else this.startOrCrossfadeAmbient(e, r, i);
		}
	}
	disposeAmbientInstanceNodes(e) {
		e.cleanupTimer !== null && typeof window < "u" && (window.clearTimeout(e.cleanupTimer), e.cleanupTimer = null), e.intervals.forEach((e) => {
			typeof window < "u" && window.clearInterval(e);
		}), e.intervals = [], e.stoppables.forEach((e) => {
			try {
				e.stop();
			} catch {}
		}), e.nodes.forEach((e) => {
			try {
				e.disconnect();
			} catch {}
		});
		try {
			e.gain.disconnect();
		} catch {}
		this.fadingAmbients.delete(e);
	}
	fadeOutAmbientInstance(e, t = 1.15) {
		if (e.intervals.forEach((e) => {
			typeof window < "u" && window.clearInterval(e);
		}), e.intervals = [], !this.ctx) {
			this.disposeAmbientInstanceNodes(e);
			return;
		}
		this.fadingAmbients.add(e);
		let n = this.ctx.currentTime;
		try {
			let r = e.gain.gain;
			typeof r.cancelAndHoldAtTime == "function" ? r.cancelAndHoldAtTime(n) : (r.cancelScheduledValues(n), r.setValueAtTime(Math.max(0, r.value), n)), r.linearRampToValueAtTime(0, n + t);
		} catch {}
		e.stoppables.forEach((e) => {
			try {
				e.stop(n + t + .05);
			} catch {}
		}), typeof window < "u" ? e.cleanupTimer = window.setTimeout(() => {
			this.disposeAmbientInstanceNodes(e);
		}, Math.ceil((t + .18) * 1e3)) : this.disposeAmbientInstanceNodes(e);
	}
	teardownAllAmbientImmediate() {
		this.activeAmbient &&= (this.disposeAmbientInstanceNodes(this.activeAmbient), null), Array.from(this.fadingAmbients).forEach((e) => {
			this.disposeAmbientInstanceNodes(e);
		}), this.fadingAmbients.clear();
	}
	startOrCrossfadeAmbient(e, t, n) {
		let r = this.ctx;
		if (!r || this.muted || this.pageHidden || e === "silent") return;
		this.fadingAmbients.size >= 2 && Array.from(this.fadingAmbients).forEach((e) => {
			this.disposeAmbientInstanceNodes(e);
		}), this.activeAmbient &&= (this.fadeOutAmbientInstance(this.activeAmbient, .95), null);
		let i = this.ensureAmbientMasterGain(r), a = r.currentTime, o = r.createGain();
		o.gain.setValueAtTime(1e-4, a), o.connect(i);
		let s = r.createGain();
		s.gain.setValueAtTime(.84, a), s.connect(o);
		let c = [], l = [o, s], u = [], d = null, f = .03, p = (e, t, n, i, o) => {
			let s = r.createOscillator(), u = r.createGain();
			return s.type = e, s.frequency.setValueAtTime(t, a), n !== 0 && s.detune.setValueAtTime(n, a), u.gain.setValueAtTime(i, a), s.connect(u), u.connect(o), s.start(a), c.push(s), l.push(s, u), s;
		}, m = (e, t, n, i = "sine") => {
			let o = r.createOscillator(), s = r.createGain();
			o.type = i, o.frequency.setValueAtTime(e, a), s.gain.setValueAtTime(t, a), o.connect(s), s.connect(n), o.start(a), c.push(o), l.push(o, s);
		};
		if (e === "title") f = .022, d = r.createBiquadFilter(), d.type = "lowpass", d.frequency.setValueAtTime(520 + t * 160, a), d.connect(s), l.push(d), p("sine", 146.83, -3, .36, d), p("triangle", 220, 4, .18, d), p("sine", 329.63, -2, .11, d), m(.08, 110, d.frequency), m(.06, .14, s.gain);
		else if (e === "act1_ink") {
			f = .028, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.1, a), d.frequency.setValueAtTime(340 + t * 140, a), d.connect(s), l.push(d), p("sine", 146.83, -4, .34, d), p("sine", 220, 5, .22, d), p("triangle", 261.63, -5, .1, d), m(.09, 85, d.frequency), m(.075, .16, s.gain);
			let e = r.createBufferSource();
			e.buffer = this.getOrCreateNoiseBuffer(r), e.loop = !0;
			let n = r.createBiquadFilter();
			n.type = "bandpass", n.frequency.setValueAtTime(320, a), n.Q.setValueAtTime(1.8, a);
			let i = r.createGain();
			if (i.gain.setValueAtTime(.045, a), e.connect(n), n.connect(i), i.connect(d), e.start(a), c.push(e), l.push(e, n, i), m(.055, 95, n.frequency), typeof window < "u") {
				let e = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running" || Math.random() > .58) return;
					let e = this.ctx.currentTime, t = this.ctx.createOscillator(), n = this.ctx.createBiquadFilter(), r = this.ctx.createGain(), i = [
						440,
						523.25,
						587.33,
						659.25
					][Math.floor(Math.random() * 4)];
					t.type = "sine", t.frequency.setValueAtTime(i, e), t.frequency.exponentialRampToValueAtTime(i * 1.38, e + .14), n.type = "bandpass", n.frequency.setValueAtTime(i * 1.15, e), n.Q.setValueAtTime(3, e), r.gain.setValueAtTime(1e-4, e), r.gain.linearRampToValueAtTime(.11, e + .015), r.gain.exponentialRampToValueAtTime(1e-4, e + .28), t.connect(n), n.connect(r), r.connect(o), t.start(e), t.stop(e + .3);
				}, 2500);
				u.push(e);
			}
		} else if (e === "act1_blueprint") {
			if (f = .03, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.4, a), d.frequency.setValueAtTime(430 + t * 170, a), d.connect(s), l.push(d), p("sine", 164.81, -4, .32, d), p("sine", 246.94, 5, .2, d), p("triangle", 293.66, -4, .11, d), m(.11, 105, d.frequency), m(.07, .15, s.gain), typeof window < "u") {
				let e = 0, t = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running") return;
					let t = this.ctx.currentTime, n = this.ctx.createOscillator(), r = this.ctx.createGain(), i = [
						329.63,
						392,
						293.66,
						493.88
					], a = i[e % i.length];
					e += 1, n.type = "triangle", n.frequency.setValueAtTime(a, t), r.gain.setValueAtTime(1e-4, t), r.gain.linearRampToValueAtTime(.07, t + .015), r.gain.exponentialRampToValueAtTime(1e-4, t + .48), n.connect(r), r.connect(d ?? o), n.start(t), n.stop(t + .52);
				}, 1750);
				u.push(t);
			}
		} else if (e === "sanctuary") f = .034, d = r.createBiquadFilter(), d.type = "lowpass", d.frequency.setValueAtTime(720 + t * 180, a), d.connect(s), l.push(d), p("triangle", 130.81, -3, .34, d), p("sine", 196, 4, .24, d), p("sine", 293.66, -2, .16, d), m(.09, 140, d.frequency), m(.065, .14, s.gain);
		else if (e === "act2_liminal") {
			if (f = .032, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.3, a), d.frequency.setValueAtTime(760 + t * 260, a), d.connect(s), l.push(d), p("sine", 98, -4, .3, d), p("triangle", 146.83, 6, .2, d), p("sine", 220, -7, .16, d), p("sine", 293.66, 8, .1, d), m(.1, 200, d.frequency), m(.07, .15, s.gain), typeof window < "u") {
				let e = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running" || Math.random() > .65) return;
					let e = this.ctx.currentTime, t = this.ctx.createOscillator(), n = this.ctx.createGain(), r = [
						587.33,
						659.25,
						783.99,
						880,
						1174.66
					], i = r[Math.floor(Math.random() * r.length)];
					t.type = "sine", t.frequency.setValueAtTime(i, e), n.gain.setValueAtTime(1e-4, e), n.gain.linearRampToValueAtTime(.075, e + .08), n.gain.exponentialRampToValueAtTime(1e-4, e + 1.55), t.connect(n), n.connect(o), t.start(e), t.stop(e + 1.6);
				}, 2600);
				u.push(e);
			}
		} else if (e === "act3_ethereal") {
			if (f = .032, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.4, a), d.frequency.setValueAtTime(1150 + t * 420 + n * 260, a), d.connect(s), l.push(d), p("sine", 130.81, -4, .28, d), p("triangle", 196, 7, .18, d), p("sine", 246.94, -8, .13, d), p("triangle", 293.66, 9, .11, d), p("sine", 329.63, -5, .1, d), p("sine", 523.25, 6, .05 + n * .03, d), m(.085, 320, d.frequency), m(.065, .15, s.gain), typeof window < "u") {
				let e = 0, t = [
					783.99,
					987.77,
					1046.5,
					1174.66,
					1318.51,
					1567.98
				], n = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running") return;
					let n = this.ctx.currentTime, r = this.ctx.createOscillator(), i = this.ctx.createOscillator(), a = this.ctx.createGain(), s = t[(e + Math.floor(Math.random() * 2)) % t.length];
					e += 1, r.type = "sine", r.frequency.setValueAtTime(s, n), i.type = "sine", i.frequency.setValueAtTime(s * 1.5, n), a.gain.setValueAtTime(1e-4, n), a.gain.linearRampToValueAtTime(.06, n + .14), a.gain.exponentialRampToValueAtTime(1e-4, n + 2.1), r.connect(a), i.connect(a), a.connect(o), r.start(n), i.start(n), r.stop(n + 2.15), i.stop(n + 2.15);
				}, 2150);
				u.push(n);
			}
		} else if (e === "act4_sovereign") {
			if (f = .034, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.3, a), d.frequency.setValueAtTime(1280 + t * 440 + n * 320, a), d.connect(s), l.push(d), p("sine", 146.83, -4, .28, d), p("triangle", 220, 5, .18, d), p("sine", 277.18, -7, .13, d), p("triangle", 329.63, 7, .11, d), p("sine", 369.99, -5, .1, d), p("sine", 587.33, 6, .055 + n * .03, d), m(.075, 360, d.frequency), m(.06, .14, s.gain), typeof window < "u") {
				let e = 0, t = [
					587.33,
					739.99,
					880,
					1108.73,
					1318.51,
					1479.98
				], n = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running") return;
					let n = this.ctx.currentTime, r = this.ctx.createOscillator(), i = this.ctx.createOscillator(), a = this.ctx.createGain(), s = t[(e + Math.floor(Math.random() * 2)) % t.length];
					e += 1, r.type = "sine", r.frequency.setValueAtTime(s, n), i.type = "triangle", i.frequency.setValueAtTime(s * 1.5, n), a.gain.setValueAtTime(1e-4, n), a.gain.linearRampToValueAtTime(.055, n + .12), a.gain.exponentialRampToValueAtTime(1e-4, n + 2.25), r.connect(a), i.connect(a), a.connect(o), r.start(n), i.start(n), r.stop(n + 2.3), i.stop(n + 2.3);
				}, 1950);
				u.push(n);
			}
		} else if (e === "act5_unwritten") {
			if (f = .032, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.5, a), d.frequency.setValueAtTime(920 + t * 320 + n * 260, a), d.connect(s), l.push(d), p("triangle", 123.47, -3, .28, d), p("sine", 185, 5, .2, d), p("sine", 277.18, -6, .14, d), p("triangle", 329.63, 7, .09, d), m(.11, 240, d.frequency), m(.08, .16, s.gain), typeof window < "u") {
				let e = 0, t = [
					554.37,
					659.25,
					739.99,
					880,
					1108.73
				], n = window.setInterval(() => {
					if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running") return;
					let n = this.ctx.currentTime, r = this.ctx.createOscillator(), i = this.ctx.createGain(), a = t[e % t.length];
					e += 1, r.type = "sine", r.frequency.setValueAtTime(a, n), i.gain.setValueAtTime(1e-4, n), i.gain.linearRampToValueAtTime(.06, n + .02), i.gain.exponentialRampToValueAtTime(1e-4, n + .85), r.connect(i), i.connect(o), r.start(n), r.stop(n + .9);
				}, 1600);
				u.push(n);
			}
		} else if (e === "act6_singularity" && (f = .035, d = r.createBiquadFilter(), d.type = "lowpass", d.Q.setValueAtTime(1.2, a), d.frequency.setValueAtTime(1440 + t * 480 + n * 340, a), d.connect(s), l.push(d), p("sine", 110, -4, .28, d), p("triangle", 164.81, 6, .19, d), p("sine", 246.94, -7, .14, d), p("triangle", 329.63, 7, .12, d), p("sine", 415.3, -5, .1, d), p("sine", 659.25, 6, .06 + n * .03, d), m(.07, 420, d.frequency), m(.055, .15, s.gain), typeof window < "u")) {
			let e = 0, t = [
				659.25,
				830.61,
				987.77,
				1174.66,
				1318.51,
				1661.22
			], n = window.setInterval(() => {
				if (this.muted || this.pageHidden || !this.ctx || this.ctx.state !== "running") return;
				let n = this.ctx.currentTime, r = this.ctx.createOscillator(), i = this.ctx.createOscillator(), a = this.ctx.createGain(), s = t[(e + Math.floor(Math.random() * 2)) % t.length];
				e += 1, r.type = "sine", r.frequency.setValueAtTime(s, n), i.type = "triangle", i.frequency.setValueAtTime(s * 1.5, n), a.gain.setValueAtTime(1e-4, n), a.gain.linearRampToValueAtTime(.06, n + .14), a.gain.exponentialRampToValueAtTime(1e-4, n + 2.35), r.connect(a), i.connect(a), a.connect(o), r.start(n), i.start(n), r.stop(n + 2.4), i.stop(n + 2.4);
			}, 1850);
			u.push(n);
		}
		o.gain.linearRampToValueAtTime(f, a + 1.5), this.activeAmbient = {
			trackId: e,
			gain: o,
			toneFilter: d,
			stoppables: c,
			nodes: l,
			intervals: u,
			cleanupTimer: null
		};
	}
	startSanctuaryDrone() {
		this.unlock(), this.setAmbientTrack("sanctuary");
	}
	stopSanctuaryDrone() {
		if (this.activeAmbient?.trackId === "sanctuary" && (this.fadeOutAmbientInstance(this.activeAmbient, .5), this.activeAmbient = null), this.pendingAmbient?.trackId === "sanctuary" && (this.pendingAmbient = null), !this.droneNodes || !this.ctx) return;
		let { oscs: e, gain: t } = this.droneNodes, n = this.ctx.currentTime;
		try {
			t.gain.cancelScheduledValues(n), t.gain.setValueAtTime(t.gain.value, n), t.gain.exponentialRampToValueAtTime(1e-4, n + .35), setTimeout(() => {
				e.forEach((e) => {
					try {
						e.stop(), e.disconnect();
					} catch {}
				}), t.disconnect();
			}, 400);
		} catch {}
		this.droneNodes = null;
	}
}(), S = {
	bgTop: "#F7F8FC",
	bgBottom: "#E3E8F2",
	gridColor: "rgba(15, 23, 42, 0.08)",
	inkPrimary: "#0F172A",
	inkSecondary: "#475569",
	platformFill: "#0F172A",
	platformStroke: "#38BDF8",
	accent: "#E11D48",
	dotColor: "#0F172A",
	dotEyeColor: "#F8FAFC",
	dotGlow: "rgba(225, 29, 72, 0.34)",
	hazardColor: "#E11D48",
	depthHint: 2.55,
	isLightBg: !0
}, C = {
	bgTop: "#10121C",
	bgBottom: "#1C1929",
	gridColor: "rgba(248, 250, 252, 0.10)",
	inkPrimary: "#F8FAFC",
	inkSecondary: "#CBD5E1",
	platformFill: "#1E2436",
	platformStroke: "#F8FAFC",
	accent: "#FB7185",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 113, 133, 0.55)",
	hazardColor: "#F43F5E",
	depthHint: 2.7,
	isLightBg: !1
}, w = {
	bgTop: "#07060D",
	bgBottom: "#1B1124",
	gridColor: "rgba(244, 63, 94, 0.13)",
	inkPrimary: "#FFF1F2",
	inkSecondary: "#FDA4AF",
	platformFill: "#241432",
	platformStroke: "#FB7185",
	accent: "#FDE047",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(253, 224, 71, 0.62)",
	hazardColor: "#F43F5E",
	depthHint: 2.85,
	isLightBg: !1
}, T = {
	bgTop: "#050A1F",
	bgBottom: "#111E45",
	gridColor: "rgba(56, 189, 248, 0.13)",
	inkPrimary: "#F0F9FF",
	inkSecondary: "#BAE6FD",
	platformFill: "#142654",
	platformStroke: "#38BDF8",
	accent: "#34D399",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(52, 211, 153, 0.58)",
	hazardColor: "#FB7185",
	depthHint: 3,
	isLightBg: !1
}, E = {
	bgTop: "#041318",
	bgBottom: "#0C2D36",
	gridColor: "rgba(52, 211, 153, 0.13)",
	inkPrimary: "#ECFDF5",
	inkSecondary: "#A7F3D0",
	platformFill: "#0F3742",
	platformStroke: "#34D399",
	accent: "#FBBF24",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 191, 36, 0.62)",
	hazardColor: "#FB7185",
	depthHint: 3.15,
	isLightBg: !1
}, D = {
	bgTop: "#090517",
	bgBottom: "#1E1142",
	gridColor: "rgba(253, 224, 71, 0.16)",
	inkPrimary: "#FAF5FF",
	inkSecondary: "#FDE68A",
	platformFill: "#281754",
	platformStroke: "#FDE047",
	accent: "#22D3EE",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(253, 224, 71, 0.72)",
	hazardColor: "#FB7185",
	depthHint: 3.35,
	isLightBg: !1
}, ee = {
	id: "npc_null_warden",
	name: "Arch-Draftsman Null",
	role: "Keeper of the Unwritten Margin",
	shape: "triangle",
	color: "#FB7185",
	lines: [
		{
			speaker: "Arch-Draftsman Null",
			text: "Four axes you crowned, little Dot—yet every line you drew stole space from the Blank Margin."
		},
		{
			speaker: "Dot",
			text: "We didn’t erase anything. We gave Flat Town, depth, and the fourth axis a voice."
		},
		{
			speaker: "Arch-Draftsman Null",
			text: "Then step into the margin where gravity flips, echoes linger, and ink must be cast by your own hand."
		}
	]
}, te = {
	id: "npc_fifth_chorus",
	name: "The Sovereign Chorus",
	role: "The Creator · Aurelia · 4D Monarch",
	shape: "arc",
	color: "#34D399",
	lines: [
		{
			speaker: "The Creator",
			text: "Dot, you turned Erasure itself into Revision—the Fifth Axis where worlds are rewritten instead of deleted."
		},
		{
			speaker: "Aurelia",
			text: "Every Gravity Prism, Temporal Echo, and Ink-Stream now sings in one chromatic chord."
		},
		{
			speaker: "The 4D Monarch",
			text: "Cross the Omega Continuum ahead and claim the Fifth-Axis Crown."
		}
	]
};
function O(e) {
	let t = 0, n = 0, r = (n) => `${e}_${n}_${++t}`;
	return {
		id: r,
		lumen: (t, r) => (n += 1, {
			id: `lumen_${e}_${n}`,
			x: t,
			y: r,
			kind: "lumen",
			points: 100
		}),
		coin: (e, t) => ({
			id: r("coin"),
			x: e,
			y: t,
			kind: "coin",
			points: 10
		}),
		prism: (e, t) => ({
			id: r("prism"),
			x: e,
			y: t,
			kind: "prism",
			points: 25
		})
	};
}
function ne(e) {
	let t = O(`a5_an${e}`);
	switch (e) {
		case 1: return {
			theme: S,
			worldWidth: 2300,
			worldHeight: 980,
			spawn: {
				x: 100,
				y: 740
			},
			portal: {
				x: 2140,
				y: 720
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !1,
				inkCast: !1
			},
			introLore: "Act V Anomaly: Every Ink-Portal rotates gravity 90°! Climb vertical walls, walk across ceilings, and chain portals across horizontal and vertical planes.",
			platforms: [
				{
					id: t.id("floor"),
					x: 20,
					y: 780,
					w: 480,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("wire"),
					x: 560,
					y: 740,
					w: 260,
					h: 24,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_l"),
					x: 920,
					y: 200,
					w: 36,
					h: 550,
					kind: "solid"
				},
				{
					id: t.id("ceil"),
					x: 1e3,
					y: 140,
					w: 540,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_r"),
					x: 1660,
					y: 180,
					w: 36,
					h: 550,
					kind: "solid"
				},
				{
					id: t.id("mid_catch"),
					x: 1040,
					y: 780,
					w: 480,
					h: 24,
					kind: "wireframe_floor"
				},
				{
					id: t.id("end"),
					x: 1690,
					y: 760,
					w: 540,
					h: 40,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 890,
					y: 700,
					rotateDir: "cw",
					exitX: 986,
					exitY: 690,
					label: "90° Wall"
				},
				{
					id: t.id("ap2"),
					x: 986,
					y: 220,
					rotateDir: "cw",
					exitX: 1035,
					exitY: 205,
					label: "180° Ceil"
				},
				{
					id: t.id("ap3"),
					x: 1580,
					y: 205,
					rotateDir: "cw",
					exitX: 1625,
					exitY: 235,
					label: "270° Wall"
				},
				{
					id: t.id("ap4"),
					x: 1625,
					y: 695,
					rotateDir: "cw",
					exitX: 1730,
					exitY: 710,
					label: "0° Floor"
				}
			],
			gravityPrisms: [],
			inkStreams: [],
			switches: [],
			hazards: [
				{
					id: t.id("spk_w1"),
					kind: "spikes",
					x: 956,
					y: 465,
					w: 18,
					h: 54,
					direction: "right"
				},
				{
					id: t.id("spk_c"),
					kind: "spikes",
					x: 1245,
					y: 168,
					w: 56,
					h: 18,
					direction: "down"
				},
				{
					id: t.id("spk_w2"),
					kind: "spikes",
					x: 1642,
					y: 430,
					w: 18,
					h: 54,
					direction: "left"
				}
			],
			enemies: [{
				id: t.id("blob"),
				kind: "ink_blob",
				x: 1890,
				y: 760,
				minX: 1770,
				maxX: 2010,
				speed: 95
			}],
			collectibles: [
				t.coin(240, 750),
				t.lumen(1035, 492),
				t.lumen(1273, 232),
				t.prism(1580, 455),
				t.lumen(1920, 710)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1790,
				y: 715,
				kind: "feather",
				duration: 8
			}],
			jumpCrystals: [],
			checkpoints: [{
				id: t.id("cp"),
				x: 1090,
				y: 168,
				mount: "ceiling"
			}],
			npcs: [{
				...ee,
				x: 270,
				y: 780
			}],
			loreBeacons: []
		};
		case 2: {
			let e = t.id("hgate1"), n = t.id("hgate2"), r = t.id("hgate3");
			return {
				theme: S,
				worldWidth: 2380,
				worldHeight: 980,
				spawn: {
					x: 90,
					y: 740
				},
				portal: {
					x: 2220,
					y: 720
				},
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					gravityRotate: !0,
					echoClone: !0,
					inkCast: !1
				},
				introLore: "Press [C] or [Shift] to leave a Temporal Echo on floor, wall, or ceiling Hold Plates while rotating 90° through Anomaly Ink-Portals!",
				platforms: [
					{
						id: t.id("start"),
						x: 20,
						y: 780,
						w: 660,
						h: 42,
						kind: "solid"
					},
					{
						id: e,
						x: 560,
						y: 620,
						w: 28,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -170
					},
					{
						id: t.id("vwall_l"),
						x: 740,
						y: 170,
						w: 36,
						h: 610,
						kind: "solid"
					},
					{
						id: n,
						x: 776,
						y: 330,
						w: 170,
						h: 26,
						kind: "hold_gate",
						activeOffsetX: 175,
						activeOffsetY: 0
					},
					{
						id: t.id("ceil"),
						x: 830,
						y: 140,
						w: 660,
						h: 28,
						kind: "solid"
					},
					{
						id: r,
						x: 1380,
						y: 168,
						w: 28,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: 170
					},
					{
						id: t.id("vwall_r"),
						x: 1620,
						y: 180,
						w: 36,
						h: 560,
						kind: "solid"
					},
					{
						id: t.id("step"),
						x: 1690,
						y: 760,
						w: 240,
						h: 24,
						kind: "wireframe_floor"
					},
					{
						id: t.id("end"),
						x: 1990,
						y: 760,
						w: 320,
						h: 42,
						kind: "solid"
					}
				],
				anomalyPortals: [
					{
						id: t.id("ap1"),
						x: 705,
						y: 720,
						rotateDir: "cw",
						exitX: 808,
						exitY: 710
					},
					{
						id: t.id("ap2"),
						x: 805,
						y: 205,
						rotateDir: "cw",
						exitX: 865,
						exitY: 205
					},
					{
						id: t.id("ap3"),
						x: 1550,
						y: 205,
						rotateDir: "cw",
						exitX: 1588,
						exitY: 240
					},
					{
						id: t.id("ap4"),
						x: 1588,
						y: 705,
						rotateDir: "cw",
						exitX: 1730,
						exitY: 715
					}
				],
				switches: [
					{
						id: t.id("hp1"),
						x: 260,
						y: 780,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "Hold Gate I",
						mount: "floor"
					},
					{
						id: t.id("hp2"),
						x: 776,
						y: 580,
						targetPlatformId: n,
						kind: "hold_plate",
						label: "Wall Gate II",
						mount: "left_wall"
					},
					{
						id: t.id("hp3"),
						x: 1030,
						y: 168,
						targetPlatformId: r,
						kind: "hold_plate",
						label: "Ceil Gate III",
						mount: "ceiling"
					}
				],
				gravityPrisms: [],
				inkStreams: [],
				hazards: [{
					id: t.id("pulse"),
					kind: "pulse_barrier",
					x: 1210,
					y: 168,
					w: 18,
					h: 170,
					cycleDuration: 2.8,
					activeDuration: 1.4,
					phaseOffset: .2
				}],
				enemies: [],
				collectibles: [
					t.coin(410, 745),
					t.lumen(855, 455),
					t.lumen(1210, 290),
					t.lumen(1555, 480)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 910,
					y: 215,
					kind: "speed",
					duration: 7
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp1"),
					x: 776,
					y: 670,
					mount: "left_wall"
				}, {
					id: t.id("cp2"),
					x: 920,
					y: 168,
					mount: "ceiling"
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 3: return {
			theme: C,
			worldWidth: 2520,
			worldHeight: 980,
			spawn: {
				x: 90,
				y: 720
			},
			portal: {
				x: 2350,
				y: 700
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Press [X] or [Q] to stamp Ink Ledges horizontally OR vertically along walls—and chain Ink-Streams between Anomaly Ink-Portals!",
			platforms: [
				{
					id: t.id("start"),
					x: 20,
					y: 760,
					w: 340,
					h: 42,
					kind: "solid"
				},
				{
					id: t.id("isl1"),
					x: 780,
					y: 720,
					w: 220,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("vwall_l_bot"),
					x: 1060,
					y: 470,
					w: 36,
					h: 290,
					kind: "solid"
				},
				{
					id: t.id("vwall_l_top"),
					x: 1060,
					y: 120,
					w: 36,
					h: 160,
					kind: "solid"
				},
				{
					id: t.id("ceil_mid"),
					x: 1500,
					y: 140,
					w: 380,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_r"),
					x: 1980,
					y: 180,
					w: 36,
					h: 520,
					kind: "solid"
				},
				{
					id: t.id("pa"),
					x: 2050,
					y: 740,
					w: 130,
					h: 22,
					kind: "phase_a"
				},
				{
					id: t.id("end"),
					x: 2220,
					y: 740,
					w: 260,
					h: 40,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 1030,
					y: 690,
					rotateDir: "cw",
					exitX: 1126,
					exitY: 695
				},
				{
					id: t.id("ap2"),
					x: 1126,
					y: 175,
					rotateDir: "cw",
					exitX: 1185,
					exitY: 185
				},
				{
					id: t.id("ap3"),
					x: 1920,
					y: 195,
					rotateDir: "cw",
					exitX: 1948,
					exitY: 230
				},
				{
					id: t.id("ap4"),
					x: 1948,
					y: 685,
					rotateDir: "cw",
					exitX: 2095,
					exitY: 700
				}
			],
			inkStreams: [{
				id: t.id("stream1"),
				x1: 1205,
				y1: 185,
				x2: 1565,
				y2: 190,
				bidirectional: !0,
				color: "#22D3EE"
			}],
			gravityPrisms: [],
			switches: [],
			hazards: [{
				id: t.id("saw"),
				kind: "saw_orb",
				x: 1710,
				y: 215,
				w: 28,
				h: 28,
				moveX: 0,
				moveY: 85,
				speed: 2.1,
				radius: 14
			}, {
				id: t.id("spk_r"),
				kind: "spikes",
				x: 1962,
				y: 425,
				w: 18,
				h: 54,
				direction: "left"
			}],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 580,
				y: 620,
				minX: 490,
				maxX: 670,
				speed: 85,
				radius: 15
			}],
			collectibles: [
				t.lumen(570, 710),
				t.lumen(1140, 380),
				t.lumen(1385, 195),
				t.prism(1910, 455)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 890,
				y: 675,
				kind: "feather",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc1"),
				x: 560,
				y: 665
			}, {
				id: t.id("jc2"),
				x: 1135,
				y: 380
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1580,
				y: 168,
				mount: "ceiling"
			}],
			npcs: [],
			loreBeacons: []
		};
		case 4: return {
			theme: C,
			worldWidth: 3200,
			worldHeight: 940,
			spawn: {
				x: 160,
				y: 690
			},
			portal: {
				x: 3040,
				y: 610
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Null Whiteout Chase! Outrun the erasure tide across Vector Rails, then flip onto vertical walls and the ceiling via Anomaly Ink-Portals!",
			whiteoutChase: {
				enabled: !0,
				axis: "x",
				startPos: -180,
				speed: 132
			},
			platforms: [
				{
					id: t.id("start"),
					x: 20,
					y: 730,
					w: 380,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("rail1"),
					x: 460,
					y: 710,
					w: 300,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 195
				},
				{
					id: t.id("spr1"),
					x: 820,
					y: 690,
					w: 72,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("mid1"),
					x: 950,
					y: 580,
					w: 260,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_l"),
					x: 1280,
					y: 200,
					w: 36,
					h: 440,
					kind: "solid"
				},
				{
					id: t.id("ceil"),
					x: 1370,
					y: 160,
					w: 540,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("vwall_r"),
					x: 2230,
					y: 180,
					w: 36,
					h: 480,
					kind: "solid"
				},
				{
					id: t.id("rail2"),
					x: 2280,
					y: 670,
					w: 340,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 215
				},
				{
					id: t.id("unst"),
					x: 2690,
					y: 640,
					w: 150,
					h: 22,
					kind: "unstable_ink",
					dissolveDuration: .75
				},
				{
					id: t.id("end"),
					x: 2900,
					y: 650,
					w: 250,
					h: 40,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 1245,
					y: 560,
					rotateDir: "cw",
					exitX: 1345,
					exitY: 565
				},
				{
					id: t.id("ap2"),
					x: 1345,
					y: 230,
					rotateDir: "cw",
					exitX: 1410,
					exitY: 220
				},
				{
					id: t.id("ap3"),
					x: 2150,
					y: 225,
					rotateDir: "cw",
					exitX: 2195,
					exitY: 245
				},
				{
					id: t.id("ap4"),
					x: 2195,
					y: 635,
					rotateDir: "cw",
					exitX: 2310,
					exitY: 630
				}
			],
			inkStreams: [{
				id: t.id("stream1"),
				x1: 1880,
				y1: 215,
				x2: 2120,
				y2: 220,
				color: "#FB7185"
			}],
			gravityPrisms: [],
			switches: [],
			hazards: [{
				id: t.id("spk"),
				kind: "spikes",
				x: 1650,
				y: 188,
				w: 46,
				h: 18,
				direction: "down"
			}],
			enemies: [],
			collectibles: [
				t.lumen(610, 660),
				t.lumen(1380, 410),
				t.lumen(2e3, 220),
				t.lumen(2450, 620)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1460,
				y: 230,
				kind: "speed",
				duration: 6
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 2815,
				y: 590
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1440,
				y: 188,
				mount: "ceiling"
			}],
			npcs: [],
			loreBeacons: []
		};
		case 5: {
			let e = t.id("gate_r");
			return {
				theme: S,
				worldWidth: 2380,
				worldHeight: 980,
				spawn: {
					x: 1190,
					y: 710
				},
				portal: {
					x: 1190,
					y: 460
				},
				portalLockedBySeals: !0,
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					gravityRotate: !0,
					echoClone: !0,
					inkCast: !0
				},
				introLore: "Sealed Hub: Enter the Left Wing (90° Wall & Ceiling Loop) and Right Wing (270° Wall Hold-Gate) to shatter both Anchor Seals!",
				platforms: [
					{
						id: t.id("hub_floor"),
						x: 990,
						y: 760,
						w: 400,
						h: 42,
						kind: "solid"
					},
					{
						id: t.id("hub_portal_ledge"),
						x: 1090,
						y: 500,
						w: 200,
						h: 24,
						kind: "solid"
					},
					{
						id: t.id("hub_spr"),
						x: 1155,
						y: 742,
						w: 70,
						h: 18,
						kind: "spring"
					},
					{
						id: t.id("lw1"),
						x: 720,
						y: 720,
						w: 200,
						h: 26,
						kind: "wireframe_floor"
					},
					{
						id: t.id("lw2"),
						x: 420,
						y: 670,
						w: 220,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("lw_wall"),
						x: 180,
						y: 180,
						w: 36,
						h: 530,
						kind: "solid"
					},
					{
						id: t.id("lw_ceil"),
						x: 240,
						y: 150,
						w: 460,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("lw_inwall"),
						x: 740,
						y: 190,
						w: 36,
						h: 460,
						kind: "solid"
					},
					{
						id: t.id("rw1"),
						x: 1460,
						y: 720,
						w: 220,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("rw2"),
						x: 1750,
						y: 690,
						w: 260,
						h: 30,
						kind: "solid"
					},
					{
						id: t.id("rw_wall"),
						x: 2140,
						y: 180,
						w: 36,
						h: 540,
						kind: "solid"
					},
					{
						id: e,
						x: 1960,
						y: 390,
						w: 180,
						h: 26,
						kind: "hold_gate",
						activeOffsetX: -185,
						activeOffsetY: 0
					},
					{
						id: t.id("rw_ceil"),
						x: 1680,
						y: 150,
						w: 430,
						h: 28,
						kind: "wireframe_floor"
					},
					{
						id: t.id("rw_inwall"),
						x: 1620,
						y: 190,
						w: 36,
						h: 440,
						kind: "solid"
					}
				],
				anomalyPortals: [
					{
						id: t.id("ap_l1"),
						x: 360,
						y: 645,
						rotateDir: "cw",
						exitX: 248,
						exitY: 650
					},
					{
						id: t.id("ap_l2"),
						x: 248,
						y: 215,
						rotateDir: "cw",
						exitX: 305,
						exitY: 215
					},
					{
						id: t.id("ap_l3"),
						x: 695,
						y: 215,
						rotateDir: "cw",
						exitX: 705,
						exitY: 245
					},
					{
						id: t.id("ap_l4"),
						x: 705,
						y: 615,
						rotateDir: "cw",
						exitX: 1025,
						exitY: 705
					},
					{
						id: t.id("ap_r1"),
						x: 2050,
						y: 650,
						rotateDir: "ccw",
						exitX: 2108,
						exitY: 650
					},
					{
						id: t.id("ap_r2"),
						x: 2108,
						y: 215,
						rotateDir: "ccw",
						exitX: 2045,
						exitY: 215
					},
					{
						id: t.id("ap_r3"),
						x: 1690,
						y: 215,
						rotateDir: "ccw",
						exitX: 1688,
						exitY: 245
					},
					{
						id: t.id("ap_r4"),
						x: 1688,
						y: 600,
						rotateDir: "ccw",
						exitX: 1345,
						exitY: 705
					}
				],
				gravityPrisms: [],
				inkStreams: [],
				switches: [
					{
						id: t.id("seal_l"),
						x: 470,
						y: 178,
						targetPlatformId: t.id("noop_l"),
						kind: "seal_pylon",
						label: "Seal I",
						mount: "ceiling"
					},
					{
						id: t.id("hp_r"),
						x: 2140,
						y: 540,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "Wall Gate",
						mount: "right_wall"
					},
					{
						id: t.id("seal_r"),
						x: 2140,
						y: 280,
						targetPlatformId: t.id("noop_r"),
						kind: "seal_pylon",
						label: "Seal II",
						mount: "right_wall"
					}
				],
				hazards: [{
					id: t.id("spk_lw"),
					kind: "spikes",
					x: 216,
					y: 440,
					w: 18,
					h: 54,
					direction: "right"
				}],
				enemies: [{
					id: t.id("blob_r"),
					kind: "ink_blob",
					x: 1560,
					y: 720,
					minX: 1485,
					maxX: 1655,
					speed: 95
				}],
				collectibles: [
					t.lumen(280, 440),
					t.lumen(470, 235),
					t.lumen(2080, 280),
					t.lumen(1880, 235)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1190,
					y: 705,
					kind: "magnet",
					duration: 9
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp"),
					x: 1190,
					y: 760,
					mount: "floor"
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 6: return {
			theme: w,
			worldWidth: 1380,
			worldHeight: 880,
			spawn: {
				x: 165,
				y: 700
			},
			portal: {
				x: 690,
				y: 340
			},
			portalLockedBySeals: !0,
			bossEncounter: {
				id: t.id("boss_warden"),
				name: "The Un-Inker Sentinel",
				title: "Warden of the Torn Margin",
				x: 690,
				y: 250,
				maxHp: 3,
				radius: 42,
				style: "un_inker",
				attackInterval: 3.1
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Boss Encounter: Enter the corner Anomaly Ink-Portals to scale the arena walls and shatter Seals I & II, then strike Seal III at the crown!",
			platforms: [
				{
					id: t.id("arena_l"),
					x: 80,
					y: 740,
					w: 330,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("arena_c1"),
					x: 440,
					y: 740,
					w: 230,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("arena_c2"),
					x: 710,
					y: 740,
					w: 230,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("arena_r"),
					x: 970,
					y: 740,
					w: 330,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("wall_l"),
					x: 40,
					y: 150,
					w: 36,
					h: 610,
					kind: "solid"
				},
				{
					id: t.id("wall_r"),
					x: 1304,
					y: 150,
					w: 36,
					h: 610,
					kind: "solid"
				},
				{
					id: t.id("mid_l"),
					x: 160,
					y: 520,
					w: 230,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("mid_r"),
					x: 990,
					y: 520,
					w: 230,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("top_c"),
					x: 560,
					y: 380,
					w: 260,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("spr_l"),
					x: 240,
					y: 722,
					w: 68,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("spr_r"),
					x: 1072,
					y: 722,
					w: 68,
					h: 18,
					kind: "spring"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap_lin"),
					x: 120,
					y: 695,
					rotateDir: "cw",
					exitX: 110,
					exitY: 615
				},
				{
					id: t.id("ap_lout"),
					x: 112,
					y: 205,
					rotateDir: "ccw",
					exitX: 250,
					exitY: 475
				},
				{
					id: t.id("ap_rin"),
					x: 1260,
					y: 695,
					rotateDir: "ccw",
					exitX: 1270,
					exitY: 615
				},
				{
					id: t.id("ap_rout"),
					x: 1268,
					y: 205,
					rotateDir: "cw",
					exitX: 1130,
					exitY: 475
				}
			],
			inkStreams: [{
				id: t.id("st_l"),
				x1: 350,
				y1: 480,
				x2: 595,
				y2: 335,
				bidirectional: !0,
				color: "#FB7185"
			}, {
				id: t.id("st_r"),
				x1: 1030,
				y1: 480,
				x2: 785,
				y2: 335,
				bidirectional: !0,
				color: "#FB7185"
			}],
			gravityPrisms: [],
			switches: [
				{
					id: t.id("seal1"),
					x: 76,
					y: 400,
					targetPlatformId: t.id("boss1"),
					kind: "seal_pylon",
					label: "Seal I",
					mount: "left_wall"
				},
				{
					id: t.id("seal2"),
					x: 1304,
					y: 400,
					targetPlatformId: t.id("boss2"),
					kind: "seal_pylon",
					label: "Seal II",
					mount: "right_wall"
				},
				{
					id: t.id("seal3"),
					x: 690,
					y: 380,
					targetPlatformId: t.id("boss3"),
					kind: "seal_pylon",
					label: "Seal III",
					mount: "floor"
				}
			],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(125, 400),
				t.lumen(1255, 400),
				t.lumen(690, 685)
			],
			powerUps: [{
				id: t.id("pu1"),
				x: 540,
				y: 695,
				kind: "shield",
				duration: 9
			}, {
				id: t.id("pu2"),
				x: 840,
				y: 695,
				kind: "feather",
				duration: 9
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 690,
				y: 545
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 185,
				y: 740,
				mount: "floor"
			}],
			npcs: [],
			loreBeacons: []
		};
		case 7: return {
			theme: S,
			worldWidth: 1220,
			worldHeight: 1680,
			spawn: {
				x: 160,
				y: 1510
			},
			portal: {
				x: 960,
				y: 175
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Inverted Chimney: Spiral up the shaft through four Anomaly Ink-Portals—switching seamlessly from Right Wall to Ceiling to Left Wall!",
			platforms: [
				{
					id: t.id("base"),
					x: 80,
					y: 1550,
					w: 460,
					h: 42,
					kind: "solid"
				},
				{
					id: t.id("spr1"),
					x: 450,
					y: 1532,
					w: 72,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("p1"),
					x: 560,
					y: 1350,
					w: 320,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("vwall_r"),
					x: 1020,
					y: 780,
					w: 36,
					h: 560,
					kind: "solid"
				},
				{
					id: t.id("ceil_m"),
					x: 340,
					y: 740,
					w: 620,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_l"),
					x: 150,
					y: 260,
					w: 36,
					h: 560,
					kind: "solid"
				},
				{
					id: t.id("p_top"),
					x: 260,
					y: 310,
					w: 240,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("pa"),
					x: 560,
					y: 270,
					w: 160,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("end"),
					x: 800,
					y: 220,
					w: 300,
					h: 38,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 940,
					y: 1300,
					rotateDir: "ccw",
					exitX: 982,
					exitY: 1265
				},
				{
					id: t.id("ap2"),
					x: 970,
					y: 815,
					rotateDir: "ccw",
					exitX: 905,
					exitY: 805
				},
				{
					id: t.id("ap3"),
					x: 295,
					y: 795,
					rotateDir: "ccw",
					exitX: 225,
					exitY: 750
				},
				{
					id: t.id("ap4"),
					x: 225,
					y: 290,
					rotateDir: "ccw",
					exitX: 320,
					exitY: 270
				}
			],
			gravityPrisms: [],
			inkStreams: [{
				id: t.id("st1"),
				x1: 420,
				y1: 270,
				x2: 830,
				y2: 185,
				color: "#38BDF8"
			}],
			switches: [],
			hazards: [
				{
					id: t.id("spk_r"),
					kind: "spikes",
					x: 1002,
					y: 1030,
					w: 18,
					h: 54,
					direction: "left"
				},
				{
					id: t.id("saw1"),
					kind: "saw_orb",
					x: 640,
					y: 805,
					w: 26,
					h: 26,
					moveX: 140,
					moveY: 0,
					speed: 2,
					radius: 13
				},
				{
					id: t.id("spk_l"),
					kind: "spikes",
					x: 186,
					y: 500,
					w: 18,
					h: 54,
					direction: "right"
				}
			],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 700,
				y: 1210,
				minX: 590,
				maxX: 810,
				speed: 95,
				radius: 15
			}],
			collectibles: [
				t.lumen(940, 1055),
				t.lumen(640, 845),
				t.lumen(255, 525),
				t.lumen(640, 225)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 650,
				y: 1305,
				kind: "feather",
				duration: 9
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 480,
				y: 220
			}],
			checkpoints: [{
				id: t.id("cp1"),
				x: 660,
				y: 1350,
				mount: "floor"
			}, {
				id: t.id("cp2"),
				x: 850,
				y: 768,
				mount: "ceiling"
			}],
			npcs: [],
			loreBeacons: []
		};
		case 8: {
			let e = t.id("hg_beam");
			return {
				theme: C,
				worldWidth: 2600,
				worldHeight: 980,
				spawn: {
					x: 100,
					y: 720
				},
				portal: {
					x: 2430,
					y: 700
				},
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					gravityRotate: !0,
					echoClone: !0,
					inkCast: !0
				},
				introLore: "Your Temporal Echo blocks BOTH vertical and horizontal Pulse Barrier beams! Leave Echoes inside wall beams and dash through their shadows.",
				platforms: [
					{
						id: t.id("s"),
						x: 20,
						y: 760,
						w: 740,
						h: 40,
						kind: "solid"
					},
					{
						id: t.id("vwall_l"),
						x: 860,
						y: 170,
						w: 36,
						h: 610,
						kind: "solid"
					},
					{
						id: t.id("ceil"),
						x: 960,
						y: 140,
						w: 720,
						h: 28,
						kind: "solid"
					},
					{
						id: e,
						x: 1540,
						y: 168,
						w: 26,
						h: 165,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: 175
					},
					{
						id: t.id("vwall_r"),
						x: 1800,
						y: 180,
						w: 36,
						h: 560,
						kind: "solid"
					},
					{
						id: t.id("end"),
						x: 1880,
						y: 740,
						w: 650,
						h: 40,
						kind: "solid"
					}
				],
				anomalyPortals: [
					{
						id: t.id("ap1"),
						x: 825,
						y: 705,
						rotateDir: "cw",
						exitX: 928,
						exitY: 700
					},
					{
						id: t.id("ap2"),
						x: 928,
						y: 205,
						rotateDir: "cw",
						exitX: 1e3,
						exitY: 205
					},
					{
						id: t.id("ap3"),
						x: 1730,
						y: 205,
						rotateDir: "cw",
						exitX: 1768,
						exitY: 240
					},
					{
						id: t.id("ap4"),
						x: 1768,
						y: 705,
						rotateDir: "cw",
						exitX: 1920,
						exitY: 700
					}
				],
				switches: [{
					id: t.id("hp"),
					x: 1180,
					y: 168,
					targetPlatformId: e,
					kind: "hold_plate",
					label: "Beam Gate",
					mount: "ceiling"
				}],
				gravityPrisms: [],
				inkStreams: [],
				hazards: [
					{
						id: t.id("pb1"),
						kind: "pulse_barrier",
						x: 500,
						y: 560,
						w: 20,
						h: 200,
						cycleDuration: 2.2,
						activeDuration: 1.85,
						phaseOffset: 0
					},
					{
						id: t.id("pb2"),
						kind: "pulse_barrier",
						x: 896,
						y: 455,
						w: 195,
						h: 18,
						cycleDuration: 2.1,
						activeDuration: 1.75,
						phaseOffset: .3
					},
					{
						id: t.id("pb3"),
						kind: "pulse_barrier",
						x: 1360,
						y: 168,
						w: 20,
						h: 175,
						cycleDuration: 2.1,
						activeDuration: 1.75,
						phaseOffset: .1
					},
					{
						id: t.id("pb4"),
						kind: "pulse_barrier",
						x: 1605,
						y: 455,
						w: 195,
						h: 18,
						cycleDuration: 2.1,
						activeDuration: 1.75,
						phaseOffset: .4
					}
				],
				enemies: [{
					id: t.id("rift"),
					kind: "rift_stalker",
					x: 2120,
					y: 740,
					minX: 1980,
					maxX: 2260,
					speed: 100,
					dashSpeed: 220
				}],
				collectibles: [
					t.lumen(620, 700),
					t.lumen(950, 390),
					t.lumen(1450, 235),
					t.lumen(1745, 520)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1050,
					y: 215,
					kind: "speed",
					duration: 8
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp1"),
					x: 896,
					y: 615,
					mount: "left_wall"
				}, {
					id: t.id("cp2"),
					x: 1080,
					y: 168,
					mount: "ceiling"
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 9: return {
			theme: C,
			worldWidth: 1240,
			worldHeight: 1680,
			spawn: {
				x: 180,
				y: 1510
			},
			portal: {
				x: 960,
				y: 175
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Rising Whiteout! Sprint up vertical walls, dash across the mid-shaft ceiling, and ride the Ink-Stream before the bleached tide catches you!",
			whiteoutChase: {
				enabled: !0,
				axis: "y",
				startPos: 1760,
				speed: -78
			},
			platforms: [
				{
					id: t.id("b"),
					x: 80,
					y: 1550,
					w: 420,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("s1"),
					x: 400,
					y: 1532,
					w: 70,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("l1"),
					x: 520,
					y: 1340,
					w: 320,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("vwall_r"),
					x: 980,
					y: 810,
					w: 36,
					h: 520,
					kind: "solid"
				},
				{
					id: t.id("ceil_m"),
					x: 260,
					y: 760,
					w: 640,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("vwall_l"),
					x: 130,
					y: 260,
					w: 36,
					h: 540,
					kind: "solid"
				},
				{
					id: t.id("l_top"),
					x: 240,
					y: 315,
					w: 280,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("end"),
					x: 780,
					y: 215,
					w: 320,
					h: 38,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 895,
					y: 1290,
					rotateDir: "ccw",
					exitX: 945,
					exitY: 1255
				},
				{
					id: t.id("ap2"),
					x: 935,
					y: 835,
					rotateDir: "ccw",
					exitX: 855,
					exitY: 825
				},
				{
					id: t.id("ap3"),
					x: 225,
					y: 810,
					rotateDir: "ccw",
					exitX: 196,
					exitY: 750
				},
				{
					id: t.id("ap4"),
					x: 200,
					y: 295,
					rotateDir: "ccw",
					exitX: 280,
					exitY: 270
				}
			],
			inkStreams: [{
				id: t.id("st1"),
				x1: 470,
				y1: 275,
				x2: 830,
				y2: 175,
				color: "#FDE047"
			}],
			gravityPrisms: [],
			switches: [],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(660, 1295),
				t.lumen(910, 1040),
				t.lumen(570, 835),
				t.lumen(230, 520)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 600,
				y: 1295,
				kind: "speed",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc1"),
				x: 640,
				y: 230
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 166,
				y: 690,
				mount: "left_wall"
			}],
			npcs: [],
			loreBeacons: []
		};
		case 10: {
			let e = t.id("hg_r");
			return {
				theme: S,
				worldWidth: 2560,
				worldHeight: 980,
				spawn: {
					x: 1280,
					y: 710
				},
				portal: {
					x: 1280,
					y: 455
				},
				portalLockedBySeals: !0,
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					gravityRotate: !0,
					echoClone: !0,
					inkCast: !0
				},
				introLore: "Paradox Vault: Claim all 3 Anchor Seals across the Left Wall (90°), Right Wall (270°), and Sky Ceiling (180°) Wings!",
				platforms: [
					{
						id: t.id("hub"),
						x: 1110,
						y: 760,
						w: 340,
						h: 40,
						kind: "solid"
					},
					{
						id: t.id("p_plat"),
						x: 1170,
						y: 500,
						w: 220,
						h: 24,
						kind: "solid"
					},
					{
						id: t.id("spr_hub"),
						x: 1245,
						y: 742,
						w: 70,
						h: 18,
						kind: "spring"
					},
					{
						id: t.id("lw1"),
						x: 800,
						y: 720,
						w: 210,
						h: 24,
						kind: "phase_a"
					},
					{
						id: t.id("lw2"),
						x: 520,
						y: 670,
						w: 210,
						h: 24,
						kind: "phase_b"
					},
					{
						id: t.id("lw_wall"),
						x: 180,
						y: 170,
						w: 36,
						h: 520,
						kind: "solid"
					},
					{
						id: t.id("lw_ret"),
						x: 320,
						y: 560,
						w: 180,
						h: 24,
						kind: "wireframe_floor"
					},
					{
						id: t.id("rw1"),
						x: 1550,
						y: 720,
						w: 240,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("rw2"),
						x: 1860,
						y: 680,
						w: 300,
						h: 30,
						kind: "solid"
					},
					{
						id: t.id("rw_wall"),
						x: 2350,
						y: 170,
						w: 36,
						h: 520,
						kind: "solid"
					},
					{
						id: e,
						x: 2170,
						y: 380,
						w: 180,
						h: 26,
						kind: "hold_gate",
						activeOffsetX: -185,
						activeOffsetY: 0
					},
					{
						id: t.id("rw_ret"),
						x: 2040,
						y: 560,
						w: 180,
						h: 24,
						kind: "wireframe_floor"
					},
					{
						id: t.id("sky_wl"),
						x: 1090,
						y: 170,
						w: 36,
						h: 280,
						kind: "solid"
					},
					{
						id: t.id("sky_ceil"),
						x: 1140,
						y: 130,
						w: 280,
						h: 28,
						kind: "wireframe_floor"
					},
					{
						id: t.id("sky_wr"),
						x: 1434,
						y: 170,
						w: 36,
						h: 280,
						kind: "solid"
					}
				],
				anomalyPortals: [
					{
						id: t.id("ap_lin"),
						x: 430,
						y: 630,
						rotateDir: "cw",
						exitX: 248,
						exitY: 635
					},
					{
						id: t.id("ap_lout"),
						x: 255,
						y: 215,
						rotateDir: "ccw",
						exitX: 390,
						exitY: 515
					},
					{
						id: t.id("ap_rin"),
						x: 2230,
						y: 630,
						rotateDir: "ccw",
						exitX: 2318,
						exitY: 635
					},
					{
						id: t.id("ap_rout"),
						x: 2310,
						y: 215,
						rotateDir: "cw",
						exitX: 2130,
						exitY: 515
					},
					{
						id: t.id("ap_s1"),
						x: 1145,
						y: 425,
						rotateDir: "cw",
						exitX: 1155,
						exitY: 400
					},
					{
						id: t.id("ap_s2"),
						x: 1155,
						y: 195,
						rotateDir: "cw",
						exitX: 1200,
						exitY: 195
					},
					{
						id: t.id("ap_s3"),
						x: 1395,
						y: 195,
						rotateDir: "cw",
						exitX: 1405,
						exitY: 225
					},
					{
						id: t.id("ap_s4"),
						x: 1405,
						y: 420,
						rotateDir: "cw",
						exitX: 1280,
						exitY: 455
					}
				],
				gravityPrisms: [],
				inkStreams: [{
					id: t.id("st_l"),
					x1: 420,
					y1: 520,
					x2: 1145,
					y2: 705,
					color: "#38BDF8"
				}, {
					id: t.id("st_r"),
					x1: 2130,
					y1: 520,
					x2: 1415,
					y2: 705,
					color: "#34D399"
				}],
				switches: [
					{
						id: t.id("s1"),
						x: 216,
						y: 315,
						targetPlatformId: t.id("n1"),
						kind: "seal_pylon",
						label: "Seal I",
						mount: "left_wall"
					},
					{
						id: t.id("hp"),
						x: 2350,
						y: 520,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "Vault Gate",
						mount: "right_wall"
					},
					{
						id: t.id("s2"),
						x: 2350,
						y: 280,
						targetPlatformId: t.id("n2"),
						kind: "seal_pylon",
						label: "Seal II",
						mount: "right_wall"
					},
					{
						id: t.id("s3"),
						x: 1280,
						y: 158,
						targetPlatformId: t.id("n3"),
						kind: "seal_pylon",
						label: "Seal III",
						mount: "ceiling"
					}
				],
				hazards: [{
					id: t.id("spk_lw"),
					kind: "spikes",
					x: 216,
					y: 450,
					w: 18,
					h: 54,
					direction: "right"
				}],
				enemies: [{
					id: t.id("rift"),
					kind: "rift_stalker",
					x: 1670,
					y: 720,
					minX: 1575,
					maxX: 1765,
					speed: 105,
					dashSpeed: 225
				}],
				collectibles: [
					t.lumen(280, 315),
					t.lumen(2285, 280),
					t.lumen(1280, 225),
					t.lumen(905, 670)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1280,
					y: 705,
					kind: "shield",
					duration: 10
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp"),
					x: 1280,
					y: 760,
					mount: "floor"
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 11: return {
			theme: C,
			worldWidth: 3200,
			worldHeight: 960,
			spawn: {
				x: 120,
				y: 700
			},
			portal: {
				x: 3020,
				y: 620
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Edge of the Page: Sprint a full 360° perimeter loop through four Anomaly Ink-Portals while outrunning the Whiteout!",
			whiteoutChase: {
				enabled: !0,
				axis: "x",
				startPos: -220,
				speed: 126
			},
			platforms: [
				{
					id: t.id("s"),
					x: 20,
					y: 740,
					w: 320,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("pa"),
					x: 430,
					y: 700,
					w: 160,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("pb"),
					x: 670,
					y: 650,
					w: 160,
					h: 24,
					kind: "phase_b"
				},
				{
					id: t.id("vwall_l"),
					x: 930,
					y: 180,
					w: 36,
					h: 490,
					kind: "solid"
				},
				{
					id: t.id("ceil"),
					x: 1020,
					y: 150,
					w: 540,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("vwall_r"),
					x: 1690,
					y: 190,
					w: 36,
					h: 480,
					kind: "solid"
				},
				{
					id: t.id("m1"),
					x: 1730,
					y: 680,
					w: 320,
					h: 30,
					kind: "solid"
				},
				{
					id: t.id("rail"),
					x: 2120,
					y: 640,
					w: 320,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 215
				},
				{
					id: t.id("high"),
					x: 2560,
					y: 480,
					w: 240,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("end"),
					x: 2870,
					y: 660,
					w: 280,
					h: 40,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap1"),
					x: 895,
					y: 605,
					rotateDir: "cw",
					exitX: 998,
					exitY: 610
				},
				{
					id: t.id("ap2"),
					x: 998,
					y: 215,
					rotateDir: "cw",
					exitX: 1065,
					exitY: 215
				},
				{
					id: t.id("ap3"),
					x: 1615,
					y: 215,
					rotateDir: "cw",
					exitX: 1658,
					exitY: 245
				},
				{
					id: t.id("ap4"),
					x: 1658,
					y: 635,
					rotateDir: "cw",
					exitX: 1780,
					exitY: 635
				}
			],
			gravityPrisms: [],
			inkStreams: [{
				id: t.id("st1"),
				x1: 2400,
				y1: 600,
				x2: 2630,
				y2: 440,
				color: "#FB7185"
			}],
			switches: [],
			hazards: [{
				id: t.id("saw1"),
				kind: "saw_orb",
				x: 1300,
				y: 230,
				w: 26,
				h: 26,
				moveX: 0,
				moveY: 80,
				speed: 2.3,
				radius: 13
			}, {
				id: t.id("pb"),
				kind: "pulse_barrier",
				x: 2710,
				y: 310,
				w: 18,
				h: 170,
				cycleDuration: 2,
				activeDuration: 1,
				phaseOffset: 0
			}],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 1900,
				y: 590,
				minX: 1780,
				maxX: 2010,
				speed: 105,
				radius: 15
			}],
			collectibles: [
				t.lumen(750, 605),
				t.lumen(1300, 260),
				t.lumen(2280, 595),
				t.lumen(2830, 480)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1790,
				y: 635,
				kind: "invincible",
				duration: 6
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 2830,
				y: 530
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1120,
				y: 178,
				mount: "ceiling"
			}],
			npcs: [],
			loreBeacons: []
		};
		default: return {
			theme: w,
			worldWidth: 1520,
			worldHeight: 920,
			spawn: {
				x: 165,
				y: 730
			},
			portal: {
				x: 760,
				y: 330,
				isGreatAperture: !0
			},
			portalLockedBySeals: !0,
			bossEncounter: {
				id: t.id("boss_null"),
				name: "Arch-Draftsman Null",
				title: "Sovereign of the Unwritten Margin",
				x: 760,
				y: 250,
				maxHp: 4,
				radius: 48,
				style: "arch_draftsman",
				attackInterval: 2.65,
				flipsGravityInPhase2: !0
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				gravityRotate: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Act V Climax: Cycle the 4 corner Anomaly Ink-Portals across Floor, Left Wall, Ceiling, and Right Wall to shatter all 4 Resonance Seals!",
			platforms: [
				{
					id: t.id("fl_l"),
					x: 80,
					y: 770,
					w: 350,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("fl_c1"),
					x: 460,
					y: 770,
					w: 250,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("fl_c2"),
					x: 810,
					y: 770,
					w: 250,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("fl_r"),
					x: 1090,
					y: 770,
					w: 350,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("wall_l"),
					x: 40,
					y: 140,
					w: 36,
					h: 630,
					kind: "solid"
				},
				{
					id: t.id("wall_r"),
					x: 1444,
					y: 140,
					w: 36,
					h: 630,
					kind: "solid"
				},
				{
					id: t.id("ceil_l"),
					x: 120,
					y: 120,
					w: 460,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("ceil_c"),
					x: 620,
					y: 120,
					w: 280,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("ceil_r"),
					x: 940,
					y: 120,
					w: 460,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("ml"),
					x: 165,
					y: 540,
					w: 235,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("mr"),
					x: 1120,
					y: 540,
					w: 235,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("top_hub"),
					x: 620,
					y: 375,
					w: 280,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("spr_l"),
					x: 250,
					y: 752,
					w: 72,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("spr_r"),
					x: 1198,
					y: 752,
					w: 72,
					h: 18,
					kind: "spring"
				}
			],
			anomalyPortals: [
				{
					id: t.id("ap_bl"),
					x: 118,
					y: 725,
					rotateDir: "cw",
					exitX: 108,
					exitY: 645
				},
				{
					id: t.id("ap_tl"),
					x: 108,
					y: 185,
					rotateDir: "cw",
					exitX: 180,
					exitY: 185
				},
				{
					id: t.id("ap_tr"),
					x: 1390,
					y: 185,
					rotateDir: "cw",
					exitX: 1412,
					exitY: 225
				},
				{
					id: t.id("ap_br"),
					x: 1405,
					y: 725,
					rotateDir: "cw",
					exitX: 1320,
					exitY: 720
				}
			],
			inkStreams: [{
				id: t.id("st_l"),
				x1: 365,
				y1: 500,
				x2: 640,
				y2: 330,
				bidirectional: !0,
				color: "#FDE047"
			}, {
				id: t.id("st_r"),
				x1: 1155,
				y1: 500,
				x2: 880,
				y2: 330,
				bidirectional: !0,
				color: "#FDE047"
			}],
			gravityPrisms: [],
			switches: [
				{
					id: t.id("seal1"),
					x: 76,
					y: 420,
					targetPlatformId: t.id("b1"),
					kind: "seal_pylon",
					label: "Seal I",
					mount: "left_wall"
				},
				{
					id: t.id("seal2"),
					x: 1444,
					y: 420,
					targetPlatformId: t.id("b2"),
					kind: "seal_pylon",
					label: "Seal II",
					mount: "right_wall"
				},
				{
					id: t.id("seal3"),
					x: 340,
					y: 148,
					targetPlatformId: t.id("b3"),
					kind: "seal_pylon",
					label: "Seal III",
					mount: "ceiling"
				},
				{
					id: t.id("seal4"),
					x: 1180,
					y: 148,
					targetPlatformId: t.id("b4"),
					kind: "seal_pylon",
					label: "Seal IV",
					mount: "ceiling"
				}
			],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(130, 420),
				t.lumen(1390, 420),
				t.lumen(340, 210),
				t.lumen(1180, 210)
			],
			powerUps: [{
				id: t.id("pu1"),
				x: 580,
				y: 725,
				kind: "shield",
				duration: 10
			}, {
				id: t.id("pu2"),
				x: 940,
				y: 725,
				kind: "time_dilation",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 760,
				y: 560
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 195,
				y: 770,
				mount: "floor"
			}],
			npcs: [{
				...te,
				x: 255,
				y: 770
			}],
			loreBeacons: []
		};
	}
}
function re(e) {
	let t = O(`a6_sg${e}`);
	switch (e) {
		case 1: return {
			theme: T,
			worldWidth: 2600,
			worldHeight: 840,
			spawn: {
				x: 90,
				y: 600
			},
			portal: {
				x: 2440,
				y: 560
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			introLore: "Act VI · The Fifth Axis: Erasure becomes Creation. Blend Phase Shift, Gravity Inversion, and Ink Cast as one chord.",
			platforms: [
				{
					id: t.id("s"),
					x: 20,
					y: 640,
					w: 340,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("pa1"),
					x: 450,
					y: 600,
					w: 170,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("pb1"),
					x: 700,
					y: 560,
					w: 170,
					h: 24,
					kind: "phase_b"
				},
				{
					id: t.id("ceil1"),
					x: 930,
					y: 180,
					w: 340,
					h: 26,
					kind: "phase_a"
				},
				{
					id: t.id("ceil2"),
					x: 1340,
					y: 180,
					w: 340,
					h: 26,
					kind: "phase_b"
				},
				{
					id: t.id("mid"),
					x: 1750,
					y: 590,
					w: 260,
					h: 30,
					kind: "solid"
				},
				{
					id: t.id("rail"),
					x: 2070,
					y: 580,
					w: 180,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 200
				},
				{
					id: t.id("end"),
					x: 2300,
					y: 600,
					w: 250,
					h: 40,
					kind: "solid"
				}
			],
			gravityPrisms: [{
				id: t.id("gp1"),
				x: 860,
				y: 500,
				targetDir: "up"
			}, {
				id: t.id("gp2"),
				x: 1700,
				y: 245,
				targetDir: "down"
			}],
			inkStreams: [],
			switches: [],
			hazards: [{
				id: t.id("saw"),
				kind: "saw_orb",
				x: 1290,
				y: 230,
				w: 26,
				h: 26,
				moveX: 0,
				moveY: 85,
				speed: 2.2,
				radius: 13
			}],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 1900,
				y: 495,
				minX: 1810,
				maxX: 1980,
				speed: 95,
				radius: 15
			}],
			collectibles: [
				t.lumen(535, 555),
				t.lumen(1100, 235),
				t.lumen(1510, 235),
				t.lumen(2160, 530)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1820,
				y: 545,
				kind: "feather",
				duration: 9
			}],
			jumpCrystals: [],
			checkpoints: [{
				id: t.id("cp"),
				x: 1800,
				y: 590
			}],
			npcs: [{
				...te,
				x: 230,
				y: 640
			}],
			loreBeacons: []
		};
		case 2: return {
			theme: T,
			worldWidth: 2700,
			worldHeight: 900,
			spawn: {
				x: 100,
				y: 660
			},
			portal: {
				x: 2530,
				y: 260
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			platforms: [
				{
					id: t.id("s"),
					x: 20,
					y: 700,
					w: 320,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("p1"),
					x: 640,
					y: 450,
					w: 220,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("ceil"),
					x: 1060,
					y: 170,
					w: 420,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("p2"),
					x: 1620,
					y: 620,
					w: 260,
					h: 30,
					kind: "solid"
				},
				{
					id: t.id("end"),
					x: 2360,
					y: 300,
					w: 280,
					h: 40,
					kind: "solid"
				}
			],
			inkStreams: [
				{
					id: t.id("st1"),
					x1: 290,
					y1: 660,
					x2: 680,
					y2: 410,
					bidirectional: !0,
					color: "#22D3EE"
				},
				{
					id: t.id("st2"),
					x1: 830,
					y1: 410,
					x2: 1120,
					y2: 230,
					bidirectional: !0,
					color: "#34D399"
				},
				{
					id: t.id("st3"),
					x1: 1840,
					y1: 580,
					x2: 2400,
					y2: 260,
					bidirectional: !0,
					color: "#FBBF24"
				}
			],
			gravityPrisms: [{
				id: t.id("gp1"),
				x: 1020,
				y: 240,
				targetDir: "up"
			}, {
				id: t.id("gp2"),
				x: 1520,
				y: 240,
				targetDir: "down"
			}],
			switches: [],
			hazards: [{
				id: t.id("spk"),
				kind: "spikes",
				x: 1240,
				y: 198,
				w: 56,
				h: 18,
				direction: "down"
			}],
			enemies: [{
				id: t.id("rift"),
				kind: "rift_stalker",
				x: 1750,
				y: 620,
				minX: 1645,
				maxX: 1840,
				speed: 105,
				dashSpeed: 220
			}],
			collectibles: [
				t.lumen(485, 535),
				t.lumen(1270, 260),
				t.lumen(1750, 570),
				t.lumen(2120, 420)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1680,
				y: 575,
				kind: "shield",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 2050,
				y: 450
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1670,
				y: 620
			}],
			npcs: [],
			loreBeacons: []
		};
		case 3: {
			let e = t.id("hg1"), n = t.id("hg2");
			return {
				theme: E,
				worldWidth: 2650,
				worldHeight: 840,
				spawn: {
					x: 100,
					y: 600
				},
				portal: {
					x: 2490,
					y: 560
				},
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					echoClone: !0,
					inkCast: !0
				},
				platforms: [
					{
						id: t.id("s"),
						x: 20,
						y: 640,
						w: 620,
						h: 40,
						kind: "solid"
					},
					{
						id: e,
						x: 540,
						y: 480,
						w: 26,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -175
					},
					{
						id: t.id("mid"),
						x: 960,
						y: 610,
						w: 720,
						h: 40,
						kind: "solid"
					},
					{
						id: n,
						x: 1580,
						y: 450,
						w: 26,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -175
					},
					{
						id: t.id("end"),
						x: 2240,
						y: 600,
						w: 340,
						h: 40,
						kind: "solid"
					}
				],
				switches: [{
					id: t.id("hp1"),
					x: 250,
					y: 640,
					targetPlatformId: e,
					kind: "hold_plate",
					label: "Harmonic Gate I"
				}, {
					id: t.id("hp2"),
					x: 1060,
					y: 610,
					targetPlatformId: n,
					kind: "hold_plate",
					label: "Harmonic Gate II"
				}],
				gravityPrisms: [],
				inkStreams: [],
				hazards: [{
					id: t.id("pb1"),
					kind: "pulse_barrier",
					x: 1320,
					y: 410,
					w: 18,
					h: 200,
					cycleDuration: 2,
					activeDuration: 1.7,
					phaseOffset: 0
				}, {
					id: t.id("saw1"),
					kind: "saw_orb",
					x: 1960,
					y: 530,
					w: 26,
					h: 26,
					moveX: 0,
					moveY: 95,
					speed: 2.3,
					radius: 13
				}],
				enemies: [],
				collectibles: [
					t.lumen(800, 560),
					t.lumen(1450, 560),
					t.lumen(1960, 490),
					t.lumen(2380, 550)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1e3,
					y: 565,
					kind: "speed",
					duration: 8
				}],
				jumpCrystals: [{
					id: t.id("jc1"),
					x: 800,
					y: 590
				}, {
					id: t.id("jc2"),
					x: 1960,
					y: 575
				}],
				checkpoints: [{
					id: t.id("cp"),
					x: 1010,
					y: 610
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 4: return {
			theme: E,
			worldWidth: 3400,
			worldHeight: 840,
			spawn: {
				x: 170,
				y: 580
			},
			portal: {
				x: 3240,
				y: 430
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			whiteoutChase: {
				enabled: !0,
				axis: "x",
				startPos: -190,
				speed: 162
			},
			platforms: [
				{
					id: t.id("s"),
					x: 20,
					y: 620,
					w: 360,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("rail1"),
					x: 440,
					y: 600,
					w: 340,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 225
				},
				{
					id: t.id("pa"),
					x: 860,
					y: 550,
					w: 170,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("pb"),
					x: 1110,
					y: 500,
					w: 170,
					h: 24,
					kind: "phase_b"
				},
				{
					id: t.id("mid"),
					x: 1370,
					y: 550,
					w: 300,
					h: 30,
					kind: "solid"
				},
				{
					id: t.id("rail2"),
					x: 2060,
					y: 360,
					w: 340,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 230
				},
				{
					id: t.id("unst"),
					x: 2510,
					y: 430,
					w: 200,
					h: 22,
					kind: "unstable_ink",
					dissolveDuration: .65
				},
				{
					id: t.id("wire"),
					x: 2800,
					y: 470,
					w: 200,
					h: 24,
					kind: "wireframe_floor"
				},
				{
					id: t.id("end"),
					x: 3080,
					y: 470,
					w: 260,
					h: 40,
					kind: "solid"
				}
			],
			inkStreams: [{
				id: t.id("st"),
				x1: 1620,
				y1: 510,
				x2: 2080,
				y2: 320,
				color: "#34D399"
			}],
			gravityPrisms: [],
			switches: [],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(610, 550),
				t.lumen(1195, 450),
				t.lumen(2230, 310),
				t.lumen(2900, 420)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1460,
				y: 505,
				kind: "speed",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 2740,
				y: 410
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1450,
				y: 550
			}],
			npcs: [],
			loreBeacons: []
		};
		case 5: {
			let e = t.id("hg_r");
			return {
				theme: T,
				worldWidth: 2560,
				worldHeight: 960,
				spawn: {
					x: 1280,
					y: 690
				},
				portal: {
					x: 1280,
					y: 420
				},
				portalLockedBySeals: !0,
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					echoClone: !0,
					inkCast: !0
				},
				platforms: [
					{
						id: t.id("hub"),
						x: 1090,
						y: 740,
						w: 380,
						h: 40,
						kind: "solid"
					},
					{
						id: t.id("p_plat"),
						x: 1170,
						y: 465,
						w: 220,
						h: 24,
						kind: "solid"
					},
					{
						id: t.id("spr_h"),
						x: 1245,
						y: 722,
						w: 70,
						h: 18,
						kind: "spring"
					},
					{
						id: t.id("w1"),
						x: 760,
						y: 690,
						w: 210,
						h: 24,
						kind: "phase_a"
					},
					{
						id: t.id("w_c"),
						x: 170,
						y: 210,
						w: 500,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("w_s"),
						x: 150,
						y: 540,
						w: 240,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("e1"),
						x: 1570,
						y: 690,
						w: 240,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("e2"),
						x: 1900,
						y: 660,
						w: 480,
						h: 32,
						kind: "solid"
					},
					{
						id: e,
						x: 2120,
						y: 500,
						w: 26,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -175
					},
					{
						id: t.id("crown"),
						x: 1100,
						y: 185,
						w: 360,
						h: 26,
						kind: "wireframe_floor"
					}
				],
				gravityPrisms: [{
					id: t.id("gp1"),
					x: 640,
					y: 580,
					targetDir: "up"
				}, {
					id: t.id("gp2"),
					x: 260,
					y: 285,
					targetDir: "down"
				}],
				inkStreams: [
					{
						id: t.id("st_c"),
						x1: 1210,
						y1: 425,
						x2: 1210,
						y2: 145,
						bidirectional: !0,
						color: "#34D399"
					},
					{
						id: t.id("st_w"),
						x1: 270,
						y1: 495,
						x2: 1130,
						y2: 685,
						color: "#22D3EE"
					},
					{
						id: t.id("st_e"),
						x1: 2290,
						y1: 615,
						x2: 1430,
						y2: 685,
						color: "#FBBF24"
					}
				],
				switches: [
					{
						id: t.id("s1"),
						x: 230,
						y: 540,
						targetPlatformId: t.id("x1"),
						kind: "seal_pylon",
						label: "Seal I"
					},
					{
						id: t.id("hp"),
						x: 1960,
						y: 660,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "East Gate"
					},
					{
						id: t.id("s2"),
						x: 2240,
						y: 660,
						targetPlatformId: t.id("x2"),
						kind: "seal_pylon",
						label: "Seal II"
					},
					{
						id: t.id("s3"),
						x: 1380,
						y: 185,
						targetPlatformId: t.id("x3"),
						kind: "seal_pylon",
						label: "Seal III"
					}
				],
				hazards: [{
					id: t.id("saw"),
					kind: "saw_orb",
					x: 430,
					y: 255,
					w: 26,
					h: 26,
					moveX: 0,
					moveY: 95,
					speed: 2.3,
					radius: 13
				}],
				enemies: [{
					id: t.id("sent"),
					kind: "void_sentinel",
					x: 1690,
					y: 600,
					minX: 1590,
					maxX: 1790,
					speed: 105,
					radius: 15
				}],
				collectibles: [
					t.lumen(420, 280),
					t.lumen(2240, 610),
					t.lumen(1280, 140),
					t.lumen(865, 645)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1280,
					y: 690,
					kind: "magnet",
					duration: 10
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp"),
					x: 1280,
					y: 740
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 6: return {
			theme: E,
			worldWidth: 1420,
			worldHeight: 860,
			spawn: {
				x: 140,
				y: 680
			},
			portal: {
				x: 710,
				y: 310
			},
			portalLockedBySeals: !0,
			bossEncounter: {
				id: t.id("boss_weaver"),
				name: "The Chromatic Weaver",
				title: "Architect of Five Harmonics",
				x: 710,
				y: 235,
				maxHp: 4,
				radius: 46,
				style: "chromatic_weaver",
				attackInterval: 2.5
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			platforms: [
				{
					id: t.id("f1"),
					x: 60,
					y: 720,
					w: 340,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("f2"),
					x: 450,
					y: 720,
					w: 230,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("f3"),
					x: 740,
					y: 720,
					w: 230,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("f4"),
					x: 1020,
					y: 720,
					w: 340,
					h: 36,
					kind: "solid"
				},
				{
					id: t.id("ml"),
					x: 150,
					y: 505,
					w: 230,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("mr"),
					x: 1040,
					y: 505,
					w: 230,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("ul"),
					x: 250,
					y: 290,
					w: 210,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("ur"),
					x: 960,
					y: 290,
					w: 210,
					h: 24,
					kind: "phase_b"
				},
				{
					id: t.id("top"),
					x: 580,
					y: 350,
					w: 260,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("spr_l"),
					x: 110,
					y: 702,
					w: 72,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("spr_r"),
					x: 1240,
					y: 702,
					w: 72,
					h: 18,
					kind: "spring"
				}
			],
			inkStreams: [{
				id: t.id("st_l"),
				x1: 340,
				y1: 465,
				x2: 610,
				y2: 305,
				bidirectional: !0,
				color: "#34D399"
			}, {
				id: t.id("st_r"),
				x1: 1080,
				y1: 465,
				x2: 810,
				y2: 305,
				bidirectional: !0,
				color: "#34D399"
			}],
			gravityPrisms: [],
			switches: [
				{
					id: t.id("s1"),
					x: 240,
					y: 505,
					targetPlatformId: t.id("w1"),
					kind: "seal_pylon",
					label: "Seal I"
				},
				{
					id: t.id("s2"),
					x: 1180,
					y: 505,
					targetPlatformId: t.id("w2"),
					kind: "seal_pylon",
					label: "Seal II"
				},
				{
					id: t.id("s3"),
					x: 355,
					y: 290,
					targetPlatformId: t.id("w3"),
					kind: "seal_pylon",
					label: "Seal III"
				},
				{
					id: t.id("s4"),
					x: 1065,
					y: 290,
					targetPlatformId: t.id("w4"),
					kind: "seal_pylon",
					label: "Seal IV"
				}
			],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(240, 455),
				t.lumen(1180, 455),
				t.lumen(355, 240),
				t.lumen(1065, 240)
			],
			powerUps: [{
				id: t.id("pu1"),
				x: 550,
				y: 675,
				kind: "shield",
				duration: 9
			}, {
				id: t.id("pu2"),
				x: 870,
				y: 675,
				kind: "invincible",
				duration: 7
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 710,
				y: 540
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 160,
				y: 720
			}],
			npcs: [],
			loreBeacons: []
		};
		case 7: return {
			theme: T,
			worldWidth: 1200,
			worldHeight: 1680,
			spawn: {
				x: 160,
				y: 1520
			},
			portal: {
				x: 960,
				y: 170
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			platforms: [
				{
					id: t.id("b"),
					x: 80,
					y: 1560,
					w: 380,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("s1"),
					x: 390,
					y: 1542,
					w: 72,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("p1"),
					x: 560,
					y: 1350,
					w: 260,
					h: 26,
					kind: "phase_a"
				},
				{
					id: t.id("p2"),
					x: 840,
					y: 1180,
					w: 240,
					h: 26,
					kind: "phase_b"
				},
				{
					id: t.id("ceil"),
					x: 380,
					y: 760,
					w: 540,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("p3"),
					x: 130,
					y: 920,
					w: 230,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("p4"),
					x: 240,
					y: 500,
					w: 240,
					h: 26,
					kind: "wireframe_floor"
				},
				{
					id: t.id("end"),
					x: 800,
					y: 215,
					w: 310,
					h: 38,
					kind: "solid"
				}
			],
			gravityPrisms: [{
				id: t.id("gp1"),
				x: 900,
				y: 960,
				targetDir: "up"
			}, {
				id: t.id("gp2"),
				x: 320,
				y: 810,
				targetDir: "down"
			}],
			inkStreams: [{
				id: t.id("st1"),
				x1: 350,
				y1: 460,
				x2: 835,
				y2: 175,
				color: "#22D3EE"
			}],
			switches: [],
			hazards: [{
				id: t.id("saw"),
				kind: "saw_orb",
				x: 640,
				y: 810,
				w: 26,
				h: 26,
				moveX: 160,
				moveY: 0,
				speed: 2.3,
				radius: 13
			}],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 680,
				y: 1210,
				minX: 560,
				maxX: 800,
				speed: 105,
				radius: 15
			}],
			collectibles: [
				t.lumen(690, 1300),
				t.lumen(650, 850),
				t.lumen(360, 455),
				t.lumen(620, 310)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 220,
				y: 875,
				kind: "feather",
				duration: 9
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 460,
				y: 650
			}],
			checkpoints: [{
				id: t.id("cp1"),
				x: 660,
				y: 1350
			}, {
				id: t.id("cp2"),
				x: 240,
				y: 920
			}],
			npcs: [],
			loreBeacons: []
		};
		case 8: {
			let e = t.id("hg");
			return {
				theme: E,
				worldWidth: 2700,
				worldHeight: 840,
				spawn: {
					x: 100,
					y: 600
				},
				portal: {
					x: 2530,
					y: 540
				},
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					echoClone: !0,
					inkCast: !0
				},
				platforms: [
					{
						id: t.id("s"),
						x: 20,
						y: 640,
						w: 580,
						h: 40,
						kind: "solid"
					},
					{
						id: t.id("mov1"),
						x: 690,
						y: 600,
						w: 180,
						h: 24,
						kind: "moving",
						moveX: 120,
						moveY: 0,
						speed: 1.9
					},
					{
						id: t.id("m2"),
						x: 1080,
						y: 600,
						w: 660,
						h: 36,
						kind: "solid"
					},
					{
						id: e,
						x: 1640,
						y: 440,
						w: 26,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -175
					},
					{
						id: t.id("wire"),
						x: 1840,
						y: 560,
						w: 240,
						h: 26,
						kind: "wireframe_floor"
					},
					{
						id: t.id("end"),
						x: 2260,
						y: 580,
						w: 360,
						h: 40,
						kind: "solid"
					}
				],
				switches: [{
					id: t.id("hp"),
					x: 1180,
					y: 600,
					targetPlatformId: e,
					kind: "hold_plate",
					label: "Chrono Gate"
				}],
				gravityPrisms: [],
				inkStreams: [],
				hazards: [{
					id: t.id("pb1"),
					kind: "pulse_barrier",
					x: 420,
					y: 440,
					w: 18,
					h: 200,
					cycleDuration: 1.9,
					activeDuration: 1.6,
					phaseOffset: 0
				}, {
					id: t.id("pb2"),
					kind: "pulse_barrier",
					x: 1450,
					y: 400,
					w: 18,
					h: 200,
					cycleDuration: 1.9,
					activeDuration: 1.6,
					phaseOffset: .3
				}],
				enemies: [{
					id: t.id("rift"),
					kind: "rift_stalker",
					x: 1960,
					y: 560,
					minX: 1865,
					maxX: 2055,
					speed: 115,
					dashSpeed: 240
				}],
				collectibles: [
					t.lumen(520, 585),
					t.lumen(820, 550),
					t.lumen(1540, 545),
					t.lumen(2150, 500)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1130,
					y: 555,
					kind: "time_dilation",
					duration: 8
				}],
				jumpCrystals: [{
					id: t.id("jc"),
					x: 2150,
					y: 530
				}],
				checkpoints: [{
					id: t.id("cp"),
					x: 1140,
					y: 600
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 9: return {
			theme: T,
			worldWidth: 1240,
			worldHeight: 1720,
			spawn: {
				x: 180,
				y: 1540
			},
			portal: {
				x: 960,
				y: 165
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			whiteoutChase: {
				enabled: !0,
				axis: "y",
				startPos: 1780,
				speed: -94
			},
			platforms: [
				{
					id: t.id("b"),
					x: 80,
					y: 1580,
					w: 360,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("s1"),
					x: 360,
					y: 1562,
					w: 70,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("l1"),
					x: 540,
					y: 1360,
					w: 280,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("l2"),
					x: 180,
					y: 1120,
					w: 240,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("s2"),
					x: 210,
					y: 1102,
					w: 70,
					h: 18,
					kind: "spring"
				},
				{
					id: t.id("l3"),
					x: 470,
					y: 880,
					w: 270,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("l4"),
					x: 780,
					y: 520,
					w: 250,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("l5"),
					x: 400,
					y: 340,
					w: 240,
					h: 26,
					kind: "solid"
				},
				{
					id: t.id("end"),
					x: 780,
					y: 210,
					w: 320,
					h: 38,
					kind: "solid"
				}
			],
			inkStreams: [{
				id: t.id("st1"),
				x1: 680,
				y1: 840,
				x2: 880,
				y2: 475,
				color: "#34D399"
			}, {
				id: t.id("st2"),
				x1: 520,
				y1: 300,
				x2: 830,
				y2: 170,
				color: "#FDE047"
			}],
			gravityPrisms: [],
			switches: [],
			hazards: [],
			enemies: [],
			collectibles: [
				t.lumen(680, 1315),
				t.lumen(300, 1070),
				t.lumen(900, 475),
				t.lumen(520, 295)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 580,
				y: 835,
				kind: "speed",
				duration: 8
			}],
			jumpCrystals: [{
				id: t.id("jc1"),
				x: 480,
				y: 1210
			}, {
				id: t.id("jc2"),
				x: 640,
				y: 400
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 560,
				y: 880
			}],
			npcs: [],
			loreBeacons: []
		};
		case 10: {
			let e = t.id("hg_m");
			return {
				theme: E,
				worldWidth: 2560,
				worldHeight: 960,
				spawn: {
					x: 1280,
					y: 690
				},
				portal: {
					x: 1280,
					y: 420
				},
				portalLockedBySeals: !0,
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					echoClone: !0,
					inkCast: !0
				},
				platforms: [
					{
						id: t.id("hub"),
						x: 1100,
						y: 740,
						w: 360,
						h: 40,
						kind: "solid"
					},
					{
						id: t.id("p_plat"),
						x: 1170,
						y: 465,
						w: 220,
						h: 24,
						kind: "solid"
					},
					{
						id: t.id("spr_h"),
						x: 1245,
						y: 722,
						w: 70,
						h: 18,
						kind: "spring"
					},
					{
						id: t.id("w1"),
						x: 780,
						y: 690,
						w: 190,
						h: 24,
						kind: "phase_b"
					},
					{
						id: t.id("w_c"),
						x: 180,
						y: 210,
						w: 480,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("w_s"),
						x: 160,
						y: 540,
						w: 240,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("e1"),
						x: 1560,
						y: 690,
						w: 250,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("e2"),
						x: 1900,
						y: 660,
						w: 480,
						h: 32,
						kind: "solid"
					},
					{
						id: e,
						x: 2120,
						y: 500,
						w: 26,
						h: 160,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -175
					},
					{
						id: t.id("zen"),
						x: 1090,
						y: 185,
						w: 380,
						h: 26,
						kind: "solid"
					}
				],
				gravityPrisms: [{
					id: t.id("gp1"),
					x: 630,
					y: 580,
					targetDir: "up"
				}, {
					id: t.id("gp2"),
					x: 260,
					y: 285,
					targetDir: "down"
				}],
				inkStreams: [
					{
						id: t.id("st_z"),
						x1: 1210,
						y1: 425,
						x2: 1210,
						y2: 145,
						bidirectional: !0,
						color: "#FDE047"
					},
					{
						id: t.id("st_w"),
						x1: 280,
						y1: 495,
						x2: 1130,
						y2: 685,
						color: "#22D3EE"
					},
					{
						id: t.id("st_e"),
						x1: 2290,
						y1: 615,
						x2: 1430,
						y2: 685,
						color: "#34D399"
					}
				],
				switches: [
					{
						id: t.id("s1"),
						x: 240,
						y: 540,
						targetPlatformId: t.id("y1"),
						kind: "seal_pylon",
						label: "Seal I"
					},
					{
						id: t.id("hp"),
						x: 1950,
						y: 660,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "Mirror Gate"
					},
					{
						id: t.id("s2"),
						x: 2240,
						y: 660,
						targetPlatformId: t.id("y2"),
						kind: "seal_pylon",
						label: "Seal II"
					},
					{
						id: t.id("s3"),
						x: 1380,
						y: 185,
						targetPlatformId: t.id("y3"),
						kind: "seal_pylon",
						label: "Seal III"
					}
				],
				hazards: [{
					id: t.id("pb"),
					kind: "pulse_barrier",
					x: 2040,
					y: 470,
					w: 18,
					h: 190,
					cycleDuration: 2,
					activeDuration: 1.55,
					phaseOffset: 0
				}],
				enemies: [{
					id: t.id("rift"),
					kind: "rift_stalker",
					x: 1690,
					y: 690,
					minX: 1585,
					maxX: 1785,
					speed: 115,
					dashSpeed: 240
				}],
				collectibles: [
					t.lumen(420, 280),
					t.lumen(2240, 610),
					t.lumen(1280, 140),
					t.lumen(875, 645)
				],
				powerUps: [{
					id: t.id("pu"),
					x: 1280,
					y: 690,
					kind: "shield",
					duration: 10
				}],
				jumpCrystals: [],
				checkpoints: [{
					id: t.id("cp"),
					x: 1280,
					y: 740
				}],
				npcs: [],
				loreBeacons: []
			};
		}
		case 11: return {
			theme: D,
			worldWidth: 3350,
			worldHeight: 860,
			spawn: {
				x: 140,
				y: 600
			},
			portal: {
				x: 3190,
				y: 410
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityFlip: !0,
				echoClone: !0,
				inkCast: !0
			},
			whiteoutChase: {
				enabled: !0,
				axis: "x",
				startPos: -220,
				speed: 154
			},
			platforms: [
				{
					id: t.id("s"),
					x: 20,
					y: 640,
					w: 320,
					h: 40,
					kind: "solid"
				},
				{
					id: t.id("rail1"),
					x: 420,
					y: 610,
					w: 320,
					h: 22,
					kind: "conveyor",
					conveyorSpeed: 220
				},
				{
					id: t.id("pa"),
					x: 830,
					y: 550,
					w: 160,
					h: 24,
					kind: "phase_a"
				},
				{
					id: t.id("ceil"),
					x: 1060,
					y: 185,
					w: 460,
					h: 28,
					kind: "solid"
				},
				{
					id: t.id("mid"),
					x: 1620,
					y: 580,
					w: 340,
					h: 30,
					kind: "solid"
				},
				{
					id: t.id("pb"),
					x: 2050,
					y: 520,
					w: 170,
					h: 24,
					kind: "phase_b"
				},
				{
					id: t.id("high"),
					x: 2480,
					y: 350,
					w: 280,
					h: 28,
					kind: "wireframe_floor"
				},
				{
					id: t.id("end"),
					x: 3010,
					y: 450,
					w: 280,
					h: 40,
					kind: "solid"
				}
			],
			gravityPrisms: [{
				id: t.id("gp1"),
				x: 980,
				y: 485,
				targetDir: "up"
			}, {
				id: t.id("gp2"),
				x: 1510,
				y: 245,
				targetDir: "down"
			}],
			inkStreams: [{
				id: t.id("st"),
				x1: 2190,
				y1: 480,
				x2: 2520,
				y2: 310,
				color: "#FDE047"
			}],
			switches: [],
			hazards: [{
				id: t.id("saw1"),
				kind: "saw_orb",
				x: 1280,
				y: 240,
				w: 26,
				h: 26,
				moveX: 0,
				moveY: 80,
				speed: 2.4,
				radius: 13
			}, {
				id: t.id("pb_end"),
				kind: "pulse_barrier",
				x: 2660,
				y: 180,
				w: 18,
				h: 170,
				cycleDuration: 1.85,
				activeDuration: .95,
				phaseOffset: 0
			}],
			enemies: [{
				id: t.id("sent"),
				kind: "void_sentinel",
				x: 1790,
				y: 485,
				minX: 1670,
				maxX: 1910,
				speed: 115,
				radius: 15
			}],
			collectibles: [
				t.lumen(580, 560),
				t.lumen(1290, 260),
				t.lumen(2135, 470),
				t.lumen(2880, 360)
			],
			powerUps: [{
				id: t.id("pu"),
				x: 1680,
				y: 535,
				kind: "invincible",
				duration: 7
			}],
			jumpCrystals: [{
				id: t.id("jc"),
				x: 2880,
				y: 400
			}],
			checkpoints: [{
				id: t.id("cp"),
				x: 1680,
				y: 580
			}],
			npcs: [],
			loreBeacons: []
		};
		default: {
			let e = t.id("hg_omega");
			return {
				theme: D,
				worldWidth: 1520,
				worldHeight: 900,
				spawn: {
					x: 150,
					y: 710
				},
				portal: {
					x: 760,
					y: 310,
					isGreatAperture: !0
				},
				portalLockedBySeals: !0,
				bossEncounter: {
					id: t.id("boss_omega"),
					name: "The Omega Polytope",
					title: "Sovereign Core of All Five Axes",
					x: 760,
					y: 230,
					maxHp: 5,
					radius: 52,
					style: "omega_polytope",
					attackInterval: 2.35,
					flipsGravityInPhase2: !0
				},
				abilities: {
					doubleJump: !0,
					phaseShift: !0,
					gravityFlip: !0,
					echoClone: !0,
					inkCast: !0
				},
				introLore: "Grand Finale: Shatter all 5 Resonance Seals across the Omega Arena—including the Echo-Locked Core Seal—to ascend as Sovereign of Five Axes!",
				platforms: [
					{
						id: t.id("f_l"),
						x: 60,
						y: 750,
						w: 360,
						h: 36,
						kind: "solid"
					},
					{
						id: t.id("f_c1"),
						x: 460,
						y: 750,
						w: 260,
						h: 26,
						kind: "wireframe_floor"
					},
					{
						id: t.id("f_c2"),
						x: 800,
						y: 750,
						w: 260,
						h: 26,
						kind: "wireframe_floor"
					},
					{
						id: t.id("f_r"),
						x: 1100,
						y: 750,
						w: 360,
						h: 36,
						kind: "solid"
					},
					{
						id: t.id("ml"),
						x: 150,
						y: 530,
						w: 240,
						h: 26,
						kind: "solid"
					},
					{
						id: t.id("mr"),
						x: 1130,
						y: 530,
						w: 240,
						h: 26,
						kind: "solid"
					},
					{
						id: t.id("ceil_l"),
						x: 170,
						y: 130,
						w: 320,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("ceil_r"),
						x: 1030,
						y: 130,
						w: 320,
						h: 28,
						kind: "solid"
					},
					{
						id: t.id("top_hub"),
						x: 610,
						y: 355,
						w: 300,
						h: 26,
						kind: "solid"
					},
					{
						id: t.id("bot_vault"),
						x: 620,
						y: 635,
						w: 280,
						h: 26,
						kind: "solid"
					},
					{
						id: e,
						x: 745,
						y: 515,
						w: 24,
						h: 120,
						kind: "hold_gate",
						activeOffsetX: 0,
						activeOffsetY: -125
					},
					{
						id: t.id("spr_l"),
						x: 100,
						y: 732,
						w: 72,
						h: 18,
						kind: "spring"
					},
					{
						id: t.id("spr_r"),
						x: 1348,
						y: 732,
						w: 72,
						h: 18,
						kind: "spring"
					}
				],
				inkStreams: [{
					id: t.id("st_l"),
					x1: 350,
					y1: 490,
					x2: 635,
					y2: 310,
					bidirectional: !0,
					color: "#22D3EE"
				}, {
					id: t.id("st_r"),
					x1: 1170,
					y1: 490,
					x2: 885,
					y2: 310,
					bidirectional: !0,
					color: "#22D3EE"
				}],
				gravityPrisms: [{
					id: t.id("gp_l"),
					x: 430,
					y: 420,
					targetDir: "flip"
				}, {
					id: t.id("gp_r"),
					x: 1090,
					y: 420,
					targetDir: "flip"
				}],
				switches: [
					{
						id: t.id("s1"),
						x: 250,
						y: 530,
						targetPlatformId: t.id("o1"),
						kind: "seal_pylon",
						label: "Seal I"
					},
					{
						id: t.id("s2"),
						x: 1270,
						y: 530,
						targetPlatformId: t.id("o2"),
						kind: "seal_pylon",
						label: "Seal II"
					},
					{
						id: t.id("s3"),
						x: 330,
						y: 158,
						targetPlatformId: t.id("o3"),
						kind: "seal_pylon",
						label: "Seal III"
					},
					{
						id: t.id("s4"),
						x: 1190,
						y: 158,
						targetPlatformId: t.id("o4"),
						kind: "seal_pylon",
						label: "Seal IV"
					},
					{
						id: t.id("hp_c"),
						x: 645,
						y: 635,
						targetPlatformId: e,
						kind: "hold_plate",
						label: "Core Gate"
					},
					{
						id: t.id("s5"),
						x: 845,
						y: 635,
						targetPlatformId: t.id("o5"),
						kind: "seal_pylon",
						label: "Omega Seal"
					}
				],
				hazards: [],
				enemies: [],
				collectibles: [
					t.lumen(250, 480),
					t.lumen(1270, 480),
					t.lumen(330, 210),
					t.lumen(1190, 210),
					t.lumen(845, 585)
				],
				powerUps: [{
					id: t.id("pu1"),
					x: 520,
					y: 705,
					kind: "shield",
					duration: 10
				}, {
					id: t.id("pu2"),
					x: 1e3,
					y: 705,
					kind: "feather",
					duration: 10
				}],
				jumpCrystals: [{
					id: t.id("jc"),
					x: 760,
					y: 465
				}],
				checkpoints: [{
					id: t.id("cp"),
					x: 160,
					y: 750
				}],
				npcs: [],
				loreBeacons: []
			};
		}
	}
}
var ie = [
	{
		title: "The Torn Margin",
		tier: "90° Margin Anomaly",
		atmosphere: "Every Ink-Portal rotates gravity 90°, turning walls and ceilings into walkable planes."
	},
	{
		title: "Twin Ink Reflections",
		tier: "Chrono Anomaly",
		atmosphere: "Temporal Echo clones linger 3.5 seconds behind to depress floor, wall, and ceiling Hold Plates."
	},
	{
		title: "Draftsman’s Brush",
		tier: "Ink-Cast Anomaly",
		atmosphere: "Stamp horizontal and vertical Ink Ledges along sheer shafts between Ink-Portals and Ink-Streams."
	},
	{
		title: "Whiteout Tide",
		tier: "Erasure Chase",
		atmosphere: "Outrun the Null Whiteout wave across horizontal Vector Rails, vertical walls, and overhead ceilings."
	},
	{
		title: "The Sealed Hub",
		tier: "Hub Anomaly",
		atmosphere: "Cycle 360° clockwise and counter-clockwise Anomaly Wings to shatter both Anchor Seals."
	},
	{
		title: "Warden of Erasure",
		tier: "Boss Arena I",
		atmosphere: "Scale the left and right walls through corner Ink-Portals to shatter The Un-Inker Sentinel’s Seals."
	},
	{
		title: "Inverted Chimney",
		tier: "Vertical Anomaly",
		atmosphere: "Spiral skyward across Right Wall, Ceiling, and Left Wall planes through chained Ink-Portals."
	},
	{
		title: "Chrono Beam Corridor",
		tier: "Occlusion Anomaly",
		atmosphere: "Leave Temporal Echo silhouettes inside vertical and horizontal Pulse Beams to carve safe shadows."
	},
	{
		title: "Rising Bleach Flood",
		tier: "Vertical Chase",
		atmosphere: "Sprint up vertical walls and dash across overhead beams ahead of the rising Null Whiteout."
	},
	{
		title: "Paradox Vault",
		tier: "Tri-Wing Hub",
		atmosphere: "Three Wings test Left Wall (90°), Right Wall (270°), and Sky Ceiling (180°) traversal."
	},
	{
		title: "Edge of the Page",
		tier: "Margin Gauntlet",
		atmosphere: "Chain a full 360° Anomaly rotation loop along the margin while outpacing the Whiteout wave."
	},
	{
		title: "Throne of the Un-Inker",
		tier: "Act V Final Boss",
		atmosphere: "Arch-Draftsman Null commands four floor, wall, and ceiling Seals in a 4-plane Anomaly Throne."
	}
], k = [
	{
		title: "Harmonic Reversal",
		tier: "Fifth-Axis Awakening",
		atmosphere: "Cobalt and Copper Phase planes weave cleanly through inverted-gravity chambers."
	},
	{
		title: "Chromatic Conduits",
		tier: "Stream Resonance",
		atmosphere: "Triple-chained Ink-Streams launch Dot across suspended prismatic islands."
	},
	{
		title: "Symmetry of Five",
		tier: "Chrono-Cast",
		atmosphere: "Combine Echo Hold Plates, beam occlusion, and mid-air Ink-Cast ledges in rhythm."
	},
	{
		title: "Prismatic Surge",
		tier: "Harmonic Chase",
		atmosphere: "High-speed Whiteout sweeps across phase-shifted Vector Rails."
	},
	{
		title: "The Four-Wing Nexus",
		tier: "Nexus Hub",
		atmosphere: "Three harmonic wings loop through Ink-Streams back into the central locked Aperture."
	},
	{
		title: "Weaver of the Fifth Axis",
		tier: "Boss Arena II",
		atmosphere: "The Chromatic Weaver guards four phase-split Resonance Seals."
	},
	{
		title: "Celestial Chimney",
		tier: "Fifth-Axis Spire",
		atmosphere: "A towering multi-axis ascent weaving phase planes, Sentinels, and Ink-Streams."
	},
	{
		title: "Chrono-Lattice Gauntlet",
		tier: "Lattice Mastery",
		atmosphere: "Time Dilation, moving rails, and Echo beam shields synchronize into one flow."
	},
	{
		title: "Rising Continuum Tide",
		tier: "Apex Vertical Chase",
		atmosphere: "A relentless chromatic wave rises beneath fast vertical Ink-Streams."
	},
	{
		title: "Mirror of All Axes",
		tier: "Omni-Wing Hub",
		atmosphere: "Three master wings fuse every mechanic across all six Acts."
	},
	{
		title: "The Final Margin",
		tier: "Omega Approach",
		atmosphere: "One last exhilarating sprint before the Fifth-Axis Sovereign Throne."
	},
	{
		title: "Omega Continuum",
		tier: "Grand Finale Boss",
		atmosphere: "Shatter all five Seals against the Omega Polytope to claim the Fifth-Axis Crown."
	}
];
function ae(e) {
	let t = 72 + e, n = ie[e - 1], r = ne(e);
	return {
		index: t,
		act: 5,
		stageKind: "anomaly",
		stageNumber: e,
		stageTotal: 12,
		difficultyTier: n.tier,
		visualArchetype: 9,
		roman: `V-${e}`,
		title: n.title,
		subtitle: `Anomaly ${e} of 12 · ${n.tier}`,
		atmosphere: n.atmosphere,
		actLabel: "Act V · The Unwritten Margin",
		trialRange: `Anomaly ${e} of 12`,
		worldWidth: r.worldWidth,
		worldHeight: r.worldHeight,
		spawn: r.spawn,
		portal: r.portal,
		abilities: {
			...r.abilities,
			gravityRotate: !0
		},
		theme: r.theme,
		platforms: r.platforms,
		switches: r.switches,
		hazards: r.hazards,
		enemies: r.enemies,
		collectibles: r.collectibles,
		powerUps: r.powerUps,
		jumpCrystals: r.jumpCrystals,
		checkpoints: r.checkpoints,
		npcs: r.npcs,
		loreBeacons: [...r.introLore ? [{
			id: `lore_a5_${e}`,
			x: r.spawn.x + 24,
			y: r.spawn.y + 40,
			text: r.introLore
		}] : [], ...r.loreBeacons],
		gravityPrisms: r.gravityPrisms,
		anomalyPortals: r.anomalyPortals ?? [],
		anomalyGravityRotation: !0,
		inkStreams: r.inkStreams,
		whiteoutChase: r.whiteoutChase,
		bossEncounter: r.bossEncounter,
		portalLockedBySeals: r.portalLockedBySeals
	};
}
function oe(e) {
	let t = 84 + e, n = k[e - 1], r = re(e);
	return {
		index: t,
		act: 6,
		stageKind: "singularity",
		stageNumber: e,
		stageTotal: 12,
		difficultyTier: n.tier,
		visualArchetype: 10,
		roman: `VI-${e}`,
		title: n.title,
		subtitle: `Singularity ${e} of 12 · ${n.tier}`,
		atmosphere: n.atmosphere,
		actLabel: "Act VI · The Fifth Axis",
		trialRange: `Singularity ${e} of 12`,
		worldWidth: r.worldWidth,
		worldHeight: r.worldHeight,
		spawn: r.spawn,
		portal: r.portal,
		abilities: r.abilities,
		theme: r.theme,
		platforms: r.platforms,
		switches: r.switches,
		hazards: r.hazards,
		enemies: r.enemies,
		collectibles: r.collectibles,
		powerUps: r.powerUps,
		jumpCrystals: r.jumpCrystals,
		checkpoints: r.checkpoints,
		npcs: r.npcs,
		loreBeacons: [...r.introLore ? [{
			id: `lore_a6_${e}`,
			x: r.spawn.x + 24,
			y: r.spawn.y + 40,
			text: r.introLore
		}] : [], ...r.loreBeacons],
		gravityPrisms: r.gravityPrisms,
		inkStreams: r.inkStreams,
		whiteoutChase: r.whiteoutChase,
		bossEncounter: r.bossEncounter,
		portalLockedBySeals: r.portalLockedBySeals
	};
}
// src/game/levelBuilders.ts
function se(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function A(e, t, n) {
	return e + (t - e) * se(n, 0, 1);
}
function j(e, t) {
	let n = Math.sin(e * 12.9898 + t * 78.233) * 43758.5453;
	return n - Math.floor(n);
}
function ce(e) {
	let t = se(e.difficulty, 0, 1), n = `${e.act === 1 ? "a1" : e.act === 2 ? "a2" : e.act === 3 ? "a3" : "a4"}_${e.stageKind === "level" ? "l" : e.stageKind === "trial" ? "t" : "d"}${e.stageNumber}`, r = [], i = [], a = [], o = [], s = [], c = [], l = [], u = [], d = [], f = [], p = 0, m = (e) => `${n}_${e}_${++p}`, h = Math.round(A(88, e.abilities.doubleJump ? 156 : 138, t)), g = Math.round(A(185, 108, t)), _ = Number(A(1.28, 2.82, t).toFixed(2)), v = Number(A(1.24, .54, t).toFixed(2)), y = Math.round(A(42, 68, t)), b = Math.round(A(66, 162, t)), x = 20, S = e.startY ?? Math.round(A(560, 650, t)), C = S - 120, w = S + 120, T = (e) => {
		e - 160 < C && (C = e - 160), e + 210 > w && (w = e + 210);
	}, E = Math.round(A(340, 290, t));
	r.push({
		id: m("start"),
		x,
		y: S,
		w: E,
		h: 42,
		kind: "solid"
	}), e.stageNumber % 2 == 1 ? r.push({
		id: m("ink_start"),
		x: x + E - 108,
		y: S - 10,
		w: 88,
		h: 10,
		kind: "ink_pool"
	}) : r.push({
		id: m("water_start"),
		x: x + E - 108,
		y: S - 10,
		w: 88,
		h: 10,
		kind: "water_pool"
	});
	let D = {
		x: x + 80,
		y: S - 40
	};
	s.push({
		id: m("coin"),
		x: x + E - 95,
		y: S - 30,
		kind: "coin",
		points: 10
	}, {
		id: m("coin"),
		x: x + E - 55,
		y: S - 30,
		kind: "coin",
		points: 10
	}), e.npc && d.push({
		...e.npc,
		x: x + 165,
		y: S
	}), e.introLore && f.push({
		id: m("lore_intro"),
		x: x + 115,
		y: S,
		text: e.introLore
	}), T(S), x += E;
	let ee = 0, te = 0, O = (e, t, r = !1) => {
		te < 4 && (r || te < 3) ? (te += 1, s.push({
			id: `lumen_${n}_${te}`,
			x: e,
			y: t,
			kind: "lumen",
			points: 100
		})) : s.push({
			id: m("prism"),
			x: e,
			y: t,
			kind: "prism",
			points: 25
		});
	}, ne = !(e.act === 1 && e.stageNumber <= 5);
	e.motifPattern.forEach((n, d) => {
		let p = j(e.index + 1, d + 1), C = d === Math.floor(e.motifPattern.length / 2) - 1 || d === e.motifPattern.length - 2;
		switch (n) {
			case "steps": {
				let n = 2 + +(t > .45);
				for (let i = 0; i < n; i++) {
					let a = Math.round(h * (.82 + .22 * j(e.index + 3, i))), c = i % 2 == 0 ? -Math.round(A(28, 62, p)) : Math.round(A(18, 45, p)) * (S > 360 ? -1 : 1);
					x += a, S = se(S + c, 210, 670), T(S);
					let l = Math.round(g * (.95 - i * .06)), u = t > .22 && i === n - 1, f = ne && e.index >= 1 && !u && i === 0 && (d === 0 || t > .4 && d >= 2), _ = f ? Math.max(l, 206) : l;
					if (r.push({
						id: m("step"),
						x,
						y: S,
						w: _,
						h: u ? 22 : 26,
						kind: u ? "unstable_ink" : "solid",
						...u ? { dissolveDuration: v } : {},
						...!u && i === 0 && !f ? { surface: e.index % 2 == 0 ? "ink" : "water" } : {}
					}), f) {
						let e = x + 26, t = x + _ - 26;
						o.push({
							id: m("ink_blob"),
							kind: "ink_blob",
							x: Math.round(x + _ * .5),
							y: S,
							minX: e,
							maxX: t,
							speed: b,
							radius: 13,
							path: [{
								x: e,
								y: S
							}, {
								x: t,
								y: S
							}]
						}), s.push({
							id: m("coin"),
							x: x + _ * .5,
							y: S - 56,
							kind: "coin",
							points: 10
						});
					} else i === 0 ? s.push({
						id: m("coin"),
						x: x + _ * .5,
						y: S - 32,
						kind: "coin",
						points: 10
					}) : i === n - 1 && O(x + _ * .5, S - 52);
					x += _;
				}
				break;
			}
			case "bridge": {
				x += Math.round(h * .85), S = se(S - Math.round(A(10, 42, p)), 230, 670), T(S);
				let e = Math.round(A(125, 145, t)), n = m("bridge");
				if (r.push({
					id: m("br_anchor"),
					x,
					y: S,
					w: 200,
					h: 28,
					kind: "solid"
				}), r.push({
					id: n,
					x: x + 200 - 85,
					y: S + 4,
					w: 135,
					h: 20,
					kind: "bridge",
					activeOffsetX: e,
					activeOffsetY: -12
				}), i.push({
					id: m("plate"),
					x: x + 200 - 42,
					y: S,
					targetPlatformId: n,
					kind: "trigger_plate",
					label: "Span Plate"
				}), ne && t > .28 && d % 2 == 1) {
					let e = x + 24, t = x + 116;
					o.push({
						id: m("ink_blob"),
						kind: "ink_blob",
						x: x + 74,
						y: S,
						minX: e,
						maxX: t,
						speed: Math.round(b * .92),
						radius: 13,
						path: [{
							x: e,
							y: S
						}, {
							x: t,
							y: S
						}]
					});
				}
				s.push({
					id: m("coin"),
					x: x + 200 + e * .45,
					y: S - 36,
					kind: "coin",
					points: 10
				}, {
					id: m("coin"),
					x: x + 200 + e * .8,
					y: S - 36,
					kind: "coin",
					points: 10
				}), x += 200 + e + 55, S = se(S - 12, 220, 670);
				break;
			}
			case "spring_tower": {
				x += Math.round(h * .85), T(S);
				let n = ne && e.index >= 1 && (d % 2 == 0 || o.length === 0), i = n ? 228 : 175;
				if (r.push({
					id: m("sp_base"),
					x,
					y: S,
					w: i,
					h: 28,
					kind: "solid"
				}), n) {
					let e = x + 24, t = x + i - 88;
					o.push({
						id: m("ink_blob"),
						kind: "ink_blob",
						x: x + 78,
						y: S,
						minX: e,
						maxX: t,
						speed: Math.round(b * .95),
						radius: 13,
						path: [
							{
								x: e,
								y: S
							},
							{
								x: Math.round((e + t) * .5),
								y: S
							},
							{
								x: t,
								y: S
							}
						]
					});
				}
				r.push({
					id: m("spring"),
					x: x + i - 68,
					y: S - 14,
					w: 50,
					h: 14,
					kind: "spring"
				});
				let a = Math.round(A(128, 162, t)), s = Math.round(A(75, 130, t)), c = se(S - a, 195, 620);
				T(c), O(x + i + s * .45, c - 46), e.abilities.doubleJump && t > .4 && l.push({
					id: m("jc_sp"),
					x: x + i + s * .5,
					y: c + 24
				}), x += i + s, S = c;
				let u = Math.round(g * 1.1), f = e.abilities.phaseShift && t > .32 ? d % 2 == 0 ? "phase_a" : "phase_b" : "solid";
				r.push({
					id: m("sp_top"),
					x,
					y: S,
					w: u,
					h: 26,
					kind: f
				}), x += u;
				break;
			}
			case "phase_stair": {
				let n = e.abilities.phaseShift ? 3 + +(t > .6) : 3;
				for (let i = 0; i < n; i++) {
					let n = Math.round(h * (.9 + .14 * p)), a = i % 2 == 0 ? -Math.round(A(34, 58, p)) : -Math.round(A(18, 44, p));
					x += n, S = se(S + a, 200, 670), T(S);
					let o = Math.round(A(150, 114, t)), l = e.abilities.phaseShift ? i % 2 == 0 ? "phase_a" : "phase_b" : i === 1 ? "crumble" : "solid";
					r.push({
						id: m("ph"),
						x,
						y: S,
						w: o,
						h: 24,
						kind: l
					}), i === 1 ? O(x + o * .5, S - 54) : s.push({
						id: m("prism"),
						x: x + o * .5,
						y: S - 34,
						kind: "prism",
						points: 25
					}), i === 0 && d % 2 == 1 && c.push({
						id: m("pu"),
						x: x + o * .5,
						y: S - 38,
						kind: e.index % 2 == 0 ? "beacon" : "feather",
						duration: e.index % 2 == 0 ? 12 : 10
					}), x += o;
				}
				break;
			}
			case "sky_chasm": {
				if (!e.abilities.doubleJump) {
					x += Math.round(h * .9);
					let e = Math.round(g);
					r.push({
						id: m("nochasm"),
						x,
						y: S - 24,
						w: e,
						h: 26,
						kind: "solid"
					}), S -= 24, x += e;
					break;
				}
				let n = t > .7 ? 3 : t > .35 ? 2 : 1, i = Math.round(A(135, 162, t)), a = Math.round(A(115, 145, t));
				x += a;
				for (let e = 0; e < n; e++) {
					let t = se(S - 42 - e * 18, 210, 620);
					l.push({
						id: m("jc"),
						x,
						y: t
					}), e === Math.floor(n / 2) && O(x, t - 58), x += i, S = se(t + 30, 210, 660);
				}
				T(S);
				let o = Math.round(A(165, 118, t)), s = e.abilities.phaseShift && t > .45 ? d % 2 == 0 ? "phase_b" : "phase_a" : t > .55 ? "unstable_ink" : "solid";
				r.push({
					id: m("dc_land"),
					x,
					y: S,
					w: o,
					h: s === "unstable_ink" ? 22 : 26,
					kind: s,
					...s === "unstable_ink" ? { dissolveDuration: v } : {}
				}), x += o;
				break;
			}
			case "moving_x": {
				let e = Math.round(A(56, 86, t)), n = Math.round(A(95, 130, t));
				x += n + Math.round(e * .5), S = se(S - Math.round(A(10, 35, p)), 215, 665), T(S);
				let i = Math.round(A(130, 104, t));
				r.push({
					id: m("mvx"),
					x,
					y: S,
					w: i,
					h: 22,
					kind: "moving",
					moveX: e,
					speed: _
				}), s.push({
					id: m("prism"),
					x: x + i * .5,
					y: S - 44,
					kind: "prism",
					points: 25
				}), d % 2 == 0 && c.push({
					id: m("pu"),
					x: x + i * .5,
					y: S - 82,
					kind: "magnet",
					duration: 10
				}), x += i + Math.round(e * .5) + Math.round(A(18, 42, t));
				break;
			}
			case "moving_y": {
				let e = -Math.round(A(58, 92, t));
				x += Math.round(h * .9), T(S + e);
				let n = Math.round(A(132, 108, t));
				r.push({
					id: m("mvy"),
					x,
					y: S,
					w: n,
					h: 22,
					kind: "moving",
					moveY: e,
					speed: _
				}), O(x + n * .5, S + e - 48), x += n, S = se(S + Math.round(e * .72), 200, 650);
				break;
			}
			case "relay": {
				let e = 2 + +(t > .5);
				for (let n = 0; n < e; n++) {
					let e = Math.round(h * (.86 + .12 * n));
					x += e, S = se(S + (n % 2 == 0 ? -26 : 18), 210, 665), T(S);
					let i = Math.round(A(136, 98, t)), a = n % 2 == 0;
					r.push({
						id: m("rel"),
						x,
						y: S,
						w: i,
						h: 22,
						kind: a ? "unstable_ink" : "crumble",
						...a ? { dissolveDuration: v } : {}
					}), n === 0 && d % 2 == 1 && t > .32 ? c.push({
						id: m("pu"),
						x: x + i * .5,
						y: S - 40,
						kind: "time_dilation",
						duration: 5
					}) : n === 1 && s.push({
						id: m("coin"),
						x: x + i * .5,
						y: S - 34,
						kind: "coin",
						points: 10
					}), x += i;
				}
				break;
			}
			case "hazard_deck":
			case "switch_vault": {
				x += Math.round(h * .88), S = se(S + Math.round(A(-18, 28, p)), 240, 670), T(S);
				let l = ne && e.index >= 1 && (n === "hazard_deck" || o.length === 0 || t > .45), g = n === "switch_vault" ? l ? 392 : 300 : l ? 348 : 270, _ = x;
				r.push({
					id: m("deck"),
					x: _,
					y: S,
					w: g,
					h: 30,
					kind: "solid"
				}), d % 2 == 0 && r.push({
					id: m("pool"),
					x: _ + 24,
					y: S - 10,
					w: 96,
					h: 10,
					kind: e.index % 2 == 0 ? "ink_pool" : "water_pool"
				}), (C || ee === 0) && (ee += 1, u.push({
					id: m("cp"),
					x: _ + 46,
					y: S
				}));
				let v = [
					"invincible",
					"speed",
					"shield",
					"time_dilation",
					"void_blink",
					"feather",
					"magnet",
					"beacon"
				], w = v[(d + e.index) % v.length];
				if (c.push({
					id: m("pu"),
					x: _ + 86,
					y: S - 38,
					kind: w,
					duration: w === "beacon" ? 12 : w === "magnet" || w === "feather" || w === "shield" ? 10 : w === "time_dilation" ? 5 : w === "void_blink" ? 0 : 8
				}), a.push({
					id: m("hz"),
					x: _ + 122,
					y: S - 18,
					w: y,
					h: 18,
					direction: "up"
				}), n === "switch_vault") {
					let n = m("gate"), a = _ + 234;
					if (r.push({
						id: n,
						x: a,
						y: S - 124,
						w: 22,
						h: 124,
						kind: "gate",
						activeOffsetX: 0,
						activeOffsetY: -120
					}), l) {
						let t = a + 46, n = _ + g - 22, r = e.act === 4 && d % 2 == 0;
						o.push({
							id: m(r ? "rift_stalker" : "ink_blob"),
							kind: r ? "rift_stalker" : "ink_blob",
							x: Math.round((t + n) * .5),
							y: S,
							minX: t,
							maxX: n,
							speed: b,
							...r ? { dashSpeed: Math.round(b * 1.85) } : {},
							radius: r ? 14 : 13,
							path: [
								{
									x: t,
									y: S
								},
								{
									x: Math.round((t + n) * .5),
									y: S
								},
								{
									x: n,
									y: S
								}
							]
						});
					}
					let s = _ + 40, c = S - 82;
					r.push({
						id: m("perch"),
						x: s,
						y: c,
						w: 112,
						h: 20,
						kind: e.abilities.phaseShift && t > .35 ? "phase_a" : "solid"
					}), i.push({
						id: m("sw"),
						x: s + 56,
						y: c,
						targetPlatformId: n,
						kind: "switch",
						label: e.act === 4 ? "Continuum Seal" : e.act === 3 ? "Tesseract Lock" : "Vault Seal"
					}), O(s + 26, c - 46);
				} else {
					if (l) {
						let t = _ + 122 + y + 26, n = _ + g - 22, r = e.act === 4 && d % 2 == 0;
						o.push({
							id: m(r ? "rift_stalker" : "ink_blob"),
							kind: r ? "rift_stalker" : "ink_blob",
							x: Math.round((t + n) * .5),
							y: S,
							minX: t,
							maxX: n,
							speed: b,
							...r ? { dashSpeed: Math.round(b * 1.85) } : {},
							radius: r ? 14 : 13,
							path: [
								{
									x: t,
									y: S
								},
								{
									x: Math.round((t + n) * .5),
									y: S
								},
								{
									x: n,
									y: S
								}
							]
						});
					}
					s.push({
						id: m("prism"),
						x: _ + 122 + y * .5,
						y: S - 62,
						kind: "prism",
						points: 25
					});
				}
				e.midLore && d === 2 && f.push({
					id: m("lore_mid"),
					x: _ + 64,
					y: S,
					text: e.midLore
				}), x += g;
				break;
			}
			case "vector_rail": {
				x += Math.round(h * .86), S = se(S - Math.round(A(12, 36, p)), 230, 660), T(S);
				let n = Math.round(A(174, 146, t)), i = (d % 2 == 0 ? 1 : -1) * Math.round(A(122, 174, t));
				r.push({
					id: m("conv1"),
					x,
					y: S,
					w: n,
					h: 24,
					kind: "conveyor",
					conveyorSpeed: i
				}), s.push({
					id: m("coin"),
					x: x + n * .35,
					y: S - 34,
					kind: "coin",
					points: 10
				}, {
					id: m("coin"),
					x: x + n * .68,
					y: S - 34,
					kind: "coin",
					points: 10
				});
				let o = Math.round(h * .86);
				e.act === 4 && (d % 2 == 0 || e.stageNumber % 2 == 1) && a.push({
					id: m("ink_warp"),
					kind: "ink_warp",
					x: x + n + Math.round(o * .5) - 16,
					y: S - 46,
					w: 32,
					h: 32,
					direction: "up",
					radius: 16,
					cooldown: 2.4,
					warpRadius: 460,
					phaseOffset: Number((p * 3.1).toFixed(2))
				}), x += n + o, S = se(S - Math.round(A(8, 28, p)), 220, 650), T(S);
				let c = Math.round(A(215, 188, t)), l = -i;
				r.push({
					id: m("conv2"),
					x,
					y: S,
					w: c,
					h: 24,
					kind: "conveyor",
					conveyorSpeed: l
				});
				let u = Math.max(66, c - 76), g = x + 36;
				a.push({
					id: m("saw"),
					x: g,
					y: S - 32,
					w: 26,
					h: 26,
					direction: "up",
					kind: "saw_orb",
					moveX: u,
					moveY: 0,
					speed: Number(A(1.55, 2.2, t).toFixed(2)),
					radius: 13,
					phaseOffset: Number((p * 2.1).toFixed(2))
				}), O(x + c * .5, S - 82), e.midLore && d === 2 && f.push({
					id: m("lore_mid"),
					x: x + 26,
					y: S,
					text: e.midLore
				}), x += c;
				break;
			}
			case "pulse_corridor": {
				x += Math.round(h * .86), S = se(S + Math.round(A(-18, 22, p)), 240, 665), T(S);
				let n = Math.round(A(368, 336, t)), i = x;
				r.push({
					id: m("pcorr"),
					x: i,
					y: S,
					w: n,
					h: 28,
					kind: "solid"
				}), (C || ee === 0) && (ee += 1, u.push({
					id: m("cp"),
					x: i + 40,
					y: S
				}));
				let l = [
					"time_dilation",
					"void_blink",
					"shield",
					"invincible"
				], g = l[(d + e.index) % l.length];
				c.push({
					id: m("pu"),
					x: i + 92,
					y: S - 38,
					kind: g,
					duration: g === "void_blink" ? 0 : g === "time_dilation" ? 5 : g === "shield" ? 10 : 8
				});
				let _ = i + Math.round(n * .44);
				a.push({
					id: m("pulse"),
					x: _,
					y: S - 108,
					w: 16,
					h: 108,
					direction: "up",
					kind: "pulse_barrier",
					cycleDuration: Number(A(2.7, 2.1, t).toFixed(2)),
					activeDuration: Number(A(.95, 1.15, t).toFixed(2)),
					phaseOffset: Number((p * 1.4).toFixed(2))
				}), e.act === 4 && d >= 1 && a.push({
					id: m("ink_warp"),
					kind: "ink_warp",
					x: _ + 58,
					y: S - 52,
					w: 32,
					h: 32,
					direction: "up",
					radius: 16,
					cooldown: 2.4,
					warpRadius: 460,
					phaseOffset: Number((p * 4.2).toFixed(2))
				});
				let v = _ + 42, y = i + n - 22;
				o.push({
					id: m("rift_stalker"),
					kind: "rift_stalker",
					x: Math.round((v + y) * .5),
					y: S,
					minX: v,
					maxX: y,
					speed: b,
					dashSpeed: Math.round(b * 1.85),
					radius: 14,
					path: [{
						x: v,
						y: S
					}, {
						x: y,
						y: S
					}]
				}), s.push({
					id: m("prism"),
					x: _ + 8,
					y: S - 126,
					kind: "prism",
					points: 25
				}), e.midLore && d === 2 && f.push({
					id: m("lore_mid"),
					x: i + 64,
					y: S,
					text: e.midLore
				}), x += n;
				break;
			}
			case "sentinel_spire": {
				x += Math.round(h * .86), S = se(S - 18, 250, 665), T(S), r.push({
					id: m("sp_entry"),
					x,
					y: S,
					w: 148,
					h: 24,
					kind: e.abilities.phaseShift && d % 2 == 1 ? "phase_a" : "solid"
				});
				let n = se(S - Math.round(A(64, 88, t)), 210, 600), i = x + 148 + Math.round(A(72, 102, t));
				T(n), e.abilities.doubleJump && l.push({
					id: m("jc_sent"),
					x: x + 148 + Math.round(A(36, 50, t)),
					y: S - 38
				});
				let s = x + 148 - 10, c = i + 128, u = n - 76, f = n - 102;
				o.push({
					id: m("void_sentinel"),
					kind: "void_sentinel",
					x: Math.round((s + c) * .5),
					y: u,
					minX: s,
					maxX: c,
					speed: Math.round(b * .88),
					radius: 15,
					loop: !0,
					path: [{
						x: s,
						y: u
					}, {
						x: c,
						y: f
					}]
				});
				let g = Math.round(A(178, 146, t));
				r.push({
					id: m("sp_crest"),
					x: i,
					y: n,
					w: g,
					h: 24,
					kind: e.abilities.phaseShift && d % 2 == 1 ? "phase_b" : "solid"
				}), a.push({
					id: m("saw_v"),
					x: i + g - 42,
					y: n - 82,
					w: 24,
					h: 24,
					direction: "up",
					kind: "saw_orb",
					moveX: 0,
					moveY: 56,
					speed: Number(A(1.65, 2.25, t).toFixed(2)),
					radius: 12,
					phaseOffset: Number((p * 2.7).toFixed(2))
				}), O(i + g * .42, n - 56), x = i + g, S = n;
				break;
			}
		}
	}), x += Math.round(h * .88), S = se(S - 18, 220, 640), T(S);
	let re = e.endNpc ? 390 : 270;
	r.push({
		id: m("end"),
		x,
		y: S,
		w: re,
		h: 42,
		kind: "solid"
	}), ee < 2 && u.push({
		id: m("cp_end"),
		x: x + 45,
		y: S
	}), te < 4 && O(x + 95, S - 58, !0), e.endNpc && d.push({
		...e.endNpc,
		x: x + 215,
		y: S
	});
	let ie = {
		x: x + re - 72,
		y: S - 74,
		...e.isGreatAperture ? { isGreatAperture: !0 } : {}
	}, k = x + re + 110, ae = Math.max(760, w + 80);
	return {
		index: e.index,
		act: e.act,
		stageKind: e.stageKind,
		stageNumber: e.stageNumber,
		stageTotal: e.stageTotal,
		difficultyTier: e.difficultyTier,
		visualArchetype: e.visualArchetype,
		roman: e.roman,
		title: e.title,
		subtitle: e.subtitle,
		atmosphere: e.atmosphere || "Step across suspended geometry as shifting ink and light guide the way.",
		actLabel: e.actLabel,
		trialRange: e.trialRange,
		worldWidth: k,
		worldHeight: ae,
		spawn: D,
		portal: ie,
		abilities: e.abilities,
		theme: e.theme,
		platforms: r,
		switches: i,
		hazards: a,
		enemies: o,
		collectibles: s,
		powerUps: c,
		jumpCrystals: l,
		checkpoints: u,
		npcs: d,
		loreBeacons: f
	};
}
// src/game/levels.ts
var le = {
	bgTop: "#F6F2E9",
	bgBottom: "#EAE2D2",
	gridColor: "rgba(30, 41, 59, 0.07)",
	inkPrimary: "#1E293B",
	inkSecondary: "#64748B",
	platformFill: "#1E293B",
	platformStroke: "#0F172A",
	accent: "#D97706",
	dotColor: "#0F172A",
	dotEyeColor: "#F8FAFC",
	dotGlow: "rgba(217, 119, 6, 0.25)",
	hazardColor: "#DC2626",
	depthHint: 0,
	isLightBg: !0
}, M = {
	bgTop: "#0C1A2B",
	bgBottom: "#152A44",
	gridColor: "rgba(148, 163, 184, 0.10)",
	inkPrimary: "#F1F5F9",
	inkSecondary: "#94A3B8",
	platformFill: "#1E3A5F",
	platformStroke: "#60A5FA",
	accent: "#F59E0B",
	dotColor: "#F8FAFC",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(245, 158, 11, 0.35)",
	hazardColor: "#F43F5E",
	depthHint: .22,
	isLightBg: !1
}, ue = {
	bgTop: "#12151F",
	bgBottom: "#1C2232",
	gridColor: "rgba(148, 163, 184, 0.09)",
	inkPrimary: "#F8FAFC",
	inkSecondary: "#94A3B8",
	platformFill: "#293245",
	platformStroke: "#64748B",
	accent: "#F59E0B",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(56, 189, 248, 0.35)",
	hazardColor: "#EF4444",
	depthHint: .48,
	isLightBg: !1
}, N = {
	bgTop: "#070A12",
	bgBottom: "#111829",
	gridColor: "rgba(251, 191, 36, 0.08)",
	inkPrimary: "#F8FAFC",
	inkSecondary: "#CBD5E1",
	platformFill: "#1B2436",
	platformStroke: "#FBBF24",
	accent: "#FBBF24",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 191, 36, 0.45)",
	hazardColor: "#FB7185",
	depthHint: .95,
	isLightBg: !1
}, de = {
	bgTop: "#0A0618",
	bgBottom: "#1B1136",
	gridColor: "rgba(192, 132, 252, 0.11)",
	inkPrimary: "#FAF5FF",
	inkSecondary: "#C4B5FD",
	platformFill: "#241645",
	platformStroke: "#C084FC",
	accent: "#E879F9",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(232, 121, 249, 0.45)",
	hazardColor: "#FB7185",
	depthHint: 1.25,
	isLightBg: !1
}, fe = {
	bgTop: "#09071C",
	bgBottom: "#1E1442",
	gridColor: "rgba(167, 139, 250, 0.12)",
	inkPrimary: "#F5F3FF",
	inkSecondary: "#DDD6FE",
	platformFill: "#2A1952",
	platformStroke: "#A78BFA",
	accent: "#F472B6",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(244, 114, 182, 0.48)",
	hazardColor: "#FB7185",
	depthHint: 1.4,
	isLightBg: !1
}, pe = {
	bgTop: "#0D0519",
	bgBottom: "#26103B",
	gridColor: "rgba(232, 121, 249, 0.13)",
	inkPrimary: "#FDF4FF",
	inkSecondary: "#F0ABFC",
	platformFill: "#32144C",
	platformStroke: "#E879F9",
	accent: "#FBBF24",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(232, 121, 249, 0.52)",
	hazardColor: "#F43F5E",
	depthHint: 1.55,
	isLightBg: !1
}, P = {
	bgTop: "#050B14",
	bgBottom: "#0E1F33",
	gridColor: "rgba(34, 211, 238, 0.10)",
	inkPrimary: "#ECFEFF",
	inkSecondary: "#A5F3FC",
	platformFill: "#12293F",
	platformStroke: "#22D3EE",
	accent: "#FBBF24",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(34, 211, 238, 0.48)",
	hazardColor: "#FB7185",
	depthHint: 1.65,
	isLightBg: !1
}, me = {
	bgTop: "#041010",
	bgBottom: "#0D2624",
	gridColor: "rgba(52, 211, 153, 0.10)",
	inkPrimary: "#ECFDF5",
	inkSecondary: "#A7F3D0",
	platformFill: "#11302B",
	platformStroke: "#34D399",
	accent: "#FBBF24",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(52, 211, 153, 0.48)",
	hazardColor: "#FB7185",
	depthHint: 1.75,
	isLightBg: !1
}, F = {
	bgTop: "#14050C",
	bgBottom: "#2B0B1B",
	gridColor: "rgba(251, 113, 133, 0.11)",
	inkPrimary: "#FFF1F2",
	inkSecondary: "#FECDD3",
	platformFill: "#3B1123",
	platformStroke: "#FB7185",
	accent: "#FBBF24",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 113, 133, 0.50)",
	hazardColor: "#F43F5E",
	depthHint: 1.88,
	isLightBg: !1
}, he = {
	bgTop: "#080710",
	bgBottom: "#1C152B",
	gridColor: "rgba(251, 191, 36, 0.13)",
	inkPrimary: "#FFFBEB",
	inkSecondary: "#FDE68A",
	platformFill: "#29203A",
	platformStroke: "#FBBF24",
	accent: "#FDE047",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(253, 224, 71, 0.56)",
	hazardColor: "#FB7185",
	depthHint: 2,
	isLightBg: !1
}, ge = {
	bgTop: "#050B1C",
	bgBottom: "#102447",
	gridColor: "rgba(103, 232, 249, 0.12)",
	inkPrimary: "#F0F9FF",
	inkSecondary: "#BAE6FD",
	platformFill: "#12294D",
	platformStroke: "#67E8F9",
	accent: "#FDE047",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(103, 232, 249, 0.58)",
	hazardColor: "#FB7185",
	depthHint: 2.15,
	isLightBg: !1
}, _e = {
	bgTop: "#160B06",
	bgBottom: "#331A0B",
	gridColor: "rgba(251, 191, 36, 0.13)",
	inkPrimary: "#FFFBEB",
	inkSecondary: "#FDE68A",
	platformFill: "#3F200E",
	platformStroke: "#FBBF24",
	accent: "#38BDF8",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 191, 36, 0.62)",
	hazardColor: "#F43F5E",
	depthHint: 2.25,
	isLightBg: !1
}, I = {
	bgTop: "#041412",
	bgBottom: "#0B2F2B",
	gridColor: "rgba(94, 234, 212, 0.12)",
	inkPrimary: "#F0FDFA",
	inkSecondary: "#99F6E4",
	platformFill: "#0F3B36",
	platformStroke: "#5EEAD4",
	accent: "#FDE047",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(94, 234, 212, 0.58)",
	hazardColor: "#FB7185",
	depthHint: 2.35,
	isLightBg: !1
}, ve = {
	bgTop: "#080514",
	bgBottom: "#1D123B",
	gridColor: "rgba(253, 224, 71, 0.14)",
	inkPrimary: "#FAF5FF",
	inkSecondary: "#E9D5FF",
	platformFill: "#241748",
	platformStroke: "#FDE047",
	accent: "#67E8F9",
	dotColor: "#FFFFFF",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(253, 224, 71, 0.68)",
	hazardColor: "#F43F5E",
	depthHint: 2.5,
	isLightBg: !1
}, L = {
	id: "npc_line",
	name: "Line",
	role: "Flat Town Cartographer",
	shape: "line",
	color: "#0284C7",
	lines: [
		{
			speaker: "Line",
			text: "You really leaped out of your square into the Pulsing Circle! Nobody in Flat Town has ever left the inked sheet."
		},
		{
			speaker: "Line",
			text: "Gather Enlightenment Tokens—every yellow mark, Prism, and Lumen brings you closer to understanding The Creator."
		},
		{
			speaker: "Line",
			text: "Twelve ascending levels stretch between here and the 3rd Dimension: pressure plates extend bridges, springs grant high leaps, and switches unseal gates."
		}
	]
}, ye = {
	id: "npc_vex",
	name: "Vex",
	role: "Prism Weaver",
	shape: "triangle",
	color: "#38BDF8",
	lines: [
		{
			speaker: "Vex",
			text: "Dot! You crossed Flat Town’s border. Here in the Vector Gorge, the air itself remembers momentum."
		},
		{
			speaker: "Vex",
			text: "Press Space or ↑ again in mid-air to Double Jump across wide spacey chasms. Blue Prism Crystals refresh your air jump while still aloft."
		},
		{
			speaker: "Vex",
			text: "Watch for Velocity Surge and Aegis Ward orbs too—one accelerates your stride, the other shields against crimson thorns."
		}
	]
}, R = {
	id: "npc_arc",
	name: "Arc",
	role: "Folded Architect",
	shape: "arc",
	color: "#FB923C",
	lines: [
		{
			speaker: "Arc",
			text: "Look closely, Dot. What seemed like one flat world is actually two stacked planes—Cobalt and Copper."
		},
		{
			speaker: "Arc",
			text: "Press Ctrl, E, or Z to Phase-Shift between Cobalt and Copper planes. When one turns solid, the other slips out of reach."
		},
		{
			speaker: "Arc",
			text: "Master the final levels ahead and step through the Tear to meet The Creator in the 3rd Dimension."
		}
	]
}, be = {
	id: "npc_monarch",
	name: "The 4D Monarch",
	role: "Sovereign Beyond 3D",
	shape: "triangle",
	color: "#E879F9",
	lines: [
		{
			speaker: "The 4D Monarch",
			text: "Impossible—a single Dot from Flat Town, wearing the memory of the 3rd Dimension, standing at the threshold of the Fourth."
		},
		{
			speaker: "Dot",
			text: "Even The Creator did not know what cast these hyper-shadows. I crossed fifteen levels to learn what lies beyond 3D."
		},
		{
			speaker: "The 4D Monarch",
			text: "Then step through the Hyper-Aperture, little point. Beyond this gate wait twenty sovereign Trials of the Fourth Axis."
		}
	]
}, xe = {
	id: "npc_monarch_finale",
	name: "The 4D Monarch",
	role: "Crowned Sovereign of 4D",
	shape: "triangle",
	color: "#F0ABFC",
	lines: [
		{
			speaker: "The 4D Monarch",
			text: "You endured nineteen fractured trials and reached the twentieth Great Aperture—even the tesseract lattice hums in answer to your stride."
		},
		{
			speaker: "Dot",
			text: "I came all the way from an inked square in Flat Town. Show me what awaits on the far side of the Fourth Axis."
		},
		{
			speaker: "The 4D Monarch",
			text: "Step through this final Great Aperture, Dot. In the Sovereign Hyperplane beyond, the Fourth Dimension itself will unfold before you."
		}
	]
}, Se = {
	id: "npc_aurelia",
	name: "Aurelia",
	role: "Archivist of the Continuum",
	shape: "arc",
	color: "#67E8F9",
	lines: [
		{
			speaker: "Aurelia",
			text: "Look at the twin Hyper-Rings orbiting you, Sovereign Dot! Since the 4D Monarch crowned you, all four axes answer your footsteps."
		},
		{
			speaker: "Aurelia",
			text: "Be warned—beyond the Solar Apex, Void Sentinels drift through upper airspace and Rift Stalkers coil before they lunge across the deck."
		},
		{
			speaker: "Aurelia",
			text: "Vector Rails carry momentum effortlessly across chasms, while Pulse Barriers flash warning sparks just before their beams ignite."
		}
	]
}, Ce = {
	id: "npc_creator_sovereign",
	name: "The Creator",
	role: "Sovereign Echo in 4D",
	shape: "line",
	color: "#FBBF24",
	lines: [
		{
			speaker: "The Creator",
			text: "I drew a single dot in Flat Town hoping you might someday understand depth. Never did I imagine seeing you crowned above the Fourth Axis."
		},
		{
			speaker: "Dot",
			text: "Every line, prism, and shadow you placed became part of how I move. Together we mapped three axes—and now four."
		},
		{
			speaker: "The Creator",
			text: "Only nine Verdant and Omni-Axis Domains remain. Ascend to the Continuum Throne, where the Monarch and I await as equals."
		}
	]
}, we = {
	id: "npc_sovereign_council",
	name: "Sovereign Council",
	role: "The 4D Monarch & The Creator",
	shape: "triangle",
	color: "#E879F9",
	lines: [
		{
			speaker: "The 4D Monarch",
			text: "Twenty-five Sovereign Domains woven into one living Continuum—no Vector Rail, Sentinel, or Rift Stalker could unseat your crown."
		},
		{
			speaker: "The Creator",
			text: "From a quiet square on warm parchment to Weaver of the Continuum: all four dimensions now harmonize around your light."
		},
		{
			speaker: "Dot",
			text: "Every axis belongs together. Let us open the Omni-Axis Aperture and keep flat worlds, depth, and the fourth axis connected forever."
		}
	]
}, Te = [
	"Flat Town: First Margin",
	"Flat Town: Inked Steps",
	"Flat Town: Paper Locks",
	"Vector Gorge: Canyon Wind",
	"Vector Gorge: Prism Leap",
	"Vector Gorge: Velocity Crest",
	"Folded Blueprint: Dual Planes",
	"Folded Blueprint: Copper Lock",
	"Folded Blueprint: Counterpoint",
	"Parallax Tear: Shifting Depth",
	"Parallax Tear: Horizon Ascent",
	"Parallax Tear: The Great Aperture"
], Ee = [
	"Crisp ink lines stretch across warm parchment as Flat Town awakens.",
	"Wet brush strokes climb like terraced steps above the paper horizon.",
	"Brass pressure plates and inked seals guard the outer margin of town.",
	"Cool canyon drafts carry shimmering velocity across deep indigo chasms.",
	"Suspended prism crystals glint in the wind between shattered stone spans.",
	"High canyon thermals lift spring-launched leaps over narrow ink ridges.",
	"Two folded planes hum in parallel—cobalt solidity and copper shadow.",
	"A quiet blueprint vault locks its gears between alternating phase ledges.",
	"Echoing lines cross in counterpoint as cobalt and copper trade places.",
	"Golden parallax seams fracture the sky, hinting at a hidden third axis.",
	"Floating ink shards drift toward an aperture carved into the horizon.",
	"Spinning 3D polyhedra silhouette the Great Aperture at the edge of 2D."
], De = [
	[
		"steps",
		"bridge",
		"hazard_deck",
		"moving_x"
	],
	[
		"steps",
		"spring_tower",
		"hazard_deck",
		"relay"
	],
	[
		"bridge",
		"relay",
		"switch_vault",
		"moving_y"
	],
	[
		"steps",
		"sky_chasm",
		"moving_y",
		"hazard_deck"
	],
	[
		"sky_chasm",
		"bridge",
		"relay",
		"hazard_deck"
	],
	[
		"spring_tower",
		"sky_chasm",
		"switch_vault",
		"moving_x"
	],
	[
		"phase_stair",
		"hazard_deck",
		"spring_tower",
		"relay"
	],
	[
		"phase_stair",
		"switch_vault",
		"relay",
		"sky_chasm"
	],
	[
		"sky_chasm",
		"phase_stair",
		"moving_y",
		"switch_vault"
	],
	[
		"moving_y",
		"phase_stair",
		"relay",
		"hazard_deck"
	],
	[
		"spring_tower",
		"sky_chasm",
		"phase_stair",
		"switch_vault"
	],
	[
		"phase_stair",
		"sky_chasm",
		"spring_tower",
		"relay",
		"switch_vault"
	]
], Oe = [
	"Outer Rift: Shadow of Depth",
	"Outer Rift: Purple Tangent",
	"Outer Rift: Unstable Margin",
	"Outer Rift: Cantilever Void",
	"Outer Rift: Prism Cadence",
	"Folded Lattice: Twin Axes",
	"Folded Lattice: Orthogonal Drop",
	"Folded Lattice: Phase Cascade",
	"Folded Lattice: Tesseract Lock",
	"Folded Lattice: Horizon Shear",
	"Monarch’s Threshold: High Vector",
	"Monarch’s Threshold: Broken Ink",
	"Monarch’s Threshold: Violet Spire",
	"Monarch’s Threshold: Dual Singularity",
	"Monarch’s Threshold: Court of the 4D Monarch"
], ke = [
	"Violet hyper-shadows ripple across the rift beyond the 3D Sanctuary.",
	"Amethyst tangents slice through starlight above drifting phase spans.",
	"Dissolving ink ledges tremble beneath every footstep in the outer dark.",
	"Cantilevered beams hang suspended over a deep plum abyss.",
	"Crystalline chimes echo along sweeping double jumps from prism to prism.",
	"Intersecting wireframe grids fold silently at right angles in the sky.",
	"Vertical ascents and sudden drops weave between twin spectral planes.",
	"Alternating cobalt and copper terraces cascade through a violet storm.",
	"Rotating hypercube shadows guard a sealed vault high above the rift.",
	"Tilted horizon lines shear across moving bridges in slow precision.",
	"Rarefied light narrows into crisp momentum paths near the summit.",
	"Fractured strokes of ink dissolve and reform along razor-thin spans.",
	"Twin violet spires frame a breathless climb toward sovereign space.",
	"Orbits of dusk-pink light converge around twin dimensional singularities.",
	"At the crest of the fifteenth level, the 4D Monarch awaits in stillness."
], Ae = [
	[
		"phase_stair",
		"relay",
		"hazard_deck",
		"moving_x"
	],
	[
		"sky_chasm",
		"bridge",
		"phase_stair",
		"hazard_deck"
	],
	[
		"spring_tower",
		"relay",
		"switch_vault",
		"moving_y"
	],
	[
		"phase_stair",
		"sky_chasm",
		"hazard_deck",
		"relay"
	],
	[
		"moving_y",
		"phase_stair",
		"sky_chasm",
		"switch_vault"
	],
	[
		"relay",
		"phase_stair",
		"spring_tower",
		"hazard_deck",
		"moving_x"
	],
	[
		"sky_chasm",
		"moving_y",
		"phase_stair",
		"switch_vault",
		"relay"
	],
	[
		"phase_stair",
		"relay",
		"sky_chasm",
		"spring_tower",
		"hazard_deck"
	],
	[
		"switch_vault",
		"sky_chasm",
		"phase_stair",
		"relay",
		"moving_x"
	],
	[
		"spring_tower",
		"phase_stair",
		"sky_chasm",
		"switch_vault",
		"relay"
	],
	[
		"sky_chasm",
		"relay",
		"phase_stair",
		"moving_y",
		"switch_vault"
	],
	[
		"phase_stair",
		"spring_tower",
		"relay",
		"sky_chasm",
		"hazard_deck"
	],
	[
		"moving_x",
		"sky_chasm",
		"switch_vault",
		"phase_stair",
		"relay"
	],
	[
		"spring_tower",
		"sky_chasm",
		"phase_stair",
		"relay",
		"switch_vault"
	],
	[
		"phase_stair",
		"sky_chasm",
		"spring_tower",
		"relay",
		"switch_vault"
	]
], je = [
	"Tesseract Crucible I",
	"Tesseract Crucible II",
	"Tesseract Crucible III",
	"Tesseract Crucible IV",
	"Tesseract Crucible V",
	"Non-Euclidean Shear I",
	"Non-Euclidean Shear II",
	"Non-Euclidean Shear III",
	"Non-Euclidean Shear IV",
	"Non-Euclidean Shear V",
	"Chromatic Singularity I",
	"Chromatic Singularity II",
	"Chromatic Singularity III",
	"Chromatic Singularity IV",
	"Chromatic Singularity V",
	"Crown of the Fourth Axis I",
	"Crown of the Fourth Axis II",
	"Crown of the Fourth Axis III",
	"Crown of the Fourth Axis IV",
	"Crown of the Fourth Axis V · Zenith"
], Me = [
	"Electric cyan filaments trace the outer frame of the first 4D trial.",
	"Cold sapphire currents quicken every jump between phase-shifted rungs.",
	"Delicate ink threads dissolve into vapor under sustained gravity.",
	"Locked vaults hum with tesseract resonance high above the abyss.",
	"Crisp cyan arcs converge toward the crucible’s fifth threshold.",
	"Emerald light bends along sheared planes where straight lines curve.",
	"Emerald ink ripples across oscillating spans in quiet precision.",
	"High-velocity springs launch upward through emerald geometry.",
	"Phase-locked staircases cross sheared abysses with zero margin for error.",
	"The emerald shear tightens as sentinels patrol narrow, shifting decks.",
	"Crimson-rose mist glows around collapsing platforms in deep singularity space.",
	"Sharp rose prism trails illuminate perilous double jumps over the void.",
	"Unstable scarlet ridges pulse like embers beneath swift footwork.",
	"Crimson locks unseal above relentless moving shafts of light.",
	"The singularity peaks in shimmering rose mist before the final crown.",
	"Gilded fourth-axis halos crown the silent expanse near enlightenment.",
	"Warm sovereign gold illuminates razor-sharp relays and hidden seals.",
	"Floating golden polyhedra turn slowly above the eighteenth ascent.",
	"Every skill from Flat Town onward converges under gilded zenith light.",
	"At the apex of the twentieth trial, the final Great Aperture opens wide."
], Ne = [
	[
		"phase_stair",
		"sky_chasm",
		"relay",
		"hazard_deck",
		"moving_x"
	],
	[
		"sky_chasm",
		"spring_tower",
		"phase_stair",
		"switch_vault",
		"relay"
	],
	[
		"relay",
		"phase_stair",
		"moving_y",
		"sky_chasm",
		"hazard_deck"
	],
	[
		"spring_tower",
		"sky_chasm",
		"switch_vault",
		"phase_stair",
		"relay"
	],
	[
		"phase_stair",
		"relay",
		"sky_chasm",
		"moving_x",
		"switch_vault"
	],
	[
		"sky_chasm",
		"phase_stair",
		"relay",
		"spring_tower",
		"hazard_deck",
		"moving_y"
	],
	[
		"relay",
		"sky_chasm",
		"switch_vault",
		"phase_stair",
		"moving_x",
		"relay"
	],
	[
		"spring_tower",
		"phase_stair",
		"sky_chasm",
		"relay",
		"switch_vault",
		"moving_y"
	],
	[
		"phase_stair",
		"moving_y",
		"sky_chasm",
		"relay",
		"hazard_deck",
		"phase_stair"
	],
	[
		"sky_chasm",
		"relay",
		"spring_tower",
		"phase_stair",
		"switch_vault",
		"sky_chasm"
	],
	[
		"relay",
		"spring_tower",
		"sky_chasm",
		"phase_stair",
		"hazard_deck",
		"relay"
	],
	[
		"phase_stair",
		"sky_chasm",
		"moving_x",
		"relay",
		"switch_vault",
		"spring_tower"
	],
	[
		"sky_chasm",
		"phase_stair",
		"spring_tower",
		"relay",
		"hazard_deck",
		"sky_chasm"
	],
	[
		"switch_vault",
		"sky_chasm",
		"phase_stair",
		"relay",
		"moving_y",
		"relay"
	],
	[
		"spring_tower",
		"relay",
		"sky_chasm",
		"phase_stair",
		"switch_vault",
		"sky_chasm"
	],
	[
		"phase_stair",
		"sky_chasm",
		"relay",
		"spring_tower",
		"switch_vault",
		"relay"
	],
	[
		"sky_chasm",
		"relay",
		"phase_stair",
		"moving_y",
		"hazard_deck",
		"sky_chasm"
	],
	[
		"spring_tower",
		"phase_stair",
		"sky_chasm",
		"relay",
		"switch_vault",
		"moving_x"
	],
	[
		"relay",
		"sky_chasm",
		"spring_tower",
		"phase_stair",
		"hazard_deck",
		"switch_vault"
	],
	[
		"phase_stair",
		"sky_chasm",
		"spring_tower",
		"relay",
		"switch_vault",
		"sky_chasm"
	]
], z = [
	"Prism Aether: Crowned Awakening",
	"Prism Aether: Vector Current",
	"Prism Aether: Sentinel Watch",
	"Prism Aether: Pulse Lattice",
	"Prism Aether: Twin-Axis Span",
	"Prism Aether: Aether Spire",
	"Solar Apex: Gilded Rail",
	"Solar Apex: Archivist’s Bastion",
	"Solar Apex: Rift Ambush",
	"Solar Apex: Sunburst Corridor",
	"Solar Apex: Crowned Pendulum",
	"Solar Apex: Ember Zenith",
	"Verdant Hyperplane: Jade Continuum",
	"Verdant Hyperplane: Sentinel Canopy",
	"Verdant Hyperplane: Sheared Rail",
	"Verdant Hyperplane: Creator’s Echo",
	"Verdant Hyperplane: Stalker’s Gauntlet",
	"Verdant Hyperplane: Teal Singularity",
	"Verdant Hyperplane: Sovereign Stair",
	"Omni-Axis Crown: Harmonic Vault",
	"Omni-Axis Crown: Chronos Crossing",
	"Omni-Axis Crown: Twin Hyper-Ring",
	"Omni-Axis Crown: Aperture Chorus",
	"Omni-Axis Crown: Penultimate Fold",
	"Omni-Axis Crown: Throne of the Continuum"
], Pe = [
	"Twin 4D Hyper-Rings orbit Dot as celestial prism arches wake the first Sovereign Domain.",
	"Gilded vector rails glide beneath crystalline orbits across sapphire aether.",
	"Hovering Void Sentinels trace slow geometric orbits above translucent steps.",
	"Cyclic plasma beams flash amber warnings along narrow sovereign corridors.",
	"Cobalt and copper planes interweave seamlessly under spinning orbital obelisks.",
	"Ascending prism crystals lift Dot past circling sentinels toward the golden zenith.",
	"Warm solar rails accelerate every stride across deep amber chasm spans.",
	"Archivist Aurelia keeps watch where shimmering blueprint vaults meet solar wind.",
	"Coiled Rift Stalkers crouch along gilded decks, telegraphing lightning horizontal lunges.",
	"Alternating pulse barriers and orbital saw-orbs demand calm sovereign timing.",
	"Swinging dimensional saws arc beneath suspended golden arches and double jumps.",
	"Solar embers trail behind twin Hyper-Rings at the edge of the sixth realm.",
	"Deep jade hyperplanes unfold in calm clarity where time and phase align.",
	"Crystalline Void Sentinels drift through emerald canopy mist above vector rails.",
	"Reversed belts test counter-momentum leaps before emerald saw-orb pendulums.",
	"An echo of The Creator shimmers beside an ancient jade sundial of four axes.",
	"Synchronized Rift Stalkers guard sealed Continuum Locks across emerald decks.",
	"Emerald laser gates hum in rhythmic harmony between vanishing ink spans.",
	"Stepped jade spires climb steadily above the silent fourth-axis horizon.",
	"Royal violet and gold lattice rings crown the final six Sovereign Domains.",
	"Fast-cycling pulse corridors weave seamlessly between unstable ink bridges.",
	"Every sentinel, rail, and phase platform turns in unison around the twin crown.",
	"Resonant starlight clears the mist as four dimensional threads braid together.",
	"Precision vector rails, Void Sentinels, and saw-orbs guard the penultimate gate.",
	"At the Omni-Axis Crown, the Sovereign Council awaits beside the Continuum Aperture."
], Fe = [
	[
		"vector_rail",
		"phase_stair",
		"sentinel_spire",
		"moving_x"
	],
	[
		"vector_rail",
		"pulse_corridor",
		"sky_chasm",
		"spring_tower"
	],
	[
		"sentinel_spire",
		"phase_stair",
		"vector_rail",
		"hazard_deck"
	],
	[
		"pulse_corridor",
		"vector_rail",
		"relay",
		"sentinel_spire"
	],
	[
		"phase_stair",
		"vector_rail",
		"switch_vault",
		"sentinel_spire"
	],
	[
		"sentinel_spire",
		"sky_chasm",
		"pulse_corridor",
		"vector_rail",
		"moving_y"
	],
	[
		"vector_rail",
		"spring_tower",
		"pulse_corridor",
		"sentinel_spire"
	],
	[
		"vector_rail",
		"switch_vault",
		"sentinel_spire",
		"pulse_corridor",
		"sky_chasm"
	],
	[
		"pulse_corridor",
		"vector_rail",
		"phase_stair",
		"sentinel_spire",
		"relay"
	],
	[
		"sentinel_spire",
		"pulse_corridor",
		"moving_x",
		"vector_rail",
		"hazard_deck"
	],
	[
		"vector_rail",
		"sky_chasm",
		"sentinel_spire",
		"pulse_corridor",
		"switch_vault"
	],
	[
		"pulse_corridor",
		"sentinel_spire",
		"vector_rail",
		"phase_stair",
		"spring_tower"
	],
	[
		"vector_rail",
		"phase_stair",
		"pulse_corridor",
		"sentinel_spire",
		"moving_y"
	],
	[
		"sentinel_spire",
		"vector_rail",
		"sky_chasm",
		"pulse_corridor",
		"relay"
	],
	[
		"vector_rail",
		"sentinel_spire",
		"switch_vault",
		"pulse_corridor",
		"phase_stair"
	],
	[
		"pulse_corridor",
		"vector_rail",
		"sentinel_spire",
		"spring_tower",
		"sky_chasm"
	],
	[
		"vector_rail",
		"pulse_corridor",
		"sentinel_spire",
		"hazard_deck",
		"switch_vault"
	],
	[
		"sentinel_spire",
		"pulse_corridor",
		"vector_rail",
		"relay",
		"sky_chasm"
	],
	[
		"phase_stair",
		"sentinel_spire",
		"vector_rail",
		"pulse_corridor",
		"switch_vault"
	],
	[
		"vector_rail",
		"pulse_corridor",
		"sentinel_spire",
		"switch_vault",
		"moving_x",
		"relay"
	],
	[
		"pulse_corridor",
		"vector_rail",
		"sky_chasm",
		"sentinel_spire",
		"phase_stair",
		"relay"
	],
	[
		"sentinel_spire",
		"vector_rail",
		"pulse_corridor",
		"spring_tower",
		"switch_vault",
		"sky_chasm"
	],
	[
		"vector_rail",
		"sentinel_spire",
		"pulse_corridor",
		"phase_stair",
		"moving_y",
		"switch_vault"
	],
	[
		"pulse_corridor",
		"sentinel_spire",
		"vector_rail",
		"relay",
		"switch_vault",
		"sky_chasm"
	],
	[
		"vector_rail",
		"pulse_corridor",
		"sentinel_spire",
		"phase_stair",
		"switch_vault",
		"sky_chasm"
	]
], Ie = [
	"I",
	"II",
	"III",
	"IV",
	"V",
	"VI",
	"VII",
	"VIII",
	"IX",
	"X",
	"XI",
	"XII",
	"XIII",
	"XIV",
	"XV",
	"XVI",
	"XVII",
	"XVIII",
	"XIX",
	"XX"
];
function Le(e) {
	return e <= 3 ? "Gentle" : e <= 6 ? "Rising" : e <= 9 ? "Skilled" : "Threshold";
}
function Re(e) {
	return e <= 5 ? "Ascendant" : e <= 10 ? "Hyper-Rift" : "Sovereign";
}
function ze(e) {
	return e <= 5 ? "Apex" : e <= 10 ? "Shear" : e <= 15 ? "Singularity" : "Transcendent";
}
function Be(e) {
	return e <= 6 ? "Aether" : e <= 12 ? "Solar" : e <= 19 ? "Continuum" : "Sovereign";
}
var Ve = Array.from({ length: 12 }, (e, t) => {
	let n = t + 1, r = Math.floor(t / 3), i = r === 0 ? le : r === 1 ? M : r === 2 ? ue : N, a = r;
	return {
		index: t,
		act: 1,
		stageKind: "level",
		stageNumber: n,
		stageTotal: 12,
		difficultyTier: Le(n),
		visualArchetype: a,
		roman: Ie[t],
		title: Te[t],
		subtitle: `Level ${n} of 12 · ${Le(n)}`,
		atmosphere: Ee[t],
		actLabel: "Act I · Out of Flat Town",
		trialRange: `Level ${n} of 12`,
		abilities: {
			doubleJump: !0,
			phaseShift: r >= 2
		},
		theme: i,
		difficulty: Number((.02 + t / 11 * .4).toFixed(3)),
		motifPattern: De[t],
		isGreatAperture: n === 12,
		npc: n === 1 ? L : n === 4 ? ye : n === 7 ? R : void 0,
		introLore: n === 1 ? "The Creator: \"Step forward from Flat Town, Dot. Every level ahead trains your mind for depth.\"" : n === 12 ? "The twelfth level opens onto the Great Aperture—where spinning 3D polyhedra await beyond the paper plane." : void 0,
		midLore: n === 1 ? "Step onto the brass Span Plate to extend The Creator’s bridge across the ink chasm." : n === 12 ? "Unlock the final Aperture Seal ahead and step through to meet The Creator." : void 0
	};
}), He = Array.from({ length: 15 }, (e, t) => {
	let n = t + 1, r = 13 + t, i = n <= 5 ? de : n <= 10 ? fe : pe;
	return {
		index: r,
		act: 2,
		stageKind: "level",
		stageNumber: n,
		stageTotal: 15,
		difficultyTier: Re(n),
		visualArchetype: 5,
		roman: `II-${n}`,
		title: Oe[t],
		subtitle: `Level ${n} of 15 · ${Re(n)}`,
		atmosphere: ke[t],
		actLabel: "Act II · Beyond the 3rd Dimension",
		trialRange: `Level ${n} of 15`,
		abilities: {
			doubleJump: !0,
			phaseShift: !0
		},
		theme: i,
		difficulty: Number((.44 + t / 14 * .28).toFixed(3)),
		motifPattern: Ae[t],
		isGreatAperture: n === 15,
		introLore: n === 1 ? "Mission from The Creator: traverse 15 escalating levels through higher-dimensional shadows toward the 4D Monarch." : n === 15 ? "At the summit of Level 15 waits the 4D Monarch—sovereign of the Fourth Axis." : void 0,
		midLore: n === 8 ? "Above the horizon, a 4D Tesseract folds inward—even a 3D eye sees only its shadow." : void 0,
		endNpc: n === 15 ? be : void 0
	};
}), Ue = Array.from({ length: 20 }, (e, t) => {
	let n = t + 1, r = 28 + t, i = n <= 5 ? P : n <= 10 ? me : n <= 15 ? F : he;
	return {
		index: r,
		act: 3,
		stageKind: "trial",
		stageNumber: n,
		stageTotal: 20,
		difficultyTier: ze(n),
		visualArchetype: 6,
		roman: `III-${n}`,
		title: je[t],
		subtitle: `Trial ${n} of 20 · ${ze(n)}`,
		atmosphere: Me[t],
		actLabel: "Act III · Dominion of the 4D Monarch",
		trialRange: `Trial ${n} of 20`,
		abilities: {
			doubleJump: !0,
			phaseShift: !0
		},
		theme: i,
		difficulty: Number((.73 + t / 19 * .27).toFixed(3)),
		motifPattern: Ne[t],
		isGreatAperture: n === 20,
		introLore: n === 1 ? "The 4D Monarch: \"Twenty trials test mastery of phase, momentum, and fourth-axis geometry. Begin.\"" : n === 20 ? "The twentieth and final trial—beyond this Great Aperture awaits the 4D Monarch’s final reckoning." : void 0,
		endNpc: n === 20 ? xe : void 0
	};
}), We = Array.from({ length: 25 }, (e, t) => {
	let n = t + 1, r = 48 + t, i = n <= 6 ? ge : n <= 12 ? _e : n <= 19 ? I : ve;
	return {
		index: r,
		act: 4,
		stageKind: "domain",
		stageNumber: n,
		stageTotal: 25,
		difficultyTier: Be(n),
		visualArchetype: n <= 12 ? 7 : 8,
		roman: `IV-${n}`,
		title: z[t],
		subtitle: `Domain ${n} of 25 · ${Be(n)}`,
		atmosphere: Pe[t],
		actLabel: "Act IV · Crown of the Four Axes",
		trialRange: `Domain ${n} of 25`,
		abilities: {
			doubleJump: !0,
			phaseShift: !0
		},
		theme: i,
		difficulty: Number((.78 + t / 24 * .22).toFixed(3)),
		motifPattern: Fe[t],
		isGreatAperture: n === 25,
		npc: n === 8 ? Se : n === 16 ? Ce : void 0,
		introLore: n === 1 ? "Bearing the bestowed Hyper-Ring, Dot steps forth as Sovereign of Four Axes—new Vector Rails, Sentinels, and Pulse Barriers lie ahead." : n === 13 ? "Halfway across the Continuum, emerald light calms the storm as the Verdant Hyperplane unfolds." : n === 25 ? "The twenty-fifth and final Sovereign Domain—beyond this portal awaits the Sovereign Council." : void 0,
		midLore: n === 1 ? "Tip: Vector Rails carry momentum, Pulse Barriers flash before firing, and swirling Ink-Warp vortices randomly teleport Dot to a nearby platform." : void 0,
		endNpc: n === 25 ? we : void 0
	};
}), Ge = Array.from({ length: 12 }, (e, t) => ae(t + 1)), Ke = Array.from({ length: 12 }, (e, t) => oe(t + 1)), qe = [
	...Ve.map(ce),
	...He.map(ce),
	...Ue.map(ce),
	...We.map(ce),
	...Ge,
	...Ke
];
qe.filter((e) => e.act === 1), qe.filter((e) => e.act === 2), qe.filter((e) => e.act === 3), qe.filter((e) => e.act === 4), qe.filter((e) => e.act === 5), qe.filter((e) => e.act === 6);
var Je = qe.reduce((e, t) => e + t.collectibles.filter((e) => e.kind === "lumen").length, 0);
function Ye(e) {
	return `${e.act === 1 ? "Act I" : e.act === 2 ? "Act II" : e.act === 3 ? "Act III" : e.act === 4 ? "Act IV" : e.act === 5 ? "Act V" : "Act VI"} · ${e.stageKind === "level" ? "Level" : e.stageKind === "trial" ? "Trial" : e.stageKind === "domain" ? "Domain" : e.stageKind === "anomaly" ? "Anomaly" : "Singularity"} ${e.stageNumber}/${e.stageTotal}`;
}
// src/game/powerUps.ts
var Xe = .3, Ze = {
	speedRemaining: 0,
	invincibleRemaining: 0,
	magnetRemaining: 0,
	beaconRemaining: 0,
	featherRemaining: 0,
	shieldRemaining: 0,
	timeDilationRemaining: 0
}, Qe = [
	{
		id: "speed",
		name: "Velocity Surge",
		shortLabel: "Surge",
		hotkey: "1",
		priceLumens: 600,
		durationSeconds: 8,
		color: "#34D399",
		glowRgba: "rgba(52, 211, 153, 0.34)",
		description: "Boosts horizontal stride by +42% with a vivid emerald ink wake."
	},
	{
		id: "invincible",
		name: "Aegis Ward",
		shortLabel: "Aegis",
		hotkey: "2",
		priceLumens: 900,
		durationSeconds: 8,
		color: "#60A5FA",
		glowRgba: "rgba(96, 165, 250, 0.34)",
		description: "Projects a hexagonal barrier that rebounds off spikes and disperses Ink-Blobs."
	},
	{
		id: "magnet",
		name: "Lumen Magnet",
		shortLabel: "Magnet",
		hotkey: "3",
		priceLumens: 650,
		durationSeconds: 10,
		color: "#F59E0B",
		glowRgba: "rgba(245, 158, 11, 0.34)",
		description: "Draws nearby Tokens, Prisms, and Lumens toward Dot across wide chasms."
	},
	{
		id: "beacon",
		name: "Radiant Flare",
		shortLabel: "Flare",
		hotkey: "4",
		priceLumens: 700,
		durationSeconds: 12,
		color: "#FDE047",
		glowRgba: "rgba(253, 224, 71, 0.36)",
		description: "Expands Dot’s radial lantern radius and pushes back deep fog of war."
	},
	{
		id: "feather",
		name: "Feather Drift",
		shortLabel: "Feather",
		hotkey: "5",
		priceLumens: 750,
		durationSeconds: 10,
		color: "#A78BFA",
		glowRgba: "rgba(167, 139, 250, 0.34)",
		description: "Softens downward gravity and grants +1 extra mid-air jump while active."
	},
	{
		id: "shield",
		name: "Shield",
		shortLabel: "Shield",
		hotkey: "6",
		priceLumens: 1500,
		durationSeconds: 10,
		color: "#22D3EE",
		glowRgba: "rgba(34, 211, 238, 0.36)",
		description: "Surrounds Dot with an ink-repelling barrier, granting invincibility to Ink-Blobs for 10 seconds."
	},
	{
		id: "time_dilation",
		name: "Time Dilation",
		shortLabel: "Time",
		hotkey: "7",
		priceLumens: 1200,
		durationSeconds: 5,
		color: "#818CF8",
		glowRgba: "rgba(129, 140, 248, 0.36)",
		description: "Slows patrolling Ink-Blobs and platform dissolution to 30% speed for 5 seconds."
	},
	{
		id: "void_blink",
		name: "Void Blink",
		shortLabel: "Blink",
		hotkey: "8",
		priceLumens: 1800,
		durationSeconds: 0,
		color: "#E879F9",
		glowRgba: "rgba(232, 121, 249, 0.38)",
		description: "Instantly teleports Dot 5 units forward, bypassing walls and barriers."
	}
];
function $e(e) {
	if (e) return Qe.find((t) => t.id === e);
}
function et(e, t) {
	let n = e?.[t];
	return typeof n == "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}
// src/game/skins.ts
var tt = 1e3, nt = 4e3, rt = 1500, it = [
	{
		id: "dot_amber",
		name: "Amber Core",
		category: "dot",
		priceLumens: tt,
		description: "Sunlit golden shell with deep obsidian eyes and a warm lantern wake.",
		previewSwatches: [
			"#FBBF24",
			"#0F172A",
			"#FEF3C7"
		],
		dotPalette: {
			dotColor: "#FBBF24",
			dotEyeColor: "#0F172A",
			dotGlow: "rgba(251, 191, 36, 0.48)",
			auraRgb: "251, 191, 36",
			trailInkColor: "#D97706",
			trailRimColor: "#FEF3C7",
			emissiveHex: 16096779,
			bodyHex: 16498468,
			eyeHex: 988970
		}
	},
	{
		id: "dot_cyan",
		name: "Cyan Prism",
		category: "dot",
		priceLumens: tt,
		description: "Refractive sky-cyan coat paired with crisp cerulean light trails.",
		previewSwatches: [
			"#38BDF8",
			"#082F49",
			"#E0F2FE"
		],
		dotPalette: {
			dotColor: "#38BDF8",
			dotEyeColor: "#082F49",
			dotGlow: "rgba(56, 189, 248, 0.48)",
			auraRgb: "56, 189, 248",
			trailInkColor: "#0284C7",
			trailRimColor: "#BAE6FD",
			emissiveHex: 959977,
			bodyHex: 3718648,
			eyeHex: 536393
		}
	},
	{
		id: "dot_crimson",
		name: "Crimson Ember",
		category: "dot",
		priceLumens: tt,
		description: "Glowing rose-ember silhouette with bright ivory eyes in deep ink.",
		previewSwatches: [
			"#FB7185",
			"#FFF1F2",
			"#FDA4AF"
		],
		dotPalette: {
			dotColor: "#FB7185",
			dotEyeColor: "#FFF1F2",
			dotGlow: "rgba(251, 113, 133, 0.48)",
			auraRgb: "251, 113, 133",
			trailInkColor: "#E11D48",
			trailRimColor: "#FFE4E6",
			emissiveHex: 16007006,
			bodyHex: 16478597,
			eyeHex: 16773618
		}
	},
	{
		id: "dot_emerald",
		name: "Emerald Pulse",
		category: "dot",
		priceLumens: tt,
		description: "Verdant jade shell glowing with mossy ink depth and mint-lit edges.",
		previewSwatches: [
			"#34D399",
			"#064E3B",
			"#D1FAE5"
		],
		dotPalette: {
			dotColor: "#34D399",
			dotEyeColor: "#064E3B",
			dotGlow: "rgba(52, 211, 153, 0.48)",
			auraRgb: "52, 211, 153",
			trailInkColor: "#059669",
			trailRimColor: "#A7F3D0",
			emissiveHex: 1096065,
			bodyHex: 3462041,
			eyeHex: 413243
		}
	},
	{
		id: "dot_obsidian",
		name: "Amethyst Dusk",
		category: "dot",
		priceLumens: tt,
		description: "Soft violet glaze etched over midnight-indigo eyes and plum ink streaks.",
		previewSwatches: [
			"#A78BFA",
			"#1E1B4B",
			"#EDE9FE"
		],
		dotPalette: {
			dotColor: "#A78BFA",
			dotEyeColor: "#1E1B4B",
			dotGlow: "rgba(167, 139, 250, 0.48)",
			auraRgb: "167, 139, 250",
			trailInkColor: "#6D28D9",
			trailRimColor: "#DDD6FE",
			emissiveHex: 9133302,
			bodyHex: 10980346,
			eyeHex: 1973067
		}
	},
	{
		id: "dot_ivory",
		name: "Porcelain Pearl",
		category: "dot",
		priceLumens: tt,
		description: "Chalk-white porcelain finish with crisp sumi-e ink eyes and silver mist.",
		previewSwatches: [
			"#F8FAFC",
			"#0F172A",
			"#CBD5E1"
		],
		dotPalette: {
			dotColor: "#F8FAFC",
			dotEyeColor: "#0F172A",
			dotGlow: "rgba(226, 232, 240, 0.46)",
			auraRgb: "226, 232, 240",
			trailInkColor: "#475569",
			trailRimColor: "#F1F5F9",
			emissiveHex: 9741240,
			bodyHex: 16317180,
			eyeHex: 988970
		}
	},
	{
		id: "dot_ascended_sovereign",
		name: "Ascended Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Shader",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Radiant four-axis mantle wrapped in a living Sovereign Aura shader and floating starlight particle wake.",
		previewSwatches: [
			"#FEF08A",
			"#E879F9",
			"#67E8F9"
		],
		dotPalette: {
			dotColor: "#FEF9C3",
			dotEyeColor: "#1E1B4B",
			dotGlow: "rgba(232, 121, 249, 0.56)",
			auraRgb: "253, 224, 71",
			trailInkColor: "#7E22CE",
			trailRimColor: "#67E8F9",
			emissiveHex: 15235577,
			bodyHex: 16707722,
			eyeHex: 1973067,
			sovereignAura: {
				coreRgb: [
					.996,
					.94,
					.54
				],
				midRgb: [
					.404,
					.91,
					.976
				],
				rimRgb: [
					.91,
					.475,
					.976
				],
				particleColors: [
					"#FDE047",
					"#67E8F9",
					"#E879F9",
					"#FFFBEB"
				]
			}
		}
	},
	{
		id: "dot_sovereign_astral",
		name: "Astral Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Shader",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Celestial ice-sapphire shell ringed by an orbital azure-violet Sovereign Aura and drifting star wisps.",
		previewSwatches: [
			"#BAE6FD",
			"#38BDF8",
			"#A855F7"
		],
		dotPalette: {
			dotColor: "#E0F2FE",
			dotEyeColor: "#0C1445",
			dotGlow: "rgba(56, 189, 248, 0.58)",
			auraRgb: "56, 189, 248",
			trailInkColor: "#1D4ED8",
			trailRimColor: "#A855F7",
			emissiveHex: 3718648,
			bodyHex: 14742270,
			eyeHex: 791621,
			sovereignAura: {
				coreRgb: [
					.878,
					.949,
					.996
				],
				midRgb: [
					.22,
					.741,
					.973
				],
				rimRgb: [
					.659,
					.333,
					.969
				],
				particleColors: [
					"#BAE6FD",
					"#38BDF8",
					"#C084FC",
					"#F0F9FF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_eclipse",
		name: "Eclipse Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Shader",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Deep void-indigo core with gilded eyes, crowned by a crimson-gold corona and rising ember sparks.",
		previewSwatches: [
			"#312E81",
			"#F43F5E",
			"#FDE047"
		],
		dotPalette: {
			dotColor: "#312E81",
			dotEyeColor: "#FEF08A",
			dotGlow: "rgba(244, 63, 94, 0.58)",
			auraRgb: "244, 63, 94",
			trailInkColor: "#9F1239",
			trailRimColor: "#FDE047",
			emissiveHex: 16007006,
			bodyHex: 3223169,
			eyeHex: 16707722,
			isDarkCore: !0,
			darkCoreHighlight: "#5B54D6",
			darkCoreEdge: "#1E1B4B",
			sovereignAura: {
				coreRgb: [
					.992,
					.878,
					.278
				],
				midRgb: [
					.957,
					.247,
					.369
				],
				rimRgb: [
					.659,
					.333,
					.969
				],
				particleColors: [
					"#FDE047",
					"#FB7185",
					"#C084FC",
					"#FFF1F2"
				]
			}
		}
	},
	{
		id: "dot_sovereign_solaris",
		name: "Solaris Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Shader",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Blazing sun-gold shell wrapped in a solar-flare aura shader and buoyant amber-rose light motes.",
		previewSwatches: [
			"#FDE047",
			"#FB923C",
			"#FEF9C3"
		],
		dotPalette: {
			dotColor: "#FDE047",
			dotEyeColor: "#451A03",
			dotGlow: "rgba(251, 146, 60, 0.58)",
			auraRgb: "251, 146, 60",
			trailInkColor: "#C2410C",
			trailRimColor: "#FEF08A",
			emissiveHex: 16486972,
			bodyHex: 16638023,
			eyeHex: 4528643,
			sovereignAura: {
				coreRgb: [
					.996,
					.976,
					.765
				],
				midRgb: [
					.992,
					.76,
					.22
				],
				rimRgb: [
					.984,
					.573,
					.235
				],
				particleColors: [
					"#FEF9C3",
					"#FDE047",
					"#FB923C",
					"#FDA4AF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_prism",
		name: "Prismatic Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Shader",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Opalescent pearl-rose mantle refracting teal and magenta aura ribbons across floating prism motes.",
		previewSwatches: [
			"#FCE7F3",
			"#2DD4BF",
			"#F472B6"
		],
		dotPalette: {
			dotColor: "#FCE7F3",
			dotEyeColor: "#3B0764",
			dotGlow: "rgba(45, 212, 191, 0.56)",
			auraRgb: "45, 212, 191",
			trailInkColor: "#BE185D",
			trailRimColor: "#5EEAD4",
			emissiveHex: 3003583,
			bodyHex: 16574451,
			eyeHex: 3868516,
			sovereignAura: {
				coreRgb: [
					.988,
					.906,
					.953
				],
				midRgb: [
					.176,
					.831,
					.749
				],
				rimRgb: [
					.957,
					.447,
					.714
				],
				particleColors: [
					"#5EEAD4",
					"#F472B6",
					"#FDE047",
					"#FDF2F8"
				]
			}
		}
	},
	{
		id: "dot_sovereign_nebula",
		name: "Chrono-Nebula Sovereign",
		category: "dot",
		priceLumens: 4e3,
		tierLabel: "Sovereign Apex",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Orchid-starlight mantle swirling with astral magenta and azure aura currents forged for high-axis travelers.",
		previewSwatches: [
			"#F3E8FF",
			"#E879F9",
			"#38BDF8"
		],
		dotPalette: {
			dotColor: "#F3E8FF",
			dotEyeColor: "#1E1B4B",
			dotGlow: "rgba(192, 132, 252, 0.62)",
			auraRgb: "192, 132, 252",
			trailInkColor: "#6D28D9",
			trailRimColor: "#38BDF8",
			emissiveHex: 12616956,
			bodyHex: 15984895,
			eyeHex: 1973067,
			sovereignAura: {
				coreRgb: [
					.953,
					.91,
					1
				],
				midRgb: [
					.91,
					.475,
					.976
				],
				rimRgb: [
					.22,
					.741,
					.973
				],
				particleColors: [
					"#E879F9",
					"#38BDF8",
					"#C084FC",
					"#FAF5FF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_abyssal",
		name: "Abyssal Singularity Sovereign",
		category: "dot",
		priceLumens: 5e3,
		tierLabel: "Sovereign Apex",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Event-horizon obsidian core lit by bioluminescent cyan eyes and an orbital sapphire-teal accretion halo.",
		previewSwatches: [
			"#0F172A",
			"#22D3EE",
			"#818CF8"
		],
		dotPalette: {
			dotColor: "#0F172A",
			dotEyeColor: "#67E8F9",
			dotGlow: "rgba(34, 211, 238, 0.6)",
			auraRgb: "34, 211, 238",
			trailInkColor: "#0E7490",
			trailRimColor: "#22D3EE",
			emissiveHex: 2282478,
			bodyHex: 988970,
			eyeHex: 6809849,
			isDarkCore: !0,
			darkCoreHighlight: "#1D4ED8",
			darkCoreEdge: "#020617",
			sovereignAura: {
				coreRgb: [
					.404,
					.91,
					.976
				],
				midRgb: [
					.133,
					.827,
					.933
				],
				rimRgb: [
					.506,
					.549,
					.973
				],
				particleColors: [
					"#22D3EE",
					"#818CF8",
					"#2DD4BF",
					"#ECFEFF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_seraphim",
		name: "Seraphic Aegis Sovereign",
		category: "dot",
		priceLumens: 6e3,
		tierLabel: "Sovereign Mythic",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Gilded alabaster-gold vessel haloed in molten amber-rose radiance and crystalline sanctuary sparks.",
		previewSwatches: [
			"#FFFBEB",
			"#FBBF24",
			"#FB7185"
		],
		dotPalette: {
			dotColor: "#FEF3C7",
			dotEyeColor: "#271202",
			dotGlow: "rgba(251, 191, 36, 0.64)",
			auraRgb: "251, 191, 36",
			trailInkColor: "#B45309",
			trailRimColor: "#FDE047",
			emissiveHex: 16498468,
			bodyHex: 16708551,
			eyeHex: 2560514,
			sovereignAura: {
				coreRgb: [
					1,
					.984,
					.922
				],
				midRgb: [
					.984,
					.749,
					.141
				],
				rimRgb: [
					.984,
					.443,
					.522
				],
				particleColors: [
					"#FEF08A",
					"#FBBF24",
					"#FB7185",
					"#FFFFFF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_voidstar",
		name: "Hyper-Void Sovereign",
		category: "dot",
		priceLumens: 7e3,
		tierLabel: "Sovereign Mythic",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Deep fourth-axis voidheart pulsing with neon-orchid eyes, ultraviolet corona rings, and gilded rift embers.",
		previewSwatches: [
			"#1A0B2E",
			"#F472B6",
			"#FDE047"
		],
		dotPalette: {
			dotColor: "#1A0B2E",
			dotEyeColor: "#F5D0FE",
			dotGlow: "rgba(244, 114, 182, 0.62)",
			auraRgb: "244, 114, 182",
			trailInkColor: "#86198F",
			trailRimColor: "#F472B6",
			emissiveHex: 16020150,
			bodyHex: 1706798,
			eyeHex: 16109822,
			isDarkCore: !0,
			darkCoreHighlight: "#7E22CE",
			darkCoreEdge: "#090314",
			sovereignAura: {
				coreRgb: [
					.961,
					.816,
					.996
				],
				midRgb: [
					.957,
					.447,
					.714
				],
				rimRgb: [
					.659,
					.333,
					.969
				],
				particleColors: [
					"#F472B6",
					"#A855F7",
					"#FDE047",
					"#FDF4FF"
				]
			}
		}
	},
	{
		id: "dot_sovereign_continuum",
		name: "Continuum Eternal Sovereign",
		category: "dot",
		priceLumens: 8e3,
		tierLabel: "Sovereign Eternal",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Pinnacle diamond-spectrum mantle uniting emerald, gold, cyan, and magenta harmonies across all four axes.",
		previewSwatches: [
			"#F8FAFC",
			"#34D399",
			"#FDE047"
		],
		dotPalette: {
			dotColor: "#F8FAFC",
			dotEyeColor: "#090D16",
			dotGlow: "rgba(52, 211, 153, 0.64)",
			auraRgb: "52, 211, 153",
			trailInkColor: "#047857",
			trailRimColor: "#34D399",
			emissiveHex: 3462041,
			bodyHex: 16317180,
			eyeHex: 593174,
			sovereignAura: {
				coreRgb: [
					.973,
					.98,
					.988
				],
				midRgb: [
					.204,
					.827,
					.6
				],
				rimRgb: [
					.992,
					.878,
					.278
				],
				particleColors: [
					"#34D399",
					"#FDE047",
					"#38BDF8",
					"#E879F9"
				]
			}
		}
	},
	{
		id: "dot_sovereign_yuletide",
		name: "Yuletide Sovereign",
		category: "dot",
		priceLumens: rt,
		tierLabel: "Sovereign Festive",
		hasSovereignAura: !0,
		requiresAct3Complete: !0,
		description: "Snow-white, champagne-gold, and ruby-crimson mantle rimmed in burnished gold with intersecting frost-cyan and gold Hyper-Rings.",
		previewSwatches: [
			"#FEF3C7",
			"#E11D48",
			"#67E8F9"
		],
		dotPalette: {
			dotColor: "#FDE68A",
			dotEyeColor: "#1E1B4B",
			dotGlow: "rgba(251, 191, 36, 0.62)",
			auraRgb: "253, 224, 71",
			trailInkColor: "#D97706",
			trailRimColor: "#67E8F9",
			emissiveHex: 16007006,
			bodyHex: 16708551,
			eyeHex: 1973067,
			holidayMotif: "solstice_crown",
			sovereignAura: {
				coreRgb: [
					1,
					.98,
					.92
				],
				midRgb: [
					.95,
					.24,
					.36
				],
				rimRgb: [
					.404,
					.91,
					.976
				],
				particleColors: [
					"#FDE047",
					"#67E8F9",
					"#FB7185",
					"#34D399"
				]
			}
		}
	},
	{
		id: "bg_midnight_blueprint",
		name: "Midnight Blueprint",
		category: "background",
		priceLumens: tt,
		description: "Deep slate drafting sky etched with soft cobalt mist and amber rules.",
		previewSwatches: [
			"#0B1324",
			"#172542",
			"#60A5FA"
		],
		bgPalette: {
			bgTop: "#0B1324",
			bgBottom: "#172542",
			gridColor: "rgba(147, 197, 253, 0.11)",
			inkPrimary: "#E2E8F0",
			inkSecondary: "#94A3B8",
			accent: "#F59E0B",
			platformFill: "#182438",
			platformStroke: "#60A5FA",
			fogColorRgb: "5, 9, 20",
			isLightBg: !1,
			skyHex: 725796
		}
	},
	{
		id: "bg_twilight_nebula",
		name: "Twilight Nebula",
		category: "background",
		priceLumens: tt,
		description: "Velvet plum-violet currents drifting beneath a muted rose horizon.",
		previewSwatches: [
			"#140B24",
			"#2C1647",
			"#E879F9"
		],
		bgPalette: {
			bgTop: "#140B24",
			bgBottom: "#2C1647",
			gridColor: "rgba(232, 121, 249, 0.10)",
			inkPrimary: "#F5F3FF",
			inkSecondary: "#C4B5FD",
			accent: "#F472B6",
			platformFill: "#24133D",
			platformStroke: "#C084FC",
			fogColorRgb: "11, 5, 22",
			isLightBg: !1,
			skyHex: 1313572
		}
	},
	{
		id: "bg_emerald_sanctum",
		name: "Verdant Observatory",
		category: "background",
		priceLumens: tt,
		description: "Deep forest-jade sanctuary veiled in emerald mist and warm gilded brass.",
		previewSwatches: [
			"#041410",
			"#0D2C22",
			"#34D399"
		],
		bgPalette: {
			bgTop: "#041410",
			bgBottom: "#0D2C22",
			gridColor: "rgba(52, 211, 153, 0.11)",
			inkPrimary: "#ECFDF5",
			inkSecondary: "#A7F3D0",
			accent: "#FBBF24",
			platformFill: "#0E2921",
			platformStroke: "#34D399",
			fogColorRgb: "3, 14, 11",
			isLightBg: !1,
			skyHex: 267280
		}
	},
	{
		id: "bg_solar_caldera",
		name: "Ember Caldera",
		category: "background",
		priceLumens: tt,
		description: "Volcanic garnet sky illuminated by molten copper ridges and rose sparks.",
		previewSwatches: [
			"#1A080C",
			"#38121B",
			"#FB7185"
		],
		bgPalette: {
			bgTop: "#1A080C",
			bgBottom: "#38121B",
			gridColor: "rgba(251, 113, 133, 0.11)",
			inkPrimary: "#FFF1F2",
			inkSecondary: "#FECDD3",
			accent: "#F59E0B",
			platformFill: "#2E1018",
			platformStroke: "#FB7185",
			fogColorRgb: "18, 5, 9",
			isLightBg: !1,
			skyHex: 1705996
		}
	},
	{
		id: "bg_abyssal_trench",
		name: "Abyssal Biolume",
		category: "background",
		priceLumens: tt,
		description: "Submerged oceanic indigo traced with luminescent cyan-aqua survey lines.",
		previewSwatches: [
			"#030B17",
			"#0A2239",
			"#22D3EE"
		],
		bgPalette: {
			bgTop: "#030B17",
			bgBottom: "#0A2239",
			gridColor: "rgba(34, 211, 238, 0.11)",
			inkPrimary: "#ECFEFF",
			inkSecondary: "#A5F3FC",
			accent: "#22D3EE",
			platformFill: "#0C2338",
			platformStroke: "#38BDF8",
			fogColorRgb: "2, 8, 18",
			isLightBg: !1,
			skyHex: 199447
		}
	},
	{
		id: "bg_gilded_obsidian",
		name: "Gilded Obsidian",
		category: "background",
		priceLumens: tt,
		description: "Charcoal sumi-ink void framed by burnished gold rules and amber dust.",
		previewSwatches: [
			"#07070B",
			"#181620",
			"#FDE047"
		],
		bgPalette: {
			bgTop: "#07070B",
			bgBottom: "#181620",
			gridColor: "rgba(253, 224, 71, 0.09)",
			inkPrimary: "#FEFCE8",
			inkSecondary: "#E5DEC9",
			accent: "#FBBF24",
			platformFill: "#1B1924",
			platformStroke: "#FDE047",
			fogColorRgb: "6, 6, 10",
			isLightBg: !1,
			skyHex: 460555
		}
	},
	{
		id: "bg_crimson_sakura",
		name: "Sakura Meridian",
		category: "background",
		priceLumens: tt,
		description: "Dusk mulberry sky crossed by blossom-pink filaments and pale starlight.",
		previewSwatches: [
			"#170A1C",
			"#331538",
			"#F472B6"
		],
		bgPalette: {
			bgTop: "#170A1C",
			bgBottom: "#331538",
			gridColor: "rgba(244, 114, 182, 0.11)",
			inkPrimary: "#FDF2F8",
			inkSecondary: "#FBCFE8",
			accent: "#FDE68A",
			platformFill: "#2C1333",
			platformStroke: "#F472B6",
			fogColorRgb: "16, 7, 20",
			isLightBg: !1,
			skyHex: 1509916
		}
	},
	{
		id: "bg_sunlit_parchment",
		name: "Sunlit Vellum",
		category: "background",
		priceLumens: tt,
		description: "Warm ivory architectural paper ruled in cobalt ink and sunlit ochre.",
		previewSwatches: [
			"#FBF7EE",
			"#EFE6D2",
			"#2563EB"
		],
		bgPalette: {
			bgTop: "#FBF7EE",
			bgBottom: "#EFE6D2",
			gridColor: "rgba(37, 99, 235, 0.12)",
			inkPrimary: "#0F172A",
			inkSecondary: "#475569",
			accent: "#D97706",
			platformFill: "#FFFFFF",
			platformStroke: "#2563EB",
			fogColorRgb: "244, 237, 222",
			isLightBg: !0,
			skyHex: 16117728
		}
	},
	{
		id: "bg_winter_pine",
		name: "Evergreen Hearth",
		category: "background",
		priceLumens: tt,
		tierLabel: "Winter Festival",
		description: "Deep snowy-pine midnight sky etched with frost-mint drafting lines, cranberry accents, and warm hearthstone ledges.",
		previewSwatches: [
			"#071915",
			"#13332B",
			"#FB7185"
		],
		bgPalette: {
			bgTop: "#071915",
			bgBottom: "#13332B",
			gridColor: "rgba(167, 243, 208, 0.11)",
			inkPrimary: "#F0FDF4",
			inkSecondary: "#BBF7D0",
			accent: "#FB7185",
			platformFill: "#0D261F",
			platformStroke: "#34D399",
			fogColorRgb: "5, 20, 16",
			isLightBg: !1,
			skyHex: 465173
		}
	},
	{
		id: "bg_exquisite_aurora",
		name: "Borealis Cathedral",
		category: "background",
		priceLumens: nt,
		tierLabel: "Exquisite Vista · Landing FX",
		description: "Flowing emerald-violet aurora ribbons crown an arctic night sky. Landing ignites shimmering borealis shockwaves and rising frost sparks.",
		previewSwatches: [
			"#020917",
			"#34D399",
			"#818CF8"
		],
		bgPalette: {
			bgTop: "#020917",
			bgBottom: "#082438",
			gridColor: "rgba(103, 232, 249, 0.11)",
			inkPrimary: "#ECFEFF",
			inkSecondary: "#99F6E4",
			accent: "#34D399",
			platformFill: "#081C2E",
			platformStroke: "#67E8F9",
			fogColorRgb: "2, 9, 23",
			isLightBg: !1,
			skyHex: 200222,
			premiumFx: {
				style: "aurora",
				ambientColors: [
					"#34D399",
					"#22D3EE",
					"#818CF8"
				],
				landingColors: [
					"#67E8F9",
					"#34D399",
					"#A78BFA"
				],
				landingRingColor: "#67E8F9",
				landingGlowRgba: "rgba(52, 211, 153, 0.45)",
				landingRingHex: 6809849,
				landingSparkHex: 3462041,
				effectBadgeLabel: "Aurora Ripples"
			}
		}
	},
	{
		id: "bg_exquisite_astral_orrery",
		name: "Astral Horologium",
		category: "background",
		priceLumens: nt,
		tierLabel: "Exquisite Vista · Landing FX",
		description: "Celestial astrolabe rings and starlight constellations rotate overhead. Every landing fractures golden compass glyphs and star shards across ledges.",
		previewSwatches: [
			"#05081B",
			"#FDE047",
			"#60A5FA"
		],
		bgPalette: {
			bgTop: "#05081B",
			bgBottom: "#111B42",
			gridColor: "rgba(253, 224, 71, 0.10)",
			inkPrimary: "#FEFCE8",
			inkSecondary: "#BFDBFE",
			accent: "#FDE047",
			platformFill: "#0C1433",
			platformStroke: "#FBBF24",
			fogColorRgb: "5, 8, 27",
			isLightBg: !1,
			skyHex: 329755,
			premiumFx: {
				style: "celestial_orrery",
				ambientColors: [
					"#FDE047",
					"#60A5FA",
					"#FEF3C7"
				],
				landingColors: [
					"#FEF08A",
					"#FBBF24",
					"#93C5FD"
				],
				landingRingColor: "#FDE047",
				landingGlowRgba: "rgba(253, 224, 71, 0.48)",
				landingRingHex: 16638023,
				landingSparkHex: 9684477,
				effectBadgeLabel: "Starlight Glyphs"
			}
		}
	},
	{
		id: "bg_exquisite_sakura_eclipse",
		name: "Moonlit Blossom Abyss",
		category: "background",
		priceLumens: nt,
		tierLabel: "Exquisite Vista · Landing FX",
		description: "A silver-rose lunar eclipse illuminates drifting blossom petals in midnight plum. Landing scatters radiant sakura petals and rose ripples.",
		previewSwatches: [
			"#0F0618",
			"#F472B6",
			"#FDE68A"
		],
		bgPalette: {
			bgTop: "#0F0618",
			bgBottom: "#281036",
			gridColor: "rgba(244, 114, 182, 0.10)",
			inkPrimary: "#FDF2F8",
			inkSecondary: "#FBCFE8",
			accent: "#F472B6",
			platformFill: "#210C2E",
			platformStroke: "#F472B6",
			fogColorRgb: "15, 6, 24",
			isLightBg: !1,
			skyHex: 1181469,
			premiumFx: {
				style: "lotus_nebula",
				ambientColors: [
					"#F472B6",
					"#FBCFE8",
					"#FDE68A"
				],
				landingColors: [
					"#F9A8D4",
					"#F472B6",
					"#FEF08A"
				],
				landingRingColor: "#F472B6",
				landingGlowRgba: "rgba(244, 114, 182, 0.48)",
				landingRingHex: 16020150,
				landingSparkHex: 16639626,
				effectBadgeLabel: "Blossom Bloom"
			}
		}
	},
	{
		id: "bg_exquisite_prismatic_nexus",
		name: "Prismatic Horizon",
		category: "background",
		priceLumens: nt,
		tierLabel: "Exquisite Vista · Landing FX",
		description: "Volumetric diamond light beams and floating prism shards split an obsidian expanse. Landing sends chromatic prism waves racing along platforms.",
		previewSwatches: [
			"#060714",
			"#22D3EE",
			"#E879F9"
		],
		bgPalette: {
			bgTop: "#060714",
			bgBottom: "#151236",
			gridColor: "rgba(232, 121, 249, 0.11)",
			inkPrimary: "#F8FAFC",
			inkSecondary: "#C4B5FD",
			accent: "#22D3EE",
			platformFill: "#110E2B",
			platformStroke: "#E879F9",
			fogColorRgb: "6, 7, 20",
			isLightBg: !1,
			skyHex: 395028,
			premiumFx: {
				style: "prismatic_storm",
				ambientColors: [
					"#22D3EE",
					"#E879F9",
					"#FDE047"
				],
				landingColors: [
					"#22D3EE",
					"#E879F9",
					"#FDE047"
				],
				landingRingColor: "#E879F9",
				landingGlowRgba: "rgba(34, 211, 238, 0.48)",
				landingRingHex: 15235577,
				landingSparkHex: 2282478,
				effectBadgeLabel: "Prism Wave"
			}
		}
	},
	{
		id: "bg_exquisite_winter_festival",
		name: "Winter Solstice Eve",
		category: "background",
		priceLumens: nt,
		tierLabel: "Exquisite Vista · Landing FX",
		description: "Drifting snowflakes and warm twinkling holiday garlands glow across a frosted sapphire night. Landing bursts icy star-crystals and festive amber-rose ripples.",
		previewSwatches: [
			"#070F24",
			"#67E8F9",
			"#F43F5E"
		],
		bgPalette: {
			bgTop: "#070F24",
			bgBottom: "#13264A",
			gridColor: "rgba(186, 230, 253, 0.11)",
			inkPrimary: "#F8FAFC",
			inkSecondary: "#BAE6FD",
			accent: "#FDE047",
			platformFill: "#0E1D3B",
			platformStroke: "#67E8F9",
			fogColorRgb: "7, 15, 36",
			isLightBg: !1,
			skyHex: 462628,
			premiumFx: {
				style: "winter_festival",
				ambientColors: [
					"#E0F2FE",
					"#FDE047",
					"#FB7185"
				],
				landingColors: [
					"#E0F2FE",
					"#FDE047",
					"#FB7185"
				],
				landingRingColor: "#67E8F9",
				landingGlowRgba: "rgba(103, 232, 249, 0.48)",
				landingRingHex: 6809849,
				landingSparkHex: 16638023,
				effectBadgeLabel: "Snowflake Burst"
			}
		}
	}
];
function B(e) {
	if (e) return it.find((t) => t.id === e);
}
function at(e) {
	if (!e) return !1;
	if (e === "dot_ascended_sovereign") return !0;
	let t = B(e);
	return !!(t?.hasSovereignAura || t?.name.toLowerCase().includes("ascended sovereign"));
}
function ot(e) {
	return e ? e === "dot_sovereign_eclipse" || !!B(e)?.dotPalette?.isDarkCore : !1;
}
function st(e) {
	let t = B(e);
	return t?.dotPalette?.sovereignAura ? t.dotPalette.sovereignAura : {
		coreRgb: [
			.996,
			.94,
			.54
		],
		midRgb: [
			.404,
			.91,
			.976
		],
		rimRgb: [
			.91,
			.475,
			.976
		],
		particleColors: [
			"#FDE047",
			"#67E8F9",
			"#E879F9",
			"#FFFBEB"
		]
	};
}
function ct(e, t, n) {
	let r = B(t), i = B(n), a = { ...e };
	if (i?.bgPalette) {
		let t = i.bgPalette;
		a = {
			...a,
			bgTop: t.bgTop,
			bgBottom: t.bgBottom,
			gridColor: t.gridColor,
			inkPrimary: t.inkPrimary,
			inkSecondary: t.inkSecondary,
			accent: t.accent,
			platformStroke: t.platformStroke,
			isLightBg: t.isLightBg,
			platformFill: t.platformFill ?? (t.isLightBg ? "#FFFFFF" : e.isLightBg ? "#182438" : e.platformFill),
			dotColor: t.isLightBg ? e.isLightBg ? e.dotColor : "#0F172A" : e.isLightBg ? "#FFFBEB" : e.dotColor,
			dotEyeColor: t.isLightBg ? e.isLightBg ? e.dotEyeColor : "#F8FAFC" : e.isLightBg ? "#0F172A" : e.dotEyeColor,
			dotGlow: t.isLightBg ? "rgba(217, 119, 6, 0.28)" : e.isLightBg ? "rgba(251, 191, 36, 0.36)" : e.dotGlow
		};
	}
	if (r?.dotPalette) {
		let e = r.dotPalette;
		a = {
			...a,
			dotColor: e.dotColor,
			dotEyeColor: e.dotEyeColor,
			dotGlow: e.dotGlow
		};
	}
	return a;
}
// src/game/types.ts
var lt = {
	easy: {
		id: "easy",
		label: "Easy",
		description: "Slower ink patrols, forgiving ledges, and Ink-Blobs can be defeated by stomping.",
		enemyPatrolSpeedScale: .68,
		platformSpeedScale: .72,
		crumbleDelayScale: 1.45,
		unstableInkDurationScale: 1.35,
		inkEnemiesKillable: !0
	},
	normal: {
		id: "normal",
		label: "Normal",
		description: "Balanced patrol speeds and timing; Ink-Blobs can be defeated by stomping.",
		enemyPatrolSpeedScale: 1,
		platformSpeedScale: 1,
		crumbleDelayScale: 1,
		unstableInkDurationScale: 1,
		inkEnemiesKillable: !0
	},
	hard: {
		id: "hard",
		label: "Hard",
		description: "Faster ink patrols, brisk moving ledges, and Ink-Blobs require Aegis Ward or evasion.",
		enemyPatrolSpeedScale: 1.45,
		platformSpeedScale: 1.38,
		crumbleDelayScale: .72,
		unstableInkDurationScale: .75,
		inkEnemiesKillable: !1
	}
};
function ut(e) {
	return e && e in lt ? lt[e] : lt.normal;
}
function dt(e) {
	switch (e) {
		case 1: return {
			quad: 1,
			gx: -1,
			gy: 0,
			tx: 0,
			ty: 1,
			angleRad: Math.PI * .5,
			label: "Left Wall (90°)",
			shortLabel: "90° ←"
		};
		case 2: return {
			quad: 2,
			gx: 0,
			gy: -1,
			tx: 1,
			ty: 0,
			angleRad: Math.PI,
			label: "Ceiling (180°)",
			shortLabel: "180° ↑"
		};
		case 3: return {
			quad: 3,
			gx: 1,
			gy: 0,
			tx: 0,
			ty: -1,
			angleRad: -Math.PI * .5,
			label: "Right Wall (270°)",
			shortLabel: "270° →"
		};
		default: return {
			quad: 0,
			gx: 0,
			gy: 1,
			tx: 1,
			ty: 0,
			angleRad: 0,
			label: "Floor (0°)",
			shortLabel: "0° ↓"
		};
	}
}
var ft = 12, pt = 96, V = /* @__PURE__ */ _(((e) => {
	e.Fragment = Symbol.for("react.fragment"), e.jsxDEV = void 0;
})), mt = /* @__PURE__ */ _(((e) => {
	process.env.NODE_ENV !== "production" && (function() {
		function t(e) {
			if (e == null) return null;
			if (typeof e == "function") return e.$$typeof === O ? null : e.displayName || e.name || null;
			if (typeof e == "string") return e;
			switch (e) {
				case _: return "Fragment";
				case b: return "Profiler";
				case y: return "StrictMode";
				case w: return "Suspense";
				case T: return "SuspenseList";
				case ee: return "Activity";
				case te: return "ViewTransition";
			}
			if (typeof e == "object") switch (typeof e.tag == "number" && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), e.$$typeof) {
				case g: return "Portal";
				case S: return e.displayName || "Context";
				case x: return (e._context.displayName || "Context") + ".Consumer";
				case C:
					var n = e.render;
					return e = e.displayName, e ||= (e = n.displayName || n.name || "", e === "" ? "ForwardRef" : "ForwardRef(" + e + ")"), e;
				case E: return n = e.displayName || null, n === null ? t(e.type) || "Memo" : n;
				case D:
					n = e._payload, e = e._init;
					try {
						return t(e(n));
					} catch {}
			}
			return null;
		}
		function n(e) {
			return "" + e;
		}
		function r(e) {
			try {
				n(e);
				var t = !1;
			} catch {
				t = !0;
			}
			if (t) {
				t = console;
				var r = t.error, i = typeof Symbol == "function" && Symbol.toStringTag && e[Symbol.toStringTag] || e.constructor.name || "Object";
				return r.call(t, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", i), n(e);
			}
		}
		function i(e) {
			if (e === _) return "<>";
			if (typeof e == "object" && e && e.$$typeof === D) return "<...>";
			try {
				var n = t(e);
				return n ? "<" + n + ">" : "<...>";
			} catch {
				return "<...>";
			}
		}
		function a() {
			var e = ne.A;
			return e === null ? null : e.getOwner();
		}
		function o() {
			return Error("react-stack-top-frame");
		}
		function s(e) {
			if (re.call(e, "key")) {
				var t = Object.getOwnPropertyDescriptor(e, "key").get;
				if (t && t.isReactWarning) return !1;
			}
			return e.key !== void 0;
		}
		function c(e, t) {
			function n() {
				ae || (ae = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", t));
			}
			n.isReactWarning = !0, Object.defineProperty(e, "key", {
				get: n,
				configurable: !0
			});
		}
		function l() {
			var e = t(this.type);
			return oe[e] || (oe[e] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release.")), e = this.props.ref, e === void 0 ? null : e;
		}
		function u(e, t, n, r, i, a) {
			var o = n.ref;
			return e = {
				$$typeof: h,
				type: e,
				key: t,
				props: n,
				_owner: r
			}, (o === void 0 ? null : o) === null ? Object.defineProperty(e, "ref", {
				enumerable: !1,
				value: null
			}) : Object.defineProperty(e, "ref", {
				enumerable: !1,
				get: l
			}), e._store = {}, Object.defineProperty(e._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			}), Object.defineProperty(e, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			}), Object.defineProperty(e, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: i
			}), Object.defineProperty(e, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: a
			}), Object.freeze && (Object.freeze(e.props), Object.freeze(e)), e;
		}
		function d(e, n, i, o, l, d) {
			var p = n.children;
			if (p !== void 0) {
				if (o) {
					if (ie(p)) {
						for (o = 0; o < p.length; o++) f(p[o]);
						Object.freeze && Object.freeze(p);
					} else console.error("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
				} else f(p);
			}
			if (re.call(n, "key")) {
				p = t(e);
				var m = Object.keys(n).filter(function(e) {
					return e !== "key";
				});
				o = 0 < m.length ? "{key: someKey, " + m.join(": ..., ") + ": ...}" : "{key: someKey}", j[p + o] || (m = 0 < m.length ? "{" + m.join(": ..., ") + ": ...}" : "{}", console.error("A props object containing a \"key\" prop is being spread into JSX:\n  let props = %s;\n  <%s {...props} />\nReact keys must be passed directly to JSX without using spread:\n  let props = %s;\n  <%s key={someKey} {...props} />", o, p, m, p), j[p + o] = !0);
			}
			if (p = null, i !== void 0 && (r(i), p = "" + i), s(n) && (r(n.key), p = "" + n.key), "key" in n) for (var h in i = {}, n) h !== "key" && (i[h] = n[h]);
			else i = n;
			return p && c(i, typeof e == "function" ? e.displayName || e.name || "Unknown" : e), u(e, p, i, a(), l, d);
		}
		function f(e) {
			p(e) ? e._store && (e._store.validated = 1) : typeof e == "object" && e && e.$$typeof === D && (e._payload.status === "fulfilled" ? p(e._payload.value) && e._payload.value._store && (e._payload.value._store.validated = 1) : e._store && (e._store.validated = 1));
		}
		function p(e) {
			return typeof e == "object" && !!e && e.$$typeof === h;
		}
		var m = v("react"), h = Symbol.for("react.transitional.element"), g = Symbol.for("react.portal"), _ = Symbol.for("react.fragment"), y = Symbol.for("react.strict_mode"), b = Symbol.for("react.profiler"), x = Symbol.for("react.consumer"), S = Symbol.for("react.context"), C = Symbol.for("react.forward_ref"), w = Symbol.for("react.suspense"), T = Symbol.for("react.suspense_list"), E = Symbol.for("react.memo"), D = Symbol.for("react.lazy"), ee = Symbol.for("react.activity"), te = Symbol.for("react.view_transition"), O = Symbol.for("react.client.reference"), ne = m.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, re = Object.prototype.hasOwnProperty, ie = Array.isArray, k = console.createTask ? console.createTask : function() {
			return null;
		};
		m = { react_stack_bottom_frame: function(e) {
			return e();
		} };
		var ae, oe = {}, se = m.react_stack_bottom_frame.bind(m, o)(), A = k(i(o)), j = {};
		e.Fragment = _, e.jsxDEV = function(e, t, n, r) {
			var a = 1e4 > ne.recentlyCreatedOwnerStacks++;
			if (a) {
				var o = Error.stackTraceLimit;
				Error.stackTraceLimit = 10;
				var s = Error("react-stack-top-frame");
				Error.stackTraceLimit = o;
			} else s = se;
			return d(e, t, n, r, s, a ? k(i(e)) : A);
		};
	})();
})), H = (/* @__PURE__ */ _(((e, t) => {
	t.exports = process.env.NODE_ENV === "production" ? V() : mt();
})))(), U = "/app/applet/src/components/ControlIconGlyph.tsx", W = ({ glyph: e, side: t = "left", planeLabel: n = "A", className: r = "w-4 h-4" }) => {
	switch (e) {
		case "arrows": return /* @__PURE__ */ (0, H.jsxDEV)("span", {
			className: "text-base font-bold leading-none",
			"aria-hidden": "true",
			children: t === "left" ? "←" : "→"
		}, void 0, !1, {
			fileName: U,
			lineNumber: 21,
			columnNumber: 9
		}, void 0);
		case "chevrons": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: t === "left" ? /* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "15 6 9 12 15 18",
				strokeWidth: "2.4",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 29,
				columnNumber: 13
			}, void 0) : /* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "9 6 15 12 9 18",
				strokeWidth: "2.4",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 31,
				columnNumber: 13
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 27,
			columnNumber: 9
		}, void 0);
		case "triangles": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: t === "left" ? /* @__PURE__ */ (0, H.jsxDEV)("polygon", { points: "16,5 7,12 16,19" }, void 0, !1, {
				fileName: U,
				lineNumber: 39,
				columnNumber: 13
			}, void 0) : /* @__PURE__ */ (0, H.jsxDEV)("polygon", { points: "8,5 17,12 8,19" }, void 0, !1, {
				fileName: U,
				lineNumber: 41,
				columnNumber: 13
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 37,
			columnNumber: 9
		}, void 0);
		case "keys_ad": return /* @__PURE__ */ (0, H.jsxDEV)("span", {
			className: "text-sm font-mono font-bold leading-none",
			"aria-hidden": "true",
			children: t === "left" ? "A" : "D"
		}, void 0, !1, {
			fileName: U,
			lineNumber: 47,
			columnNumber: 9
		}, void 0);
		case "arrow_up": return /* @__PURE__ */ (0, H.jsxDEV)("span", {
			className: "text-base font-extrabold leading-none",
			"aria-hidden": "true",
			children: "↑"
		}, void 0, !1, {
			fileName: U,
			lineNumber: 55,
			columnNumber: 9
		}, void 0);
		case "double_chevron": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "7 12 12 7 17 12",
				strokeWidth: "2.3",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 62,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "7 18 12 13 17 18",
				strokeWidth: "2.3",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 63,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 61,
			columnNumber: 9
		}, void 0);
		case "feather": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M19.5 4.5c-5.5 0-11 4.2-13.5 11.5l3 3c7.3-2.5 11.5-8 11.5-13.5l-1-1z",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 69,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M6 19l8-8",
				strokeWidth: "2",
				strokeLinecap: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 70,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 68,
			columnNumber: 9
		}, void 0);
		case "ring_boost": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "12",
				cy: "14",
				r: "5",
				strokeWidth: "2.1"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 76,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "8.5 7 12 3.5 15.5 7",
				strokeWidth: "2.1",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 77,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 75,
			columnNumber: 9
		}, void 0);
		case "plane_letter": return /* @__PURE__ */ (0, H.jsxDEV)("span", {
			className: "text-[11px] font-bold leading-none",
			"aria-hidden": "true",
			children: n
		}, void 0, !1, {
			fileName: U,
			lineNumber: 84,
			columnNumber: 9
		}, void 0);
		case "split_diamond": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("polygon", {
				points: "12,3.5 20,12 12,20.5 4,12",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 91,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("line", {
				x1: "12",
				y1: "3.5",
				x2: "12",
				y2: "20.5",
				strokeWidth: "1.7"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 92,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 90,
			columnNumber: 9
		}, void 0);
		case "prism": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("polygon", {
				points: "12,4 20.5,18.5 3.5,18.5",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 98,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("line", {
				x1: "12",
				y1: "4",
				x2: "12",
				y2: "18.5",
				strokeWidth: "1.5"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 99,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 97,
			columnNumber: 9
		}, void 0);
		case "eclipse": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "9.5",
				cy: "12",
				r: "5.5",
				strokeWidth: "2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 105,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "14.5",
				cy: "12",
				r: "5.5",
				strokeWidth: "2",
				strokeDasharray: "3 2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 106,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 104,
			columnNumber: 9
		}, void 0);
		case "clone_ring": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "9.5",
				cy: "12",
				r: "4.5",
				strokeWidth: "2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 114,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "15",
				cy: "12",
				r: "4.5",
				strokeWidth: "1.8",
				strokeDasharray: "2.5 2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 115,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 113,
			columnNumber: 9
		}, void 0);
		case "ghost_dot": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("path", {
					d: "M6.5 18V11a5.5 5.5 0 0 1 11 0v7l-2.75-2-2.75 2-2.75-2L6.5 18z",
					strokeWidth: "2",
					strokeLinejoin: "round"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 121,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "10",
					cy: "10.5",
					r: "1",
					fill: "currentColor",
					stroke: "none"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 122,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "14",
					cy: "10.5",
					r: "1",
					fill: "currentColor",
					stroke: "none"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 123,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 120,
			columnNumber: 9
		}, void 0);
		case "ribbon": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M4 15c3.5-6 6.5-6 8 0s4.5 6 8 0",
				strokeWidth: "2.1",
				strokeLinecap: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 129,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "18.5",
				cy: "10.5",
				r: "2.2",
				fill: "currentColor",
				stroke: "none"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 130,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 128,
			columnNumber: 9
		}, void 0);
		case "echo_wave": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "12",
					cy: "12",
					r: "2.6",
					fill: "currentColor",
					stroke: "none"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 136,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "12",
					cy: "12",
					r: "6",
					strokeWidth: "1.7"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 137,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "12",
					cy: "12",
					r: "9",
					strokeWidth: "1.4",
					strokeDasharray: "3 2.5"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 138,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 135,
			columnNumber: 9
		}, void 0);
		case "ink_ledge": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("rect", {
				x: "4",
				y: "13.5",
				width: "16",
				height: "4.5",
				rx: "1.5",
				strokeWidth: "2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 146,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "12",
				cy: "7.5",
				r: "2.8",
				fill: "currentColor",
				stroke: "none"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 147,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 145,
			columnNumber: 9
		}, void 0);
		case "droplet": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M12 3.5C8.5 8.2 6.5 11.4 6.5 14.3a5.5 5.5 0 0 0 11 0c0-2.9-2-6.1-5.5-10.8z",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 153,
				columnNumber: 11
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 152,
			columnNumber: 9
		}, void 0);
		case "brush": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M15.5 4.5l4 4L9.5 18.5l-5 1 1-5 10-10z",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 159,
				columnNumber: 11
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 158,
			columnNumber: 9
		}, void 0);
		case "slab": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("rect", {
				x: "4.5",
				y: "9",
				width: "15",
				height: "6",
				rx: "2",
				fill: "currentColor",
				opacity: "0.25",
				stroke: "none"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 165,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("rect", {
				x: "4.5",
				y: "9",
				width: "15",
				height: "6",
				rx: "2",
				strokeWidth: "2"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 166,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 164,
			columnNumber: 9
		}, void 0);
		case "speech": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M5 6.5h14v9.5H10l-4 3.5V16H5V6.5z",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 174,
				columnNumber: 11
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 173,
			columnNumber: 9
		}, void 0);
		case "wave": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("circle", {
					cx: "9",
					cy: "13",
					r: "3",
					strokeWidth: "2"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 180,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("path", {
					d: "M14.5 9.5a4.5 4.5 0 0 1 0 7",
					strokeWidth: "2",
					strokeLinecap: "round"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 181,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("path", {
					d: "M17.5 7a8 8 0 0 1 0 12",
					strokeWidth: "2",
					strokeLinecap: "round"
				}, void 0, !1, {
					fileName: U,
					lineNumber: 182,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 179,
			columnNumber: 9
		}, void 0);
		case "beacon_chat": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, H.jsxDEV)("polygon", {
				points: "12,4 14.4,9.2 20,10 15.8,13.9 16.9,19.5 12,16.7 7.1,19.5 8.2,13.9 4,10 9.6,9.2",
				strokeWidth: "1.9",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 188,
				columnNumber: 11
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 187,
			columnNumber: 9
		}, void 0);
		case "loop_arrow": return /* @__PURE__ */ (0, H.jsxDEV)("span", {
			className: "text-sm font-semibold leading-none",
			"aria-hidden": "true",
			children: "↺"
		}, void 0, !1, {
			fileName: U,
			lineNumber: 195,
			columnNumber: 9
		}, void 0);
		case "undo": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("polyline", {
				points: "9 8 4 12 9 16",
				strokeWidth: "2.1",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 202,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M4 12h11a4.5 4.5 0 1 1 0 9h-2",
				strokeWidth: "2.1",
				strokeLinecap: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 203,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 201,
			columnNumber: 9
		}, void 0);
		case "flag_reset": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("line", {
				x1: "6",
				y1: "4.5",
				x2: "6",
				y2: "20",
				strokeWidth: "2.1",
				strokeLinecap: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 209,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M6 5.5h11l-2.5 3.5L17 12.5H6",
				strokeWidth: "2",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 210,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 208,
			columnNumber: 9
		}, void 0);
		case "bulb": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: /* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M9 18h6M10 21h4M8.5 14.5C7 13.2 6.5 11.4 6.5 9.8a5.5 5.5 0 1 1 11 0c0 1.6-.6 3.4-2 4.7-.5.5-.8 1.1-.9 1.8H9.4c-.1-.7-.4-1.3-.9-1.8z",
				strokeWidth: "1.9",
				strokeLinecap: "round",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 218,
				columnNumber: 11
			}, void 0)
		}, void 0, !1, {
			fileName: U,
			lineNumber: 217,
			columnNumber: 9
		}, void 0);
		case "compass": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "12",
				cy: "12",
				r: "8",
				strokeWidth: "1.9"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 224,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("polygon", {
				points: "15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6",
				strokeWidth: "1.7",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 225,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 223,
			columnNumber: 9
		}, void 0);
		case "eye": return /* @__PURE__ */ (0, H.jsxDEV)("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			className: r,
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("path", {
				d: "M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z",
				strokeWidth: "1.9",
				strokeLinejoin: "round"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 231,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("circle", {
				cx: "12",
				cy: "12",
				r: "2.5",
				fill: "currentColor",
				stroke: "none"
			}, void 0, !1, {
				fileName: U,
				lineNumber: 232,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: U,
			lineNumber: 230,
			columnNumber: 9
		}, void 0);
	}
}, ht = "/app/applet/src/components/LevelTitleCard.tsx", gt = ({ triggerKey: e, eyebrow: t, title: r, description: i, accentColor: o = "#F59E0B", isLightBg: s = !1, durationMs: c = 2800, embedded: l = !1 }) => {
	let [u, d] = a("enter");
	return n(() => {
		d("enter");
		let e = window.setTimeout(() => {
			d("exit");
		}, c), t = window.setTimeout(() => {
			d("hidden");
		}, c + 430);
		return () => {
			window.clearTimeout(e), window.clearTimeout(t);
		};
	}, [e, c]), u === "hidden" ? null : /* @__PURE__ */ (0, H.jsxDEV)("div", {
		"aria-live": "polite",
		className: `pointer-events-none ${l ? "absolute inset-x-0 top-12" : "fixed inset-x-0 top-[max(3.85rem,calc(env(safe-area-inset-top)+3.25rem))] sm:top-16"} z-20 flex justify-center px-3 sm:px-4`,
		children: /* @__PURE__ */ (0, H.jsxDEV)("div", {
			className: `w-[min(340px,86vw)] sm:w-[min(390px,84vw)] rounded-xl border px-3.5 py-2 sm:px-4 sm:py-2.5 text-center ${u === "enter" ? "animate-title-card-enter" : "animate-title-card-exit"} ${s ? "bg-[#F8F4EA]/94 border-slate-900/15 text-slate-900 shadow-md" : "bg-[#090F1D]/92 border-white/15 text-white shadow-xl"}`,
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("p", {
					className: `text-[10px] sm:text-[11px] font-medium tracking-wide truncate ${s ? "text-slate-600" : "text-slate-300"}`,
					children: t
				}, void 0, !1, {
					fileName: ht,
					lineNumber: 67,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("h2", {
					className: `font-display text-base sm:text-lg font-semibold tracking-tight mt-0.5 leading-tight text-balance ${s ? "text-slate-950" : "text-white"}`,
					children: r
				}, void 0, !1, {
					fileName: ht,
					lineNumber: 75,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "my-1.5 flex items-center justify-center gap-2",
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							"aria-hidden": "true",
							className: "h-px w-9 origin-center animate-title-rule",
							style: {
								backgroundColor: o,
								opacity: .7
							}
						}, void 0, !1, {
							fileName: ht,
							lineNumber: 84,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("svg", {
							"aria-hidden": "true",
							width: "8",
							height: "8",
							viewBox: "0 0 10 10",
							className: "shrink-0",
							children: /* @__PURE__ */ (0, H.jsxDEV)("polygon", {
								points: "5,0.5 9.5,5 5,9.5 0.5,5",
								fill: "none",
								stroke: o,
								strokeWidth: "1.4"
							}, void 0, !1, {
								fileName: ht,
								lineNumber: 96,
								columnNumber: 13
							}, void 0)
						}, void 0, !1, {
							fileName: ht,
							lineNumber: 89,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							"aria-hidden": "true",
							className: "h-px w-9 origin-center animate-title-rule",
							style: {
								backgroundColor: o,
								opacity: .7
							}
						}, void 0, !1, {
							fileName: ht,
							lineNumber: 103,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, !0, {
					fileName: ht,
					lineNumber: 83,
					columnNumber: 9
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("p", {
					className: `text-[11px] sm:text-xs leading-snug line-clamp-2 max-w-xs sm:max-w-sm mx-auto ${s ? "text-slate-700" : "text-slate-300"}`,
					children: i
				}, void 0, !1, {
					fileName: ht,
					lineNumber: 110,
					columnNumber: 9
				}, void 0)
			]
		}, void 0, !0, {
			fileName: ht,
			lineNumber: 56,
			columnNumber: 7
		}, void 0)
	}, e, !1, {
		fileName: ht,
		lineNumber: 47,
		columnNumber: 5
	}, void 0);
};
// src/game/leaderboard.ts
function _t(e) {
	let t = Math.max(0, e);
	return `${Math.floor(t / 60).toString().padStart(2, "0")}:${Math.floor(t % 60).toString().padStart(2, "0")}.${Math.floor(t % 1 * 100).toString().padStart(2, "0")}`;
}
// src/components/ReplayOverlay.tsx
var G = "/app/applet/src/components/ReplayOverlay.tsx", vt = [
	.5,
	1,
	2,
	4
], yt = ({ replay: e, rank: t, currentTimeMs: n, durationMs: i, isPlaying: a, speed: o, isLightBg: s, onTogglePlay: c, onSeek: l, onSkip: u, onRestart: d, onChangeSpeed: f, onClose: p }) => {
	let m = r(() => qe.find((t) => t.index === e.chapterIndex) || qe[0], [e.chapterIndex]), h = r(() => {
		let e = /* @__PURE__ */ new Map();
		for (let t of m.collectibles) e.set(t.id, t.kind);
		return e;
	}, [m]), g = r(() => {
		if (i <= 0) return [];
		let t = [];
		for (let n = 0; n < e.events.length; n++) {
			let r = e.events[n], a = Math.max(0, Math.min(100, r.t / i * 100));
			r.type === "death" ? t.push({
				key: `d_${n}`,
				pct: a,
				colorClass: "bg-rose-400",
				label: "Fall"
			}) : r.type === "checkpoint" ? t.push({
				key: `cp_${n}`,
				pct: a,
				colorClass: "bg-emerald-400",
				label: "Checkpoint"
			}) : r.type === "collect" && h.get(r.id) === "lumen" && t.push({
				key: `l_${n}`,
				pct: a,
				colorClass: "bg-amber-300",
				label: "Lumen"
			});
		}
		return t;
	}, [
		e.events,
		i,
		h
	]), _ = i > 0 ? Math.max(0, Math.min(100, n / i * 100)) : 0, v = `${Ye(m)} · ${m.title}`, y = i > 0 && n >= i - 20;
	return /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
		className: "pointer-events-none fixed top-[max(0.75rem,env(safe-area-inset-top))] inset-x-3 sm:inset-x-4 z-30 flex items-center justify-between gap-2",
		children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
			className: `pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 rounded-xl border shadow-xl backdrop-blur-md ${s ? "bg-slate-950/90 border-slate-900/30 text-white" : "bg-[#0D1321]/90 border-white/15 text-white"}`,
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300",
					children: [/* @__PURE__ */ (0, H.jsxDEV)("span", { className: `w-2 h-2 rounded-full ${a ? "bg-rose-400 animate-pulse" : "bg-amber-400"}` }, void 0, !1, {
						fileName: G,
						lineNumber: 111,
						columnNumber: 13
					}, void 0), "Replay"]
				}, void 0, !0, {
					fileName: G,
					lineNumber: 110,
					columnNumber: 11
				}, void 0),
				t !== null && /* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/35 text-[11px] font-mono tabular-nums font-semibold text-amber-200",
					children: ["Rank #", t]
				}, void 0, !0, {
					fileName: G,
					lineNumber: 119,
					columnNumber: 13
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "text-xs sm:text-sm font-medium text-slate-100 truncate max-w-[44vw] sm:max-w-none",
					children: v
				}, void 0, !1, {
					fileName: G,
					lineNumber: 123,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "hidden md:inline-flex items-center gap-2 text-xs text-slate-400 font-mono tabular-nums",
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: "·" }, void 0, !1, {
							fileName: G,
							lineNumber: 127,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "capitalize font-sans",
							children: e.difficulty
						}, void 0, !1, {
							fileName: G,
							lineNumber: 128,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: "·" }, void 0, !1, {
							fileName: G,
							lineNumber: 129,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: [e.deaths, " falls"] }, void 0, !0, {
							fileName: G,
							lineNumber: 130,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: "·" }, void 0, !1, {
							fileName: G,
							lineNumber: 131,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: [e.score, " pts"] }, void 0, !0, {
							fileName: G,
							lineNumber: 132,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, !0, {
					fileName: G,
					lineNumber: 126,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: G,
			lineNumber: 103,
			columnNumber: 9
		}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("button", {
			type: "button",
			onClick: p,
			className: "pointer-events-auto px-3.5 py-2 rounded-xl bg-[#0D1321]/92 hover:bg-[#162036] border border-white/15 text-xs font-semibold text-slate-100 shadow-xl backdrop-blur-md transition-colors whitespace-nowrap shrink-0 cursor-pointer",
			children: "Back to Leaderboard"
		}, void 0, !1, {
			fileName: G,
			lineNumber: 136,
			columnNumber: 9
		}, void 0)]
	}, void 0, !0, {
		fileName: G,
		lineNumber: 102,
		columnNumber: 7
	}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
		className: "fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-30 w-[min(780px,calc(100vw-1.5rem))] rounded-2xl bg-[#0D1321]/92 border border-white/15 px-3.5 sm:px-5 py-3 shadow-2xl backdrop-blur-md",
		children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
			className: "relative h-6 flex items-center",
			children: [
				/* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "absolute inset-x-0 h-1.5 rounded-full bg-white/10 overflow-hidden pointer-events-none",
					children: /* @__PURE__ */ (0, H.jsxDEV)("div", {
						className: "h-full bg-gradient-to-r from-amber-400 via-amber-300 to-sky-400",
						style: { width: `${_}%` }
					}, void 0, !1, {
						fileName: G,
						lineNumber: 150,
						columnNumber: 13
					}, void 0)
				}, void 0, !1, {
					fileName: G,
					lineNumber: 149,
					columnNumber: 11
				}, void 0),
				g.map((e) => /* @__PURE__ */ (0, H.jsxDEV)("span", {
					title: e.label,
					"aria-hidden": "true",
					className: `pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-3 rounded-full ${e.colorClass} opacity-85`,
					style: { left: `${e.pct}%` }
				}, e.key, !1, {
					fileName: G,
					lineNumber: 157,
					columnNumber: 13
				}, void 0)),
				/* @__PURE__ */ (0, H.jsxDEV)("input", {
					type: "range",
					"aria-label": "Replay timeline scrubber",
					min: 0,
					max: Math.max(1, i),
					value: Math.min(i, Math.max(0, Math.round(n))),
					onChange: (e) => l(Number(e.target.value)),
					className: "relative z-10 w-full h-6 opacity-0 cursor-pointer"
				}, void 0, !1, {
					fileName: G,
					lineNumber: 166,
					columnNumber: 11
				}, void 0),
				/* @__PURE__ */ (0, H.jsxDEV)("span", {
					"aria-hidden": "true",
					className: "pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-amber-400 shadow-md",
					style: { left: `${_}%` }
				}, void 0, !1, {
					fileName: G,
					lineNumber: 176,
					columnNumber: 11
				}, void 0)
			]
		}, void 0, !0, {
			fileName: G,
			lineNumber: 148,
			columnNumber: 9
		}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
			className: "mt-1.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3",
			children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "flex items-center gap-1.5 sm:gap-2",
				children: [
					/* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: c,
						className: "px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer",
						children: y ? "Replay" : a ? "Pause" : "Play"
					}, void 0, !1, {
						fileName: G,
						lineNumber: 186,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: () => u(-5e3),
						title: "Back 5 seconds (Left Arrow)",
						className: "px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
						children: "-5s"
					}, void 0, !1, {
						fileName: G,
						lineNumber: 193,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: () => u(5e3),
						title: "Forward 5 seconds (Right Arrow)",
						className: "px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
						children: "+5s"
					}, void 0, !1, {
						fileName: G,
						lineNumber: 201,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: d,
						title: "Restart replay (R)",
						className: "px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
						children: "↺"
					}, void 0, !1, {
						fileName: G,
						lineNumber: 209,
						columnNumber: 13
					}, void 0)
				]
			}, void 0, !0, {
				fileName: G,
				lineNumber: 185,
				columnNumber: 11
			}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "flex items-center gap-2 sm:gap-3",
				children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
					role: "group",
					"aria-label": "Replay playback speed",
					className: "flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10",
					children: vt.map((e) => /* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: () => f(e),
						className: `px-2 py-1 rounded-md text-[11px] font-mono tabular-nums font-semibold transition-colors cursor-pointer ${o === e ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white hover:bg-white/5"}`,
						children: [e, "×"]
					}, e, !0, {
						fileName: G,
						lineNumber: 226,
						columnNumber: 17
					}, void 0))
				}, void 0, !1, {
					fileName: G,
					lineNumber: 220,
					columnNumber: 13
				}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "font-mono tabular-nums text-xs text-slate-200 whitespace-nowrap",
					children: [
						_t(n / 1e3),
						" ",
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "text-slate-500",
							children: "/"
						}, void 0, !1, {
							fileName: G,
							lineNumber: 243,
							columnNumber: 15
						}, void 0),
						" ",
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "text-slate-400",
							children: _t(i / 1e3)
						}, void 0, !1, {
							fileName: G,
							lineNumber: 244,
							columnNumber: 15
						}, void 0)
					]
				}, void 0, !0, {
					fileName: G,
					lineNumber: 241,
					columnNumber: 13
				}, void 0)]
			}, void 0, !0, {
				fileName: G,
				lineNumber: 219,
				columnNumber: 11
			}, void 0)]
		}, void 0, !0, {
			fileName: G,
			lineNumber: 184,
			columnNumber: 9
		}, void 0)]
	}, void 0, !0, {
		fileName: G,
		lineNumber: 146,
		columnNumber: 7
	}, void 0)] }, void 0, !0, {
		fileName: G,
		lineNumber: 100,
		columnNumber: 5
	}, void 0);
}, bt = {
	moveLeft: ["ArrowLeft", "KeyA"],
	moveRight: ["ArrowRight", "KeyD"],
	jump: [
		"Space",
		"ArrowUp",
		"KeyW"
	],
	phase: [
		"ControlLeft",
		"ControlRight",
		"KeyE",
		"KeyJ",
		"KeyZ"
	],
	echo: [
		"KeyC",
		"ShiftLeft",
		"ShiftRight"
	],
	inkCast: ["KeyX", "KeyQ"],
	interact: ["KeyF"],
	retry: ["KeyR"],
	hint: ["KeyH"]
};
function xt() {
	return {
		move: {
			id: "move",
			enabled: !0,
			glyph: "arrows",
			label: "Move",
			showLabel: !1,
			scale: 1,
			opacity: .94,
			shape: "circle",
			accent: "default",
			anchor: "bottom-left",
			dx: 12,
			dy: 14
		},
		retry: {
			id: "retry",
			enabled: !0,
			glyph: "loop_arrow",
			label: "Retry",
			showLabel: !1,
			scale: 1,
			opacity: .92,
			shape: "circle",
			accent: "default",
			anchor: "bottom-left",
			dx: 14,
			dy: 94
		},
		hint: {
			id: "hint",
			enabled: !0,
			glyph: "bulb",
			label: "Hint",
			showLabel: !0,
			scale: 1,
			opacity: .94,
			shape: "circle",
			accent: "default",
			anchor: "bottom-left",
			dx: 66,
			dy: 94
		},
		jump: {
			id: "jump",
			enabled: !0,
			glyph: "arrow_up",
			label: "Jump",
			showLabel: !0,
			scale: 1,
			opacity: .98,
			shape: "circle",
			accent: "default",
			anchor: "bottom-right",
			dx: 12,
			dy: 14
		},
		phase: {
			id: "phase",
			enabled: !0,
			glyph: "plane_letter",
			label: "Phase",
			showLabel: !0,
			scale: 1,
			opacity: .94,
			shape: "circle",
			accent: "default",
			anchor: "bottom-right",
			dx: 22,
			dy: 94
		},
		inkCast: {
			id: "inkCast",
			enabled: !0,
			glyph: "ink_ledge",
			label: "Ink",
			showLabel: !0,
			scale: 1,
			opacity: .94,
			shape: "circle",
			accent: "default",
			anchor: "bottom-right",
			dx: 92,
			dy: 18
		},
		echo: {
			id: "echo",
			enabled: !0,
			glyph: "clone_ring",
			label: "Echo",
			showLabel: !0,
			scale: 1,
			opacity: .94,
			shape: "circle",
			accent: "default",
			anchor: "bottom-right",
			dx: 96,
			dy: 84
		},
		interact: {
			id: "interact",
			enabled: !0,
			glyph: "speech",
			label: "Talk",
			showLabel: !0,
			scale: 1,
			opacity: .96,
			shape: "circle",
			accent: "default",
			anchor: "bottom-right",
			dx: 14,
			dy: 158
		}
	};
}
function St(e) {
	let t = {};
	for (let n of Object.keys(e)) t[n] = { ...e[n] };
	return t;
}
function Ct(e) {
	let t = {};
	for (let n of Object.keys(e)) t[n] = [...e[n]];
	return t;
}
function wt(e) {
	switch (e) {
		case "bottom-left": return "bottom-right";
		case "bottom-right": return "bottom-left";
		case "top-left": return "top-right";
		case "top-right": return "top-left";
	}
}
function Tt() {
	let e = xt(), t = St(e);
	for (let e of Object.keys(t)) t[e].anchor = wt(t[e].anchor);
	let n = St(e);
	for (let e of Object.keys(n)) n[e].scale = e === "move" || e === "jump" ? .88 : .82, n[e].opacity = .76, e !== "jump" && e !== "interact" && (n[e].showLabel = !1), n[e].dx = Math.max(8, Math.round(n[e].dx * .82)), n[e].dy = Math.max(10, Math.round(n[e].dy * .84));
	let r = St(e);
	return r.move = {
		...r.move,
		scale: 1.08,
		dx: 14,
		dy: 14
	}, r.jump = {
		...r.jump,
		scale: 1.12,
		shape: "rounded",
		dx: 16,
		dy: 16
	}, r.phase = {
		...r.phase,
		anchor: "top-right",
		shape: "octagon",
		dx: 14,
		dy: 14
	}, r.echo = {
		...r.echo,
		anchor: "top-right",
		shape: "octagon",
		dx: 76,
		dy: 14
	}, r.inkCast = {
		...r.inkCast,
		anchor: "top-right",
		shape: "octagon",
		dx: 14,
		dy: 74
	}, r.retry = {
		...r.retry,
		anchor: "top-left",
		shape: "rounded",
		dx: 14,
		dy: 14
	}, r.hint = {
		...r.hint,
		anchor: "top-left",
		shape: "rounded",
		dx: 66,
		dy: 14
	}, [
		{
			id: "preset_default",
			name: "Default Ergonomic",
			builtIn: !0,
			visibilityMode: "auto",
			movementStyle: "rocker",
			snapToGrid: !0,
			icons: e,
			keyBindings: Ct(bt)
		},
		{
			id: "preset_lefthanded",
			name: "Left-Handed Mirror",
			builtIn: !0,
			visibilityMode: "auto",
			movementStyle: "rocker",
			snapToGrid: !0,
			icons: t,
			keyBindings: Ct(bt)
		},
		{
			id: "preset_compact",
			name: "Compact Minimal",
			builtIn: !0,
			visibilityMode: "auto",
			movementStyle: "split",
			snapToGrid: !0,
			icons: n,
			keyBindings: Ct(bt)
		},
		{
			id: "preset_claw",
			name: "Four-Corner Arcade",
			builtIn: !0,
			visibilityMode: "auto",
			movementStyle: "split",
			snapToGrid: !0,
			icons: r,
			keyBindings: Ct(bt)
		}
	];
}
function Et() {
	let e = Tt();
	return {
		activeProfileId: e[0].id,
		profiles: e
	};
}
function Dt(e) {
	return e.profiles.find((t) => t.id === e.activeProfileId) ?? e.profiles[0];
}
function Ot(e) {
	switch (e) {
		case "ArrowLeft": return "←";
		case "ArrowRight": return "→";
		case "ArrowUp": return "↑";
		case "ArrowDown": return "↓";
		case "Space": return "Space";
		case "ControlLeft":
		case "ControlRight": return "Ctrl";
		case "ShiftLeft":
		case "ShiftRight": return "Shift";
		case "AltLeft":
		case "AltRight": return "Alt";
		case "Enter": return "Enter";
		case "Backspace": return "Back";
		case "Tab": return "Tab";
		default: return e.startsWith("Key") ? e.slice(3) : e.startsWith("Digit") ? e.slice(5) : e;
	}
}
function kt(e, t = 2) {
	if (!Array.isArray(e)) return "";
	let n = /* @__PURE__ */ new Set(), r = [];
	for (let i of e) {
		let e = Ot(i);
		if (!n.has(e) && (n.add(e), r.push(e), r.length >= t)) break;
	}
	return r.join(" / ");
}
function At(e) {
	switch (e) {
		case "rounded": return "rounded-2xl";
		case "octagon": return "rounded-xl rotate-0";
		default: return "rounded-full";
	}
}
function jt(e, t, n) {
	if (n?.depleted) return "bg-slate-900/75 text-slate-500 border-white/15";
	if (e === "amber") return n?.active ? "bg-amber-400 text-slate-950 border-amber-100" : "bg-amber-500 text-slate-950 border-amber-200/80";
	if (e === "sky") return n?.active ? "bg-sky-400 text-slate-950 border-sky-100" : "bg-sky-950/90 text-sky-200 border-sky-400/65";
	if (e === "emerald") return n?.active ? "bg-emerald-400 text-slate-950 border-emerald-100" : "bg-emerald-950/90 text-emerald-200 border-emerald-400/65";
	if (e === "rose") return n?.active ? "bg-rose-400 text-slate-950 border-rose-100" : "bg-rose-950/90 text-rose-200 border-rose-400/65";
	if (e === "violet") return n?.active ? "bg-violet-400 text-slate-950 border-violet-100" : "bg-violet-950/90 text-violet-200 border-violet-400/65";
	if (e === "slate") return n?.active ? "bg-slate-200 text-slate-950 border-white" : "bg-slate-900/90 text-slate-100 border-white/25";
	switch (t) {
		case "jump": return "bg-amber-500 active:bg-amber-400 text-slate-950 border-2 border-amber-200/75";
		case "phase": return n?.altPlane ? "bg-orange-950/90 text-orange-200 border-orange-400/60" : "bg-sky-950/90 text-sky-200 border-sky-400/60";
		case "echo": return n?.active ? "bg-cyan-500 text-slate-950 border-cyan-200" : "bg-cyan-950/90 text-cyan-200 border-cyan-400/60";
		case "inkCast": return "bg-emerald-950/90 text-emerald-200 border-emerald-400/60";
		case "interact": return "bg-emerald-500 text-slate-950 border-emerald-200/70";
		case "hint": return n?.active ? "bg-sky-400/90 text-slate-950 border-sky-200" : "bg-slate-900/85 text-amber-200 border-amber-400/50";
		default: return "bg-slate-900/85 text-slate-100 border-white/20";
	}
}
function Mt(e, t) {
	let n = {
		opacity: e.opacity,
		transform: `scale(${e.scale})`
	}, r = t?.topSafePx ?? 64, i = t?.bottomSafeExpr ?? "env(safe-area-inset-bottom, 0px)";
	return e.anchor === "bottom-left" ? (n.left = `${e.dx}px`, n.bottom = `calc(${e.dy}px + ${i})`, n.transformOrigin = "bottom left") : e.anchor === "bottom-right" ? (n.right = `${e.dx}px`, n.bottom = `calc(${e.dy}px + ${i})`, n.transformOrigin = "bottom right") : e.anchor === "top-left" ? (n.left = `${e.dx}px`, n.top = `${r + e.dy}px`, n.transformOrigin = "top left") : (n.right = `${e.dx}px`, n.top = `${r + e.dy}px`, n.transformOrigin = "top right"), n;
}
// src/game/InkBlob.ts
var K = class {
	constructor(e, t = 1) {
		this.lungePhase = "patrol", this.lungeTimer = 0, this.lungeCooldown = 0, this.lungeDir = 1, this.turnWarnIntensity = 0, this.turnAfterglow = 0, this.agitationPhase = "none", this.agitationTimer = 0, this.agitationProbeTimer = .25, this.def = e, this.kind = e.kind ?? "ink_blob", this.radius = e.radius ?? (this.kind === "void_sentinel" ? 14 : 13), this.loop = !!e.loop, this.path = e.path && e.path.length >= 2 ? e.path.map((e) => ({
			x: e.x,
			y: e.y
		})) : [{
			x: e.minX,
			y: e.y
		}, {
			x: e.maxX,
			y: e.y
		}];
		let n = this.path[0], r = this.path[1], i = Math.hypot(r.x - n.x, r.y - n.y), a = .5;
		i > .001 && Math.abs(r.x - n.x) > .001 && (a = Math.max(0, Math.min(1, (e.x - n.x) / (r.x - n.x)))), this.initialSegmentIndex = 0, this.initialSegmentProgress = a, this.initialStepSign = t, this.segmentIndex = this.initialSegmentIndex, this.segmentProgress = this.initialSegmentProgress, this.stepSign = this.initialStepSign, this.x = e.x, this.y = e.y, this.dir = t, this.alive = !0, this.syncCoordinates();
	}
	get centerY() {
		return this.y - this.radius;
	}
	reset() {
		this.segmentIndex = this.initialSegmentIndex, this.segmentProgress = this.initialSegmentProgress, this.stepSign = this.initialStepSign, this.dir = this.initialStepSign, this.alive = !0, this.lungePhase = "patrol", this.lungeTimer = 0, this.lungeCooldown = 0, this.turnWarnIntensity = 0, this.turnAfterglow = 0, this.agitationPhase = "none", this.agitationTimer = 0, this.agitationProbeTimer = .25, this.syncCoordinates();
	}
	update(e, t, n = 1, r, i) {
		if (!this.alive || this.path.length < 2) return;
		let a = ut(t), o = e * Math.max(0, n);
		if (this.kind === "rift_stalker") {
			if (this.lungeCooldown > 0 && (this.lungeCooldown = Math.max(0, this.lungeCooldown - o)), this.lungePhase === "telegraph") {
				this.lungeTimer -= o, this.dir = this.lungeDir, this.lungeTimer <= 0 && (this.lungePhase = "lunge", this.lungeTimer = .42);
				return;
			}
			if (this.lungePhase === "lunge") {
				this.lungeTimer -= o;
				let e = (this.def.dashSpeed ?? this.def.speed * 1.9) * a.enemyPatrolSpeedScale, t = Math.max(this.def.minX, Math.min(this.def.maxX, this.x + this.lungeDir * e * o));
				this.x = t, this.dir = this.lungeDir;
				let n = Math.max(1, this.def.maxX - this.def.minX);
				if (this.path.length === 2) {
					let e = this.path[0], t = this.path[1].x >= e.x ? 1 : -1;
					this.segmentIndex = 0, this.segmentProgress = Math.max(0, Math.min(1, t > 0 ? (this.x - e.x) / n : (e.x - this.x) / n)), this.stepSign = this.lungeDir * t;
				}
				(this.lungeTimer <= 0 || this.x <= this.def.minX + 1 || this.x >= this.def.maxX - 1) && (this.lungePhase = "recover", this.lungeTimer = .52, this.lungeCooldown = 1.45);
				return;
			}
			if (this.lungePhase === "recover") {
				this.lungeTimer -= o, this.lungeTimer <= 0 && (this.lungePhase = "patrol");
				return;
			}
			if (this.lungeCooldown <= 0 && r !== void 0 && i !== void 0 && Math.abs(r - this.x) < 185 && Math.abs(i - this.centerY) < 56 && r >= this.def.minX - 24 && r <= this.def.maxX + 24) {
				this.lungeDir = r >= this.x ? 1 : -1, this.dir = this.lungeDir, this.lungePhase = "telegraph", this.lungeTimer = .32;
				return;
			}
		}
		this.turnAfterglow > 0 && (this.turnAfterglow = Math.max(0, this.turnAfterglow - o));
		let s = 1;
		if (this.kind === "ink_blob") {
			let e = r !== void 0 && i !== void 0 && Math.abs(r - this.x) < 160 && Math.abs(i - this.centerY) < 56 && r >= this.def.minX - 28 && r <= this.def.maxX + 28;
			if (this.agitationPhase === "jitter") this.agitationTimer -= o, r !== void 0 && this.steerTowardX(r), s = Math.sin(this.agitationTimer * 36) > 0 ? .55 : .1, this.agitationTimer <= 0 && (e && Math.random() < .6 ? (this.agitationPhase = "dash", this.agitationTimer = .28 + Math.random() * .12) : (this.agitationPhase = "cooldown", this.agitationTimer = 1.2 + Math.random() * .8));
			else if (this.agitationPhase === "dash") this.agitationTimer -= o, s = 1.9, this.agitationTimer <= 0 && (this.agitationPhase = "cooldown", this.agitationTimer = 1.55 + Math.random() * 1.05);
			else if (this.agitationPhase === "cooldown") this.agitationTimer -= o, this.agitationTimer <= 0 && (this.agitationPhase = "none", this.agitationProbeTimer = .22);
			else if (e && (this.agitationProbeTimer -= o, this.agitationProbeTimer <= 0)) {
				this.agitationProbeTimer = .34 + Math.random() * .34;
				let e = Math.random();
				e < .38 ? (this.steerTowardX(r), this.agitationPhase = "jitter", this.agitationTimer = .3 + Math.random() * .14) : e < .7 && (this.steerTowardX(r), this.agitationPhase = "dash", this.agitationTimer = .28 + Math.random() * .12);
			}
		}
		let c = this.def.speed * a.enemyPatrolSpeedScale * s * o, l = this.path.length - 1, u = 0;
		for (; c > 0 && u < 8;) {
			u += 1;
			let e = this.path[this.segmentIndex], t = this.path[(this.segmentIndex + 1) % this.path.length], n = Math.max(1, Math.hypot(t.x - e.x, t.y - e.y)), r = c / n;
			if (this.stepSign > 0) {
				let e = this.segmentProgress + r;
				if (e <= 1) this.segmentProgress = e, c = 0;
				else {
					let e = (1 - this.segmentProgress) * n;
					c = Math.max(0, c - e), this.loop ? (this.segmentIndex = (this.segmentIndex + 1) % this.path.length, this.segmentProgress = 0) : this.segmentIndex < l - 1 ? (this.segmentIndex += 1, this.segmentProgress = 0) : (this.segmentProgress = 1, this.stepSign = -1, this.turnAfterglow = .1);
				}
			} else {
				let e = this.segmentProgress - r;
				if (e >= 0) this.segmentProgress = e, c = 0;
				else {
					let e = this.segmentProgress * n;
					c = Math.max(0, c - e), this.loop ? (this.segmentIndex = (this.segmentIndex - 1 + this.path.length) % this.path.length, this.segmentProgress = 1) : this.segmentIndex > 0 ? (--this.segmentIndex, this.segmentProgress = 1) : (this.segmentProgress = 0, this.stepSign = 1, this.turnAfterglow = .1);
				}
			}
		}
		this.syncCoordinates(), this.turnWarnIntensity = this.computeTurnWarning(this.def.speed * a.enemyPatrolSpeedScale);
	}
	steerTowardX(e) {
		if (this.path.length < 2) return;
		let t = this.path[this.segmentIndex], n = this.path[(this.segmentIndex + 1) % this.path.length].x - t.x, r = e >= this.x ? 1 : -1;
		Math.abs(n) > .5 && (this.stepSign = n * r >= 0 ? 1 : -1), this.dir = r;
	}
	computeTurnWarning(e) {
		if (this.loop || this.path.length < 2 || this.lungePhase !== "patrol") return 0;
		let t = Infinity;
		if (this.stepSign > 0 && this.segmentIndex === this.path.length - 2) {
			let e = this.path[this.segmentIndex], n = this.path[this.segmentIndex + 1], r = Math.max(1, Math.hypot(n.x - e.x, n.y - e.y));
			t = (1 - this.segmentProgress) * r;
		} else if (this.stepSign < 0 && this.segmentIndex === 0) {
			let e = this.path[0], n = this.path[1], r = Math.max(1, Math.hypot(n.x - e.x, n.y - e.y));
			t = this.segmentProgress * r;
		}
		let n = Math.max(16, Math.min(32, e * .4)), r = t < n ? Math.max(0, Math.min(1, 1 - t / n)) : 0, i = this.turnAfterglow > 0 ? this.turnAfterglow / .1 * .45 : 0;
		return Math.max(r, i);
	}
	syncCoordinates() {
		let e = this.path[this.segmentIndex], t = this.path[(this.segmentIndex + 1) % this.path.length], n = this.x;
		this.x = e.x + (t.x - e.x) * this.segmentProgress, this.y = e.y + (t.y - e.y) * this.segmentProgress;
		let r = (t.x - e.x) * this.stepSign;
		Math.abs(r) > .01 ? this.dir = r >= 0 ? 1 : -1 : Math.abs(this.x - n) > .01 && (this.dir = this.x >= n ? 1 : -1);
	}
	overlapsDot(e, t, n) {
		return this.alive ? Math.hypot(e - this.x, t - this.centerY) < n + this.radius - 2 : !1;
	}
	canBeStompedBy(e, t, n) {
		return this.alive ? n > 25 && (e <= this.centerY + 4 || t < this.centerY - 1) : !1;
	}
	canBeStompedAlong(e, t, n, r, i, a, o, s) {
		if (!this.alive) return !1;
		if (o === 0 && s === 1) return this.canBeStompedBy(t, r, a);
		if (i * o + a * s <= 25) return !1;
		let c = (e - this.x) * o + (t - this.centerY) * s, l = (n - this.x) * o + (r - this.centerY) * s;
		return c <= 4 || l < -1;
	}
	render(e, t, n, r, i = !1) {
		if (!this.alive) return;
		let a = ut(r), o = this.radius;
		if (this.kind === "void_sentinel") {
			let r = Math.sin(t * (i ? 1.8 : 4.2) + this.def.x * .03) * 3.5, s = this.x, c = this.centerY + r;
			e.save(), e.translate(s, c), i && (e.save(), e.strokeStyle = "rgba(129, 140, 248, 0.8)", e.lineWidth = 1.6, e.setLineDash([4, 4]), e.beginPath(), e.arc(0, 0, o + 8, 0, Math.PI * 2), e.stroke(), e.restore()), e.save(), e.rotate(t * (i ? .65 : 1.9));
			let l = o + 6.5;
			for (let t = 0; t < 4; t++) {
				let n = t * Math.PI / 2;
				e.save(), e.rotate(n), e.fillStyle = t % 2 == 0 ? "#22D3EE" : "#E879F9", e.beginPath(), e.moveTo(l + 4, 0), e.lineTo(l - 1, -2.6), e.lineTo(l - 1, 2.6), e.closePath(), e.fill(), e.restore();
			}
			e.restore(), a.inkEnemiesKillable || (e.strokeStyle = n.hazardColor, e.lineWidth = 1.5, e.beginPath(), e.arc(0, 0, o + 4, Math.PI * 1.15, Math.PI * 1.85), e.stroke()), e.fillStyle = "#090F1F", e.strokeStyle = i ? "#818CF8" : "#22D3EE", e.lineWidth = 1.8, e.beginPath(), e.moveTo(0, -o), e.lineTo(o * .92, 0), e.lineTo(0, o), e.lineTo(-o * .92, 0), e.closePath(), e.fill(), e.stroke(), e.fillStyle = "#E879F9", e.beginPath(), e.arc(this.dir * 1.6, 0, 4.4, 0, Math.PI * 2), e.fill(), e.fillStyle = "#FFFFFF", e.beginPath(), e.arc(this.dir * 2.2, -.5, 1.8, 0, Math.PI * 2), e.fill(), e.restore();
			return;
		}
		if (this.kind === "rift_stalker") {
			let t = this.lungePhase === "telegraph", n = this.lungePhase === "lunge", r = t ? (Math.random() - .5) * 3.5 : 0, a = this.x + r, s = this.centerY;
			e.save(), e.translate(a, s), i && (e.save(), e.strokeStyle = "rgba(129, 140, 248, 0.78)", e.lineWidth = 1.6, e.setLineDash([4, 4]), e.beginPath(), e.arc(0, 0, o + 7, 0, Math.PI * 2), e.stroke(), e.restore()), (t || n) && (e.strokeStyle = t ? "#FBBF24" : "#FB7185", e.lineWidth = 2, e.globalAlpha = t ? .9 : .72, e.beginPath(), e.arc(0, 0, o + (t ? 5.5 : 3.5), 0, Math.PI * 2), e.stroke(), e.globalAlpha = 1), e.fillStyle = "rgba(2, 6, 23, 0.34)", e.beginPath(), e.ellipse(0, o, o * 1.08, 3.2, 0, 0, Math.PI * 2), e.fill(), e.scale(this.dir, 1), e.fillStyle = "#14091B", e.strokeStyle = t ? "#FBBF24" : i ? "#818CF8" : "#FB7185", e.lineWidth = 1.8, e.beginPath(), e.moveTo(-o - 2, o - 1), e.lineTo(-o + 3, -o * .45), e.lineTo(-o * .3, -o * 1.18), e.lineTo(o * .15, -o * .65), e.lineTo(o * .55, -o * 1.15), e.lineTo(o + 3, 1), e.lineTo(o * .7, o - 1), e.closePath(), e.fill(), e.stroke(), e.fillStyle = t ? "#FEF08A" : "#FB7185", e.beginPath(), e.moveTo(2, -3.5), e.lineTo(o - 1.5, -1), e.lineTo(2, 1.5), e.closePath(), e.fill(), e.restore();
			return;
		}
		let s = this.agitationPhase === "jitter", c = this.agitationPhase === "dash", l = this.turnWarnIntensity, u = l > .01 ? .5 + .5 * Math.sin(t * 40 + this.def.x * .1) : 0, d = Math.sin(t * (i ? 2.4 : s ? 26 : 7.5) * a.enemyPatrolSpeedScale + this.def.x * .05), f = c ? 1.24 : 1 + d * (s ? .1 : .07) + l * .06, p = c ? .84 : 1 - d * (s ? .09 : .07) - l * .05, m = s ? Math.sin(t * 76 + this.def.x * .1) * 2.6 : 0, h = this.x + m, g = this.centerY + Math.abs(d) * 1.4;
		if (e.save(), e.translate(h, g), i && (e.save(), e.strokeStyle = "rgba(129, 140, 248, 0.78)", e.lineWidth = 1.6, e.setLineDash([4, 4]), e.beginPath(), e.arc(0, 1, o + 6, 0, Math.PI * 2), e.stroke(), e.restore()), s) e.save(), e.strokeStyle = n.accent, e.globalAlpha = .65 + .25 * Math.sin(t * 48), e.lineWidth = 1.4, e.setLineDash([3, 3]), e.beginPath(), e.arc(0, 0, o + 5.2, 0, Math.PI * 2), e.stroke(), e.restore();
		else if (c) {
			let t = e.createLinearGradient(-this.dir * (o * 2.4), 0, 0, 0);
			t.addColorStop(0, "rgba(244, 63, 94, 0)"), t.addColorStop(1, "rgba(244, 63, 94, 0.48)"), e.save(), e.fillStyle = t, e.beginPath(), e.moveTo(0, -o * .55), e.lineTo(-this.dir * (o * 2.4), 0), e.lineTo(0, o * .65), e.closePath(), e.fill(), e.restore();
		}
		if (l > .01) {
			e.save(), e.globalAlpha = l * (.28 + .56 * u), e.strokeStyle = n.accent, e.lineWidth = 1.4;
			let t = this.dir > 0 ? 0 : Math.PI;
			e.beginPath(), e.arc(0, 0, o + 5, t - .65, t + .65), e.stroke(), e.restore();
		}
		e.fillStyle = "rgba(2, 6, 23, 0.28)", e.beginPath(), e.ellipse(0, o - Math.abs(d) * 1.4, o * .92 * f, 3.2, 0, 0, Math.PI * 2), e.fill(), e.fillStyle = n.isLightBg ? "#1E293B" : "#090D16", e.globalAlpha = .52, e.beginPath(), e.arc(-this.dir * (o + 3.5), o * .45, 2.8, 0, Math.PI * 2), e.fill(), e.globalAlpha = 1, e.scale(f, p);
		let _ = l > .01 ? 1 - l * .24 * u : 1, v = i ? "#818CF8" : s ? "#FBBF24" : c ? "#FB7185" : l > .01 && u > .58 ? n.accent : n.hazardColor;
		if (e.strokeStyle = v, e.lineWidth = c ? 2 : 1.6, e.globalAlpha = l > .01 ? .55 + .42 * u : .72, e.beginPath(), e.arc(0, 0, o + 2.5, Math.PI, 0), e.stroke(), e.globalAlpha = _, !a.inkEnemiesKillable) {
			e.fillStyle = v;
			let t = [
				-Math.PI * .72,
				-Math.PI * .5,
				-Math.PI * .28
			];
			for (let n of t) {
				let t = Math.cos(n - .18) * (o - .5), r = Math.sin(n - .18) * (o - .5), i = Math.cos(n) * (o + 5.2), a = Math.sin(n) * (o + 5.2), s = Math.cos(n + .18) * (o - .5), c = Math.sin(n + .18) * (o - .5);
				e.beginPath(), e.moveTo(t, r), e.lineTo(i, a), e.lineTo(s, c), e.closePath(), e.fill();
			}
		}
		e.fillStyle = n.isLightBg ? "#0F172A" : "#090D16", e.beginPath(), e.arc(0, 1, o, Math.PI, 0), e.lineTo(o, o - 1), e.quadraticCurveTo(o * .45, o + 1.5, 0, o - .5), e.quadraticCurveTo(-o * .45, o + 1.5, -o, o - 1), e.closePath(), e.fill(), e.strokeStyle = v, e.lineWidth = 1.5, e.stroke(), a.inkEnemiesKillable && (e.strokeStyle = "rgba(248, 250, 252, 0.35)", e.lineWidth = 1.3, e.beginPath(), e.arc(0, 1, o - 3, Math.PI * 1.25, Math.PI * 1.75), e.stroke()), e.globalAlpha = 1;
		let y = this.dir * 3.4;
		e.fillStyle = c ? "#FB7185" : s || l > .01 && u > .55 ? "#FEF08A" : "#F8FAFC", e.beginPath(), e.arc(y - 3.6, -1.5, c || s ? 2.4 : 2.2, 0, Math.PI * 2), e.arc(y + 3.6, -1.5, c || s ? 2.4 : 2.2, 0, Math.PI * 2), e.fill(), e.restore();
	}
}, Nt = "\nattribute vec2 aPosition;\nvarying vec2 vUv;\nvoid main() {\n  vUv = aPosition * 0.5 + 0.5;\n  gl_Position = vec4(aPosition, 0.0, 1.0);\n}\n", Pt = "\nprecision highp float;\n\nvarying vec2 vUv;\n\nuniform sampler2D uSceneTex;\nuniform sampler2D uBgTex;\nuniform float uHasBg;\nuniform vec2 uResolution;\nuniform float uTime;\nuniform vec2 uDotUv;\nuniform vec2 uMonarchUv;\nuniform float uStrength;\nuniform float uWAngle;\nuniform float uReducedMotion;\n\nvec4 sampleComposite(vec2 uv) {\n  vec4 fg = texture2D(uSceneTex, uv);\n  if (uHasBg > 0.5) {\n    vec4 bg = texture2D(uBgTex, uv);\n    return vec4(mix(bg.rgb, fg.rgb, fg.a), 1.0);\n  }\n  return fg;\n}\n\nvoid main() {\n  float s = clamp(uStrength, 0.0, 1.0);\n  if (s <= 0.002) {\n    gl_FragColor = sampleComposite(vUv);\n    return;\n  }\n\n  float aspect = uResolution.x / max(1.0, uResolution.y);\n  float t = uReducedMotion > 0.5 ? 0.0 : uTime;\n\n  vec2 deltaDot = vUv - uDotUv;\n  vec2 pDot = vec2(deltaDot.x * aspect, deltaDot.y);\n  float r = length(pDot);\n  vec2 dirDot = r > 0.0005 ? (pDot / r) : vec2(1.0, 0.0);\n  vec2 perpDot = vec2(-dirDot.y, dirDot.x);\n\n  // Preserve Dot cleanly in the calm eye of the 4D fold\n  float eyeMask = smoothstep(0.048, 0.21, r);\n\n  // Rotating orthogonal hyperplane axes centered on Dot\n  float foldRot = uWAngle * 0.72 + t * 0.34;\n  vec2 axisA = vec2(cos(foldRot), sin(foldRot));\n  vec2 axisB = vec2(-axisA.y, axisA.x);\n  float uA = dot(pDot, axisA);\n  float uB = dot(pDot, axisB);\n\n  // Hyperbolic sheet folding waves converging toward Dot\n  float waveRing = sin(r * 14.0 - t * 2.25 + uWAngle) * exp(-r * 1.95);\n  float creaseWaveA = sin(uA * 8.5 + cos(uB * 4.5 + t * 0.9)) * exp(-abs(uA) * 1.6);\n  float creaseWaveB = cos(uB * 7.5 - sin(uA * 4.0 - t * 0.8)) * exp(-abs(uB) * 1.6);\n\n  // Radial inward/outward spatial fold + subtle 4D torsional shear around Dot\n  float radialPull = (0.046 * waveRing + 0.022 * sin(r * 6.0 - uWAngle) * smoothstep(0.08, 0.48, r)) * eyeMask;\n  float shearTwist = (0.028 * sin(r * 8.5 - t * 1.65 + uWAngle * 0.5) * exp(-r * 1.3)) * eyeMask;\n  vec2 planeFold = (axisA * (0.021 * creaseWaveA) + axisB * (0.017 * creaseWaveB)) * eyeMask;\n\n  // Secondary harmonic ripple anchored at the 4D Monarch's position\n  vec2 deltaMon = vUv - uMonarchUv;\n  vec2 pMon = vec2(deltaMon.x * aspect, deltaMon.y);\n  float rMon = length(pMon);\n  vec2 dirMon = rMon > 0.0005 ? (pMon / rMon) : vec2(0.0, 1.0);\n  float monWave = sin(rMon * 11.0 - t * 2.6) * exp(-rMon * 2.2) * 0.016 * eyeMask;\n\n  vec2 totalOffset = (dirDot * (-radialPull) + perpDot * shearTwist + planeFold + dirMon * monWave) * s;\n  vec2 uvOffset = vec2(totalOffset.x / aspect, totalOffset.y);\n  vec2 foldedUv = clamp(vUv + uvOffset, vec2(0.001), vec2(0.999));\n\n  // Subtle 4D chromatic edge separation along fold shear\n  vec2 chromaShift = uvOffset * (0.24 * s);\n  vec4 baseSample = sampleComposite(foldedUv);\n  float rChan = sampleComposite(clamp(foldedUv + chromaShift, vec2(0.001), vec2(0.999))).r;\n  float bChan = sampleComposite(clamp(foldedUv - chromaShift, vec2(0.001), vec2(0.999))).b;\n  vec3 color = vec3(\n    mix(baseSample.r, rChan, 0.65 * s),\n    baseSample.g,\n    mix(baseSample.b, bChan, 0.65 * s)\n  );\n\n  // Faint luminous hyperplane crease highlights folding around Dot\n  float foldCrease = pow(clamp(abs(sin(r * 14.0 - t * 2.25 + uWAngle)), 0.0, 1.0), 6.0) * exp(-r * 1.85) * eyeMask;\n  float axisSeam = pow(clamp(1.0 - abs(sin(uA * 4.2 + uWAngle * 0.5)) * 2.4, 0.0, 1.0), 2.5) * exp(-r * 1.35) * eyeMask;\n  vec3 seamTint = mix(vec3(0.22, 0.74, 0.97), vec3(0.91, 0.47, 0.98), 0.5 + 0.5 * sin(uA * 3.0 + t));\n  color += seamTint * (foldCrease * 0.22 + axisSeam * 0.14) * s;\n\n  gl_FragColor = vec4(clamp(color, 0.0, 1.0), baseSample.a);\n}\n";
function Ft(e, t, n) {
	let r = e.createShader(t);
	return r ? (e.shaderSource(r, n), e.compileShader(r), e.getShaderParameter(r, e.COMPILE_STATUS) ? r : (e.deleteShader(r), null)) : null;
}
function It(e) {
	let t = e.createTexture();
	return t ? (e.bindTexture(e.TEXTURE_2D, t), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_S, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_WRAP_T, e.CLAMP_TO_EDGE), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MIN_FILTER, e.LINEAR), e.texParameteri(e.TEXTURE_2D, e.TEXTURE_MAG_FILTER, e.LINEAR), t) : null;
}
function Lt(e) {
	let t = e.getContext("webgl2", {
		alpha: !0,
		antialias: !1,
		depth: !1,
		stencil: !1,
		powerPreference: "high-performance"
	}) ?? e.getContext("webgl", {
		alpha: !0,
		antialias: !1,
		depth: !1,
		stencil: !1,
		powerPreference: "high-performance"
	});
	if (!t) return {
		active: !1,
		resize: () => {},
		render: () => !1,
		dispose: () => {}
	};
	let n = Ft(t, t.VERTEX_SHADER, Nt), r = Ft(t, t.FRAGMENT_SHADER, Pt);
	if (!n || !r) return n && t.deleteShader(n), r && t.deleteShader(r), {
		active: !1,
		resize: () => {},
		render: () => !1,
		dispose: () => {}
	};
	let i = t.createProgram();
	if (!i) return t.deleteShader(n), t.deleteShader(r), {
		active: !1,
		resize: () => {},
		render: () => !1,
		dispose: () => {}
	};
	if (t.attachShader(i, n), t.attachShader(i, r), t.linkProgram(i), !t.getProgramParameter(i, t.LINK_STATUS)) return t.deleteProgram(i), t.deleteShader(n), t.deleteShader(r), {
		active: !1,
		resize: () => {},
		render: () => !1,
		dispose: () => {}
	};
	let a = t.getAttribLocation(i, "aPosition"), o = t.createBuffer();
	t.bindBuffer(t.ARRAY_BUFFER, o), t.bufferData(t.ARRAY_BUFFER, new Float32Array([
		-1,
		-1,
		1,
		-1,
		-1,
		1,
		1,
		1
	]), t.STATIC_DRAW);
	let s = It(t), c = It(t), l = t.getUniformLocation(i, "uSceneTex"), u = t.getUniformLocation(i, "uBgTex"), d = t.getUniformLocation(i, "uHasBg"), f = t.getUniformLocation(i, "uResolution"), p = t.getUniformLocation(i, "uTime"), m = t.getUniformLocation(i, "uDotUv"), h = t.getUniformLocation(i, "uMonarchUv"), g = t.getUniformLocation(i, "uStrength"), _ = t.getUniformLocation(i, "uWAngle"), v = t.getUniformLocation(i, "uReducedMotion"), y = !1, b = !1, x = (e) => {
		e.preventDefault(), y = !0;
	}, S = () => {
		y = !1;
	};
	return e.addEventListener("webglcontextlost", x), e.addEventListener("webglcontextrestored", S), {
		active: !0,
		resize: (n, r, i) => {
			if (b) return;
			let a = Math.min(i, 2), o = Math.max(1, Math.floor(n * a)), s = Math.max(1, Math.floor(r * a));
			(e.width !== o || e.height !== s) && (e.width = o, e.height = s), t.viewport(0, 0, o, s);
		},
		render: ({ sceneCanvas: n, bgCanvas: r = null, timeSec: x, dotUvX: S, dotUvY: C, monarchUvX: w, monarchUvY: T, strength: E, wAngle: D = 0, reducedMotion: ee = !1 }) => {
			if (b || y || t.isContextLost() || !s || n.width === 0 || n.height === 0) return !1;
			t.useProgram(i), t.bindBuffer(t.ARRAY_BUFFER, o), t.enableVertexAttribArray(a), t.vertexAttribPointer(a, 2, t.FLOAT, !1, 0, 0), t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL, 1), t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, s), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, n), t.uniform1i(l, 0);
			let te = !!(r && r.width > 0 && r.height > 0 && c);
			return te && r && c && (t.activeTexture(t.TEXTURE1), t.bindTexture(t.TEXTURE_2D, c), t.texImage2D(t.TEXTURE_2D, 0, t.RGBA, t.RGBA, t.UNSIGNED_BYTE, r), t.uniform1i(u, 1)), t.uniform1f(d, +!!te), t.uniform2f(f, e.width, e.height), t.uniform1f(p, x), t.uniform2f(m, Math.max(.05, Math.min(.95, S)), Math.max(.05, Math.min(.95, C))), t.uniform2f(h, Math.max(.05, Math.min(.95, w)), Math.max(.05, Math.min(.95, T))), t.uniform1f(g, Math.max(0, Math.min(1, E))), t.uniform1f(_, D), t.uniform1f(v, +!!ee), t.drawArrays(t.TRIANGLE_STRIP, 0, 4), !0;
		},
		dispose: () => {
			b || (b = !0, e.removeEventListener("webglcontextlost", x), e.removeEventListener("webglcontextrestored", S), s && t.deleteTexture(s), c && t.deleteTexture(c), o && t.deleteBuffer(o), t.deleteProgram(i), t.deleteShader(n), t.deleteShader(r));
		}
	};
}
// src/game/inkShaderBackground.ts
function Rt(e) {
	return Math.max(0, Math.min(1, e));
}
function zt(e) {
	let t = e.replace("#", "").trim();
	if (t.length === 3) return [
		parseInt(t[0] + t[0], 16) / 255,
		parseInt(t[1] + t[1], 16) / 255,
		parseInt(t[2] + t[2], 16) / 255
	];
	if (t.length >= 6) {
		let e = parseInt(t.slice(0, 2), 16) / 255, n = parseInt(t.slice(2, 4), 16) / 255, r = parseInt(t.slice(4, 6), 16) / 255;
		if (!Number.isNaN(e) && !Number.isNaN(n) && !Number.isNaN(r)) return [
			e,
			n,
			r
		];
	}
	return [
		.08,
		.12,
		.2
	];
}
function Bt(e, t) {
	let n = .57735026919, r = Math.cos(t), i = Math.sin(t), [a, o, s] = e, c = n * (a + o + s), l = a * r + n * (s - o) * i + n * c * (1 - r), u = o * r + n * (a - s) * i + n * c * (1 - r), d = s * r + n * (o - a) * i + n * c * (1 - r);
	return [
		Rt(l),
		Rt(u),
		Rt(d)
	];
}
function Vt(e, t, n) {
	let r = Rt(n);
	return [
		e[0] + (t[0] - e[0]) * r,
		e[1] + (t[1] - e[1]) * r,
		e[2] + (t[2] - e[2]) * r
	];
}
function Ht(e) {
	return `rgb(${Math.round(Rt(e[0]) * 255)}, ${Math.round(Rt(e[1]) * 255)}, ${Math.round(Rt(e[2]) * 255)})`;
}
function Ut(e, t, n) {
	let r = Rt(t);
	if (e === 1) {
		let e = -.16 + r * .72;
		return n ? e * .36 : e;
	}
	if (e === 2) return -.12 + r * .88;
	if (e === 3) return -.14 + r * 1.05;
	if (e === 4) return -.1 + r * 1.18;
	if (e === 5) {
		let e = -.08 + r * .68;
		return n ? e * .42 : e;
	}
	return -.12 + r * 1.35;
}
function Wt(e, t, n) {
	let r = Rt(n), i = Ut(t, r, e.isLightBg), a = t === 1 ? [
		.96,
		.72,
		.24
	] : t === 2 ? [
		.88,
		.52,
		.96
	] : t === 3 ? [
		.98,
		.76,
		.32
	] : t === 4 ? [
		.45,
		.95,
		.98
	] : t === 5 ? [
		.96,
		.25,
		.37
	] : [
		.68,
		.48,
		.98
	], o = Bt(zt(e.bgTop), i * .85), s = Bt(zt(e.bgBottom), i), c = r * (e.isLightBg ? .14 : .24);
	return {
		topColor: Ht(Vt(o, a, c * .28)),
		bottomColor: Ht(Vt(s, a, c)),
		horizonTint: `rgba(${Math.round(a[0] * 255)}, ${Math.round(a[1] * 255)}, ${Math.round(a[2] * 255)}, ${(r * (e.isLightBg ? .12 : .2)).toFixed(3)})`
	};
}
var Gt = "\nattribute vec2 aPosition;\nvarying vec2 vUv;\nvoid main() {\n  vUv = aPosition * 0.5 + 0.5;\n  gl_Position = vec4(aPosition, 0.0, 1.0);\n}\n", Kt = "\nprecision highp float;\n\nvarying vec2 vUv;\n\nuniform vec2 uResolution;\nuniform float uTime;\nuniform vec2 uScroll;\nuniform float uPhaseMix;\nuniform float uSpeedBoost;\nuniform float uIsLight;\nuniform float uDepthHint;\nuniform float uChapterIdx;\nuniform float uActProgress;\nuniform float uActNumber;\n\nuniform vec3 uBgTop;\nuniform vec3 uBgBottom;\nuniform vec3 uInkPrimary;\nuniform vec3 uInkSecondary;\nuniform vec3 uAccent;\nuniform vec3 uStroke;\n\nvec3 rotateHue(vec3 col, float angle) {\n  const vec3 k = vec3(0.57735026919);\n  float cosA = cos(angle);\n  float sinA = sin(angle);\n  return clamp(\n    col * cosA + cross(k, col) * sinA + k * dot(k, col) * (1.0 - cosA),\n    0.0,\n    1.0\n  );\n}\n\nfloat hash21(vec2 p) {\n  p = fract(p * vec2(123.34, 456.21));\n  p += dot(p, p + 45.32);\n  return fract(p.x * p.y);\n}\n\nfloat noise(vec2 p) {\n  vec2 i = floor(p);\n  vec2 f = fract(p);\n  vec2 u = f * f * (3.0 - 2.0 * f);\n  float a = hash21(i);\n  float b = hash21(i + vec2(1.0, 0.0));\n  float c = hash21(i + vec2(0.0, 1.0));\n  float d = hash21(i + vec2(1.0, 1.0));\n  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);\n}\n\nfloat fbm(vec2 p) {\n  float value = 0.0;\n  float amp = 0.52;\n  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);\n  for (int i = 0; i < 4; i++) {\n    value += amp * noise(p);\n    p = rot * p * 2.04 + vec2(17.1, 31.7);\n    amp *= 0.5;\n  }\n  return value;\n}\n\nvoid main() {\n  float aspect = uResolution.x / max(1.0, uResolution.y);\n  // Flip Y so uv.y = 0 at top, 1 at bottom to match canvas vertical gradient\n  vec2 screenUv = vec2(vUv.x, 1.0 - vUv.y);\n  vec2 p = vec2((vUv.x - 0.5) * aspect, vUv.y - 0.5) * 2.15;\n\n  // Gentle camera parallax + chapter-tuned fluid drift\n  p += vec2(uScroll.x, -uScroll.y);\n\n  float flowSpeed = 0.065 + uSpeedBoost * 0.035;\n  float t = uTime * flowSpeed;\n\n  // Domain-warped fluid currents simulating ink diffusing slowly in water\n  vec2 q = vec2(\n    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.55, -t * 0.32)),\n    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.42, t * 0.48))\n  );\n\n  vec2 warpOffset = vec2(1.7 + uChapterIdx * 0.41, 9.2 - uChapterIdx * 0.27);\n  vec2 r = vec2(\n    fbm(p + 2.35 * q + warpOffset + vec2(t * 0.38, t * 0.24)),\n    fbm(p + 2.35 * q + vec2(8.3, 2.8) + vec2(-t * 0.29, t * 0.41))\n  );\n\n  float inkDensity = fbm(p + 2.65 * r + vec2(t * 0.14, -t * 0.18));\n\n  // Secondary slower bloom for multi-depth diffusion\n  float broadWash = fbm(p * 0.58 - 1.45 * q + vec2(-t * 0.18, t * 0.12));\n\n  // Tendril curl highlight where fluid shear gradients peak\n  float shear = clamp(length(q - r) * 1.15, 0.0, 1.0);\n  float tendril = smoothstep(0.42, 0.86, inkDensity) * smoothstep(0.22, 0.78, shear);\n  float ribbon = pow(clamp(1.0 - abs(inkDensity - 0.54) * 4.4, 0.0, 1.0), 1.85);\n\n  // Gradual hue shift and 3D/4D dimensional horizon luminescence across each Act\n  float actProg = clamp(uActProgress, 0.0, 1.0);\n  float rawHueAngle = uActNumber < 1.5\n    ? (-0.16 + actProg * 0.72)\n    : (uActNumber < 2.5\n      ? (-0.12 + actProg * 0.88)\n      : (uActNumber < 3.5\n        ? (-0.14 + actProg * 1.05)\n        : (uActNumber < 4.5\n          ? (-0.10 + actProg * 1.18)\n          : (uActNumber < 5.5 ? (-0.08 + actProg * 0.68) : (-0.12 + actProg * 1.35)))));\n  float hueAngle = uIsLight > 0.5 ? rawHueAngle * 0.36 : rawHueAngle;\n\n  vec3 shiftedTop = rotateHue(uBgTop, hueAngle * 0.85);\n  vec3 shiftedBottom = rotateHue(uBgBottom, hueAngle);\n  vec3 shiftedInkPrimary = rotateHue(uInkPrimary, hueAngle * 0.75);\n  vec3 shiftedInkSecondary = rotateHue(uInkSecondary, hueAngle * 0.9);\n  vec3 shiftedAccent = rotateHue(uAccent, hueAngle * 0.65);\n  vec3 shiftedStroke = rotateHue(uStroke, hueAngle * 0.95);\n\n  vec3 dimHorizonGlow = uActNumber < 1.5\n    ? vec3(0.96, 0.72, 0.24)\n    : (uActNumber < 2.5\n      ? vec3(0.88, 0.52, 0.96)\n      : (uActNumber < 3.5\n        ? vec3(0.98, 0.76, 0.32)\n        : (uActNumber < 4.5\n          ? vec3(0.45, 0.95, 0.98)\n          : (uActNumber < 5.5 ? vec3(0.96, 0.25, 0.37) : vec3(0.68, 0.48, 0.98)))));\n\n  // Base vertical atmospheric water gradient blended gently toward the next dimension\n  vec3 waterBase = mix(shiftedTop, shiftedBottom, smoothstep(0.0, 1.0, screenUv.y));\n  float horizonWash = smoothstep(0.28, 1.0, screenUv.y) * actProg;\n  waterBase = mix(waterBase, dimHorizonGlow, horizonWash * (uIsLight > 0.5 ? 0.13 : (uActNumber > 3.5 ? 0.23 : 0.19)));\n\n  vec3 finalColor;\n\n  if (uIsLight > 0.5) {\n    // Chapter I (Light Parchment): diluted sumi-e ink blooms & warm amber watercolor eddies\n    float washMask = smoothstep(0.34, 0.84, inkDensity * 0.65 + broadWash * 0.35);\n    vec3 sumiInk = mix(shiftedInkSecondary, shiftedInkPrimary, 0.42);\n    vec3 warmBloom = mix(waterBase, mix(shiftedAccent, dimHorizonGlow, actProg * 0.35), 0.26);\n\n    finalColor = mix(waterBase, sumiInk, washMask * 0.13);\n    finalColor = mix(finalColor, warmBloom, tendril * (0.22 + actProg * 0.08));\n    finalColor = mix(finalColor, shiftedInkPrimary, ribbon * 0.065);\n  } else {\n    // Dark Chapters: deep suspended ink plumes & luminous current filaments shifting hue through the Act\n    float plumeMask = smoothstep(0.28, 0.85, inkDensity * 0.72 + broadWash * 0.28);\n    float deepPocket = smoothstep(0.55, 0.18, broadWash);\n\n    vec3 deepInk = mix(shiftedTop * 0.72, shiftedInkPrimary, 0.38);\n    vec3 midCurrent = mix(shiftedInkSecondary, shiftedStroke, 0.42 + uPhaseMix * 0.22);\n    vec3 filamentTint = mix(shiftedStroke, mix(shiftedAccent, dimHorizonGlow, actProg * 0.42), 0.55 + uPhaseMix * 0.38);\n\n    finalColor = mix(waterBase, deepInk, deepPocket * 0.45);\n    finalColor = mix(finalColor, midCurrent, plumeMask * (0.28 + min(0.18, (uDepthHint + actProg * 0.35) * 0.10)));\n    finalColor += filamentTint * (ribbon * (0.11 + uPhaseMix * 0.05) + tendril * (0.12 + actProg * 0.06));\n    if (uActNumber > 3.5) {\n      float sovereignWave = pow(clamp(1.0 - abs(sin((p.x + p.y * 0.6) * 2.1 - t * 3.8)), 0.0, 1.0), 5.0);\n      finalColor += mix(shiftedAccent, dimHorizonGlow, 0.5) * sovereignWave * 0.095;\n    }\n\n    // Subtle abyssal vignette preserving crisp foreground contrast\n    float distCenter = length(vUv - 0.5);\n    finalColor *= 1.0 - smoothstep(0.42, 0.92, distCenter) * 0.18;\n  }\n\n  gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 1.0);\n}\n";
function qt(e, t, n) {
	let r = e.createShader(t);
	return r ? (e.shaderSource(r, n), e.compileShader(r), e.getShaderParameter(r, e.COMPILE_STATUS) ? r : (e.deleteShader(r), null)) : null;
}
function Jt(e, t, n) {
	let r = e.getContext("webgl2", {
		alpha: !1,
		antialias: !1,
		depth: !1,
		stencil: !1,
		powerPreference: "low-power"
	}) ?? e.getContext("webgl", {
		alpha: !1,
		antialias: !1,
		depth: !1,
		stencil: !1,
		powerPreference: "low-power"
	});
	if (!r) return {
		active: !1,
		resize: () => {},
		render: () => !1,
		updateTheme: () => {},
		dispose: () => {}
	};
	let i = qt(r, r.VERTEX_SHADER, Gt), a = qt(r, r.FRAGMENT_SHADER, Kt);
	if (!i || !a) return i && r.deleteShader(i), a && r.deleteShader(a), {
		active: !1,
		resize: () => {},
		render: () => !1,
		updateTheme: () => {},
		dispose: () => {}
	};
	let o = r.createProgram();
	if (!o) return r.deleteShader(i), r.deleteShader(a), {
		active: !1,
		resize: () => {},
		render: () => !1,
		updateTheme: () => {},
		dispose: () => {}
	};
	if (r.attachShader(o, i), r.attachShader(o, a), r.linkProgram(o), !r.getProgramParameter(o, r.LINK_STATUS)) return r.deleteProgram(o), r.deleteShader(i), r.deleteShader(a), {
		active: !1,
		resize: () => {},
		render: () => !1,
		updateTheme: () => {},
		dispose: () => {}
	};
	let s = r.getAttribLocation(o, "aPosition"), c = r.createBuffer();
	r.bindBuffer(r.ARRAY_BUFFER, c), r.bufferData(r.ARRAY_BUFFER, new Float32Array([
		-1,
		-1,
		1,
		-1,
		-1,
		1,
		1,
		1
	]), r.STATIC_DRAW);
	let l = r.getUniformLocation(o, "uResolution"), u = r.getUniformLocation(o, "uTime"), d = r.getUniformLocation(o, "uScroll"), f = r.getUniformLocation(o, "uPhaseMix"), p = r.getUniformLocation(o, "uSpeedBoost"), m = r.getUniformLocation(o, "uIsLight"), h = r.getUniformLocation(o, "uDepthHint"), g = r.getUniformLocation(o, "uChapterIdx"), _ = r.getUniformLocation(o, "uActProgress"), v = r.getUniformLocation(o, "uActNumber"), y = r.getUniformLocation(o, "uBgTop"), b = r.getUniformLocation(o, "uBgBottom"), x = r.getUniformLocation(o, "uInkPrimary"), S = r.getUniformLocation(o, "uInkSecondary"), C = r.getUniformLocation(o, "uAccent"), w = r.getUniformLocation(o, "uStroke"), T = zt(t.bgTop), E = zt(t.bgBottom), D = zt(t.inkPrimary), ee = zt(t.inkSecondary), te = zt(t.accent), O = zt(t.platformStroke);
	r.useProgram(o), r.uniform1f(m, +!!t.isLightBg), r.uniform1f(h, t.depthHint), r.uniform1f(g, n), r.uniform1f(_, 0), r.uniform1f(v, 1), r.uniform3fv(y, T), r.uniform3fv(b, E), r.uniform3fv(x, D), r.uniform3fv(S, ee), r.uniform3fv(C, te), r.uniform3fv(w, O);
	let ne = !1, re = !1, ie = (e) => {
		e.preventDefault(), ne = !0;
	}, k = () => {
		ne = !1;
	};
	return e.addEventListener("webglcontextlost", ie), e.addEventListener("webglcontextrestored", k), {
		active: !0,
		resize: (t, n, i) => {
			if (re) return;
			let a = Math.min(i, 1.5) * .65, o = Math.max(1, Math.floor(t * a)), s = Math.max(1, Math.floor(n * a));
			(e.width !== o || e.height !== s) && (e.width = o, e.height = s), r.viewport(0, 0, o, s);
		},
		render: (t, n, i, a, m, h = 0, g = 1) => re || ne || r.isContextLost() ? !1 : (r.useProgram(o), r.bindBuffer(r.ARRAY_BUFFER, c), r.enableVertexAttribArray(s), r.vertexAttribPointer(s, 2, r.FLOAT, !1, 0, 0), r.uniform2f(l, e.width, e.height), r.uniform1f(u, t), r.uniform2f(d, n * 22e-5, i * 18e-5), r.uniform1f(f, a), r.uniform1f(p, m), r.uniform1f(_, Rt(h)), r.uniform1f(v, g), r.drawArrays(r.TRIANGLE_STRIP, 0, 4), !0),
		updateTheme: (e) => {
			re || ne || r.isContextLost() || (r.useProgram(o), r.uniform1f(m, +!!e.isLightBg), r.uniform1f(h, e.depthHint), r.uniform3fv(y, zt(e.bgTop)), r.uniform3fv(b, zt(e.bgBottom)), r.uniform3fv(x, zt(e.inkPrimary)), r.uniform3fv(S, zt(e.inkSecondary)), r.uniform3fv(C, zt(e.accent)), r.uniform3fv(w, zt(e.platformStroke)));
		},
		dispose: () => {
			re || (re = !0, e.removeEventListener("webglcontextlost", ie), e.removeEventListener("webglcontextrestored", k), c && r.deleteBuffer(c), r.deleteProgram(o), r.deleteShader(i), r.deleteShader(a));
		}
	};
}
// src/game/portalRenderer.ts
function Yt(e, t, n, r, i = 240) {
	let a = Math.hypot(e - n, t - r);
	if (a >= i) return 0;
	let o = 1 - a / i;
	return o * o * (3 - 2 * o);
}
var Xt = [
	[
		1,
		0,
		0,
		0
	],
	[
		-1,
		0,
		0,
		0
	],
	[
		0,
		1,
		0,
		0
	],
	[
		0,
		-1,
		0,
		0
	],
	[
		0,
		0,
		1,
		0
	],
	[
		0,
		0,
		-1,
		0
	],
	[
		0,
		0,
		0,
		1
	],
	[
		0,
		0,
		0,
		-1
	]
], Zt = (() => {
	let e = [];
	for (let t = 0; t < 8; t++) for (let n = t + 1; n < 8; n++) (t ^ 1) !== n && e.push([t, n]);
	return e;
})();
function Qt(e, t, n, r, i, a) {
	let o = e[0], s = e[1], c = e[2], l = e[3], u = Math.cos(n), d = Math.sin(n), f = o * u - l * d, p = o * d + l * u;
	o = f, l = p;
	let m = Math.cos(r), h = Math.sin(r), g = s * m - c * h, _ = s * h + c * m;
	s = g, c = _;
	let v = Math.cos(i), y = Math.sin(i), b = o * v - c * y, x = o * y + c * v;
	o = b, c = x;
	let S = Math.cos(a), C = Math.sin(a), w = c * S - l * C, T = c * C + l * S;
	c = w, l = T;
	let E = 2.65, D = E / Math.max(.65, E - l), ee = o * D, te = s * D, O = c * D, ne = 3.2, re = ne / Math.max(.7, ne - O);
	return {
		x: ee * re * t,
		y: te * re * t,
		depth: (l + c) * .25
	};
}
function $t(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
	let m = t.map((e) => Qt(e, r, i, a, o, s));
	e.save(), e.lineCap = "round";
	for (let t = 0; t < n.length; t++) {
		let [r, i] = n[t], a = m[r], o = m[i], s = (a.depth + o.depth) * .5, u = Math.max(.28, Math.min(1, .65 + s * .45));
		e.globalAlpha = d * u, e.strokeStyle = s >= 0 ? c : l, e.lineWidth = f * (.72 + u * .45), e.beginPath(), e.moveTo(a.x, a.y), e.lineTo(o.x, o.y), e.stroke();
	}
	if (p) for (let t = 0; t < m.length; t++) {
		let n = m[t], r = Math.max(.35, Math.min(1, .7 + n.depth * .4));
		e.globalAlpha = d * r, e.fillStyle = u, e.beginPath(), e.arc(n.x, n.y, 1.15 + r * .9, 0, Math.PI * 2), e.fill();
	}
	e.restore();
}
function en(e, t, n, r, i) {
	e.save(), e.translate(t, n), e.rotate(i), e.beginPath(), e.moveTo(0, -r), e.lineTo(r * .62, 0), e.lineTo(0, r), e.lineTo(-r * .62, 0), e.closePath(), e.fill(), e.restore();
}
function tn({ ctx: e, portalX: t, portalY: n, dotX: r, dotY: i, simTime: a, act: o, isGreatAperture: s, theme: c, proximity: l, captureProgress: u, prefersReducedMotion: d, lockedSealsRemaining: f = 0, lockedSealsTotal: p = 0 }) {
	let m = o === 4, h = o === 5, g = o === 6, _ = o >= 4, v = f > 0, y = d ? 0 : Math.max(0, a), b = Math.max(0, Math.min(1.8, (v ? .15 : l * .95) + u * 1.45)), x = d ? 0 : Math.sin(y * (3.6 + b * 2.8)) * .045, S = Math.max(12, (s ? 44 : _ ? 39 : 36) * (1 + Math.max(0, l) * .14 + x)), C = v ? .45 : 1 + l * 1.25 + u * 3.8, w = s ? "#FDE68A" : g ? "#C084FC" : h ? "#F43F5E" : m ? "#67E8F9" : "#FBBF24", T = s ? "#F59E0B" : g ? "#22D3EE" : h ? "#0F172A" : m ? "#34D399" : "#C084FC", E = s ? "#E879F9" : g ? "#FDE047" : h ? "#FB7185" : m ? "#E879F9" : "#38BDF8", D = g ? "#FDE047" : h ? "#FDA4AF" : m ? "#FDE047" : "#FEF08A", ee = h ? "#0F172A" : m || g ? "#030712" : "#05030D";
	e.save();
	let te = n + (s ? 50 : _ ? 44 : 40), O = Math.max(4, S * (1.95 + b * .42)), ne = e.createRadialGradient(t, te, 2, t, te, O);
	ne.addColorStop(0, g ? "rgba(192, 132, 252, 0.48)" : h ? "rgba(244, 63, 94, 0.4)" : m ? "rgba(103, 232, 249, 0.46)" : s ? "rgba(251, 191, 36, 0.48)" : "rgba(192, 132, 252, 0.42)"), ne.addColorStop(.55, g ? "rgba(34, 211, 238, 0.18)" : h ? "rgba(15, 23, 42, 0.18)" : m ? "rgba(52, 211, 153, 0.16)" : "rgba(245, 158, 11, 0.16)"), ne.addColorStop(1, "rgba(0,0,0,0)"), e.globalAlpha = .55 + b * .3, e.fillStyle = ne, e.beginPath(), e.ellipse(t, te, Math.max(.01, O), 13, 0, 0, Math.PI * 2), e.fill();
	for (let n = 0; n < 2; n++) {
		let r = y * .65 + n * .5, i = d ? .4 + n * .3 : (r % 1 + 1) % 1, a = Math.max(.5, O * (.38 + i * .62)), o = Math.max(.5, 4 + i * 7);
		e.globalAlpha = Math.max(0, (1 - i) * (.35 + b * .25)), e.strokeStyle = n === 0 ? w : E, e.lineWidth = 1.25, e.beginPath(), e.ellipse(t, te, a, o, 0, 0, Math.PI * 2), e.stroke();
	}
	e.restore();
	let re = S * (2.9 + b * .65), ie = e.createRadialGradient(t, n, S * .2, t, n, re);
	if (ie.addColorStop(0, s ? "rgba(253, 230, 138, 0.85)" : m ? "rgba(103, 232, 249, 0.72)" : "rgba(251, 191, 36, 0.68)"), ie.addColorStop(.34, m ? "rgba(52, 211, 153, 0.28)" : "rgba(192, 132, 252, 0.26)"), ie.addColorStop(.66, m ? "rgba(232, 121, 249, 0.14)" : "rgba(56, 189, 248, 0.13)"), ie.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = ie, e.beginPath(), e.arc(t, n, re, 0, Math.PI * 2), e.fill(), !d && l > .12 && u <= .01) {
		let a = r - t, o = i - n, s = Math.max(1, Math.hypot(a, o)), c = a / s, u = o / s, d = -u, f = c, p = Math.min(.82, (l - .12) * .95), h = m ? 5 : 4;
		e.save(), e.globalCompositeOperation = "lighter";
		for (let r = 0; r < h; r++) {
			let i = r % 2 == 0 ? 1 : -1, a = 6 + (r >> 1) * 7, o = Math.sin(y * (4.8 + r * 1.15) + r * 1.7) * (10 + l * 16) * i, m = t + S * .85 * c + i * a * d, h = n + S * .85 * u + i * a * f, g = t + c * Math.max(12, s - 10), _ = n + u * Math.max(12, s - 10), v = (m + g) * .5 + d * o, b = (h + _) * .5 + f * o, x = e.createLinearGradient(m, h, g, _);
			x.addColorStop(0, r % 3 == 0 ? w : r % 3 == 1 ? T : E), x.addColorStop(1, "rgba(255,255,255,0)"), e.globalAlpha = p * (.62 - r * .08), e.strokeStyle = x, e.lineWidth = r === 0 ? 1.8 : 1.25, e.beginPath(), e.moveTo(m, h), e.quadraticCurveTo(v, b, g, _), e.stroke();
		}
		if (l > .42) {
			e.globalAlpha = Math.min(1, (l - .42) / .58) * .72, e.strokeStyle = D, e.lineWidth = 1.2, e.beginPath();
			for (let r = 0; r <= 7; r++) {
				let i = r / 7, a = S * .8 + (s - S * .8 - 8) * i, o = r === 0 || r === 7 ? 0 : Math.sin(y * 28 + r * 4.3) * (6 * (1 - Math.abs(i - .5))), l = t + c * a + d * o, p = n + u * a + f * o;
				r === 0 ? e.moveTo(l, p) : e.lineTo(l, p);
			}
			e.stroke();
		}
		e.restore();
	}
	if (e.save(), e.translate(t, n), u > 0 && !d) {
		e.save(), e.globalCompositeOperation = "lighter";
		for (let t = 0; t < 3; t++) {
			let n = Math.max(0, Math.min(1, u * 1.35 - t * .18));
			if (n <= 0 || n >= 1) continue;
			let r = S * (.85 + n * 2.9);
			e.globalAlpha = (1 - n) * .85, e.strokeStyle = t === 0 ? w : t === 1 ? D : E, e.lineWidth = 3 * (1 - n * .65), e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.stroke();
		}
		let t = Math.sin(u * Math.PI);
		if (t > .02) {
			let n = m ? 16 : 12;
			for (let r = 0; r < n; r++) {
				let i = r / n * Math.PI * 2 + y * 2.4, a = S * .3, o = S * (1.5 + t * 1.6);
				e.globalAlpha = t * .52, e.strokeStyle = r % 2 == 0 ? w : D, e.lineWidth = 1.6, e.beginPath(), e.moveTo(Math.cos(i) * a, Math.sin(i) * a), e.lineTo(Math.cos(i) * o, Math.sin(i) * o), e.stroke();
			}
		}
		e.restore();
	}
	let k = S * 1.44;
	e.save(), e.rotate(y * .22 * C), e.globalAlpha = .34 + b * .22, e.strokeStyle = w, e.lineWidth = 1, e.beginPath(), e.arc(0, 0, k, 0, Math.PI * 2), e.stroke();
	let ae = m ? 36 : 24;
	for (let t = 0; t < ae; t++) {
		let n = t / ae * Math.PI * 2, r = t % 3 == 0, i = k - (r ? 6.5 : 3.2), a = k + (r ? 2.5 : .8);
		e.globalAlpha = (r ? .68 : .32) + b * .16, e.strokeStyle = r ? D : T, e.lineWidth = r ? 1.45 : .9, e.beginPath(), e.moveTo(Math.cos(n) * i, Math.sin(n) * i), e.lineTo(Math.cos(n) * a, Math.sin(n) * a), e.stroke();
	}
	let oe = l * 4.5 + u * 8;
	for (let t = 0; t < 4; t++) {
		let n = t * Math.PI / 2, r = Math.cos(n) * (k + 4 - oe), i = Math.sin(n) * (k + 4 - oe);
		e.globalAlpha = .85, e.fillStyle = t % 2 == 0 ? D : w, en(e, r, i, 3.6, n);
	}
	if (e.restore(), _ || s) {
		let t = y * .58 * C;
		$t(e, Xt, Zt, S * 1.18, -t * .88 + Math.PI * .25, t * .62, -t * .5, t * .95, D, T, "#FFFFFF", .66 + b * .22, 1.35, !0);
	}
	let se = m ? [
		{
			rx: 1.18,
			ry: .44,
			speed: 1.35,
			offset: .2,
			color: w,
			dash: [14, 7]
		},
		{
			rx: 1.08,
			ry: .52,
			speed: -1.7,
			offset: 1.15,
			color: E,
			dash: [10, 6]
		},
		{
			rx: .96,
			ry: .66,
			speed: 2.05,
			offset: 2.1,
			color: T,
			dash: []
		},
		{
			rx: .86,
			ry: .38,
			speed: -2.4,
			offset: .75,
			color: D,
			dash: [7, 5]
		}
	] : [
		{
			rx: 1.12,
			ry: .46,
			speed: 1.25,
			offset: .15,
			color: w,
			dash: [12, 7]
		},
		{
			rx: 1,
			ry: .58,
			speed: -1.6,
			offset: 1.2,
			color: T,
			dash: []
		},
		{
			rx: .88,
			ry: .4,
			speed: 1.95,
			offset: 2.25,
			color: E,
			dash: [8, 5]
		}
	];
	for (let t = 0; t < se.length; t++) {
		let n = se[t];
		e.save(), e.rotate(y * n.speed * C * .55 + n.offset), e.scale(1, n.ry), e.strokeStyle = n.color, e.globalAlpha = .78 + b * .14, e.lineWidth = t === 0 ? 2.1 : 1.65, n.dash.length > 0 && e.setLineDash(n.dash), e.beginPath(), e.arc(0, 0, S * n.rx, 0, Math.PI * 2), e.stroke(), e.setLineDash([]);
		let r = y * n.speed * 1.4 + t * 1.6, i = Math.cos(r) * S * n.rx, a = Math.sin(r) * S * n.rx;
		e.fillStyle = "#FFFFFF", e.globalAlpha = .92, e.beginPath(), e.arc(i, a, 2.2, 0, Math.PI * 2), e.fill(), e.restore();
	}
	let A = S * (.68 + u * .16), j = e.createRadialGradient(0, 0, 1, 0, 0, A);
	j.addColorStop(0, ee), j.addColorStop(.62, ee), j.addColorStop(.86, m ? "rgba(52, 211, 153, 0.74)" : "rgba(192, 132, 252, 0.68)"), j.addColorStop(.95, m ? "rgba(103, 232, 249, 0.85)" : "rgba(251, 191, 36, 0.82)"), j.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = j, e.beginPath(), e.arc(0, 0, A, 0, Math.PI * 2), e.fill();
	let ce = m ? 8 : 6, le = .35 + l * .38 + u * .45;
	e.save(), e.rotate(-y * .42 * C);
	for (let t = 0; t < ce; t++) {
		let n = t / ce * Math.PI * 2;
		e.save(), e.rotate(n), e.globalAlpha = .62 + b * .2, e.strokeStyle = t % 2 == 0 ? D : w, e.lineWidth = 1.3;
		let r = A * .92, i = A * (.42 + le * .26), a = .28 + le * .15;
		e.beginPath(), e.moveTo(r, 0), e.lineTo(Math.cos(a) * i, Math.sin(a) * i), e.stroke(), e.restore();
	}
	e.restore(), e.save(), e.globalCompositeOperation = "lighter";
	let M = m ? 6 : 5;
	for (let t = 0; t < M; t++) {
		let n = t / M * Math.PI * 2 + y * 2.05 * C;
		e.save(), e.rotate(n), e.scale(1, .78), e.strokeStyle = t % 3 == 0 ? w : t % 3 == 1 ? T : E, e.globalAlpha = .68 + b * .22, e.lineWidth = s ? 2.5 : m ? 2.2 : 1.9, e.lineCap = "round", e.beginPath();
		for (let t = 0; t <= 18; t++) {
			let n = t / 18, r = S * (.98 - n * .72), i = n * Math.PI * 1.28, a = Math.cos(i) * r, o = Math.sin(i) * r;
			t === 0 ? e.moveTo(a, o) : e.lineTo(a, o);
		}
		e.stroke(), e.restore();
	}
	e.restore();
	let ue = m ? 6 : 4, N = S * (1.52 + (s ? .08 : 0));
	e.save();
	for (let t = 0; t < ue; t++) {
		let n = t / ue * Math.PI * 2 + y * (m ? .68 : .54) * C, r = d ? 0 : Math.sin(y * 2.8 + t * 1.4) * 3.5, i = Math.cos(n) * (N + r), a = Math.sin(n) * (N + r) * .88;
		e.globalAlpha = .24 + b * .22, e.strokeStyle = t % 2 == 0 ? w : E, e.lineWidth = 1, e.beginPath(), e.moveTo(Math.cos(n) * A * .85, Math.sin(n) * A * .85), e.lineTo(i, a), e.stroke(), e.globalAlpha = .94, e.fillStyle = t % 2 == 0 ? D : w, en(e, i, a, m ? 4.4 : 3.8, n + Math.PI * .5), e.globalAlpha = .42, e.fillStyle = "#FFFFFF", e.beginPath(), e.arc(i, a, 1.4, 0, Math.PI * 2), e.fill();
	}
	e.restore();
	let de = m ? 22 : 16;
	for (let t = 0; t < de; t++) {
		let n = y * (.55 + l * .5 + u * 1.05) + t / de, r = d ? t / de % 1 : (n % 1 + 1) % 1, i = S * (1.56 * (1 - r) + .1), a = t * 2.17 + r * Math.PI * 3.2 + y * .95, o = Math.cos(a) * i, s = Math.sin(a) * i * .85, c = Math.sin(r * Math.PI) * (.72 + b * .24);
		c <= .02 || (e.fillStyle = t % 3 == 0 ? "#FFFFFF" : t % 3 == 1 ? w : E, e.globalAlpha = Math.min(1, c), e.beginPath(), e.arc(o, s, 1.2 + (1 - r) * 1.5, 0, Math.PI * 2), e.fill());
	}
	let fe = u > 0 ? Math.sin(u * Math.PI) * 14 : 0, pe = (s ? 10 : m ? 8.2 : 7) + fe, P = e.createRadialGradient(0, 0, .5, 0, 0, pe * 2.1);
	P.addColorStop(0, "#FFFFFF"), P.addColorStop(.38, s ? "#FEF3C7" : w), P.addColorStop(.7, m ? T : E), P.addColorStop(1, "rgba(0,0,0,0)"), e.globalAlpha = .95, e.fillStyle = P, e.beginPath(), e.arc(0, 0, pe * 2.1, 0, Math.PI * 2), e.fill(), e.save(), e.globalCompositeOperation = "lighter", e.rotate(y * .75), e.fillStyle = "#FFFFFF", e.globalAlpha = .75 + b * .2;
	let me = pe * (1.25 + u * .9);
	e.beginPath();
	for (let t = 0; t < 4; t++) {
		let n = t * Math.PI / 2, r = n + Math.PI / 4;
		t === 0 ? e.moveTo(Math.cos(n) * me, Math.sin(n) * me) : e.lineTo(Math.cos(n) * me, Math.sin(n) * me), e.lineTo(me * .16 * Math.cos(r), me * .16 * Math.sin(r));
	}
	if (e.closePath(), e.fill(), e.restore(), v) {
		e.save(), e.rotate(-y * .35);
		let t = S * 1.32;
		e.strokeStyle = "#F43F5E", e.lineWidth = 2.4, e.setLineDash([7, 5]), e.globalAlpha = .9, e.beginPath(), e.arc(0, 0, t, 0, Math.PI * 2), e.stroke(), e.setLineDash([]);
		let n = Math.max(4, p || 4);
		for (let r = 0; r < n; r++) {
			let i = r / n * Math.PI * 2, a = Math.cos(i) * t, o = Math.sin(i) * t;
			e.fillStyle = r < f ? "#F43F5E" : "#34D399", e.beginPath(), e.arc(a, o, r < f ? 4.2 : 3.2, 0, Math.PI * 2), e.fill();
		}
		e.restore(), e.save(), e.font = "700 10px \"Plus Jakarta Sans\", system-ui, sans-serif", e.textAlign = "center", e.textBaseline = "middle", e.fillStyle = "#FECDD3", e.fillText(`SEALED (${f})`, 0, -S * 1.56), e.restore();
	}
	e.restore();
}
function nn(e) {
	let { ctx: t, portalX: n, portalY: r, dotX: i, dotY: a, simTime: o, act: s, isGreatAperture: c, theme: l, proximity: u, captureProgress: d, prefersReducedMotion: f } = e, p = f ? 0 : Math.max(0, o);
	if (s < 2) {
		let e = c ? 34 : 26, i = t.createRadialGradient(n, r, 4, n, r, e * 2.1);
		i.addColorStop(0, c ? "rgba(251, 191, 36, 0.8)" : l.dotGlow), i.addColorStop(1, "rgba(0,0,0,0)"), t.fillStyle = i, t.beginPath(), t.arc(n, r, e * 2.1, 0, Math.PI * 2), t.fill(), t.save(), t.translate(n, r);
		for (let n = 0; n < (c ? 3 : 2); n++) t.save(), t.rotate(p * (n % 2 == 0 ? 1.1 : -1.5) + n), t.scale(1, .55 + n * .16), t.strokeStyle = c ? "#FDE68A" : l.accent, t.lineWidth = 2.2, t.beginPath(), t.arc(0, 0, Math.max(1, e - n * 5), 0, Math.PI * 2), t.stroke(), t.restore();
		t.fillStyle = c ? "#FFFBEB" : l.accent, t.beginPath(), t.arc(0, 0, c ? 10 : 7, 0, Math.PI * 2), t.fill(), t.restore();
		return;
	}
	if (s >= 3) {
		tn(e);
		return;
	}
	let m = Math.max(0, Math.min(1.5, u * .85 + d * 1.25)), h = f ? 0 : Math.sin(p * (3.2 + m * 2.4)) * .05, g = Math.max(10, (c ? 38 : 30) * (1 + Math.max(0, u) * .12 + h)), _ = 1 + u * 1.1 + d * 3.4, v = c ? "#FDE68A" : l.accent, y = c ? "#FBBF24" : "#38BDF8", b = "#060A16";
	t.save();
	let x = r + (c ? 42 : 35), S = Math.max(4, g * (1.65 + m * .35)), C = t.createRadialGradient(n, x, 2, n, x, S);
	C.addColorStop(0, c ? "rgba(251, 191, 36, 0.36)" : l.dotGlow), C.addColorStop(1, "rgba(0,0,0,0)"), t.globalAlpha = .42 + m * .28, t.fillStyle = C, t.beginPath(), t.ellipse(n, x, S, 10, 0, 0, Math.PI * 2), t.fill(), t.restore();
	let w = g * (2.55 + m * .6), T = t.createRadialGradient(n, r, g * .25, n, r, w);
	if (T.addColorStop(0, c ? "rgba(253, 230, 138, 0.78)" : l.dotGlow), T.addColorStop(.42, c ? "rgba(245, 158, 11, 0.28)" : "rgba(56, 189, 248, 0.16)"), T.addColorStop(1, "rgba(0,0,0,0)"), t.fillStyle = T, t.beginPath(), t.arc(n, r, w, 0, Math.PI * 2), t.fill(), !f && u > .18 && d <= .01) {
		let e = i - n, o = a - r, s = Math.max(1, Math.hypot(e, o)), c = e / s, l = o / s, d = -l, f = c, m = Math.min(.65, (u - .18) * .85);
		t.save();
		for (let e = 0; e < 2; e++) {
			let i = e % 2 == 0 ? 1 : -1, a = Math.sin(p * (4.2 + e * 1.1) + e * 1.9) * (10 + u * 14) * i, o = n + g * .72 * c + i * 8 * d, h = r + g * .72 * l + i * 8 * f, _ = n + c * (s - 12), b = r + l * (s - 12), x = (o + _) * .5 + d * a, S = (h + b) * .5 + f * a, C = t.createLinearGradient(o, h, _, b);
			C.addColorStop(0, e === 0 ? v : y), C.addColorStop(1, "rgba(255,255,255,0)"), t.globalAlpha = m * (.55 - e * .12), t.strokeStyle = C, t.lineWidth = 1.4, t.beginPath(), t.moveTo(o, h), t.quadraticCurveTo(x, S, _, b), t.stroke();
		}
		t.restore();
	}
	if (t.save(), t.translate(n, r), d > 0 && !f) for (let e = 0; e < 2; e++) {
		let n = Math.max(0, Math.min(1, d * 1.25 - e * .22));
		if (n <= 0 || n >= 1) continue;
		let r = g * (.9 + n * 2.5);
		t.save(), t.globalAlpha = (1 - n) * .8, t.strokeStyle = e === 0 ? v : y, t.lineWidth = 2.6 * (1 - n * .6), t.beginPath(), t.arc(0, 0, r, 0, Math.PI * 2), t.stroke(), t.restore();
	}
	let E = g * (.64 + d * .14), D = t.createRadialGradient(0, 0, 1, 0, 0, E);
	D.addColorStop(0, b), D.addColorStop(.68, b), D.addColorStop(.9, c ? "rgba(245, 158, 11, 0.75)" : "rgba(56, 189, 248, 0.52)"), D.addColorStop(1, "rgba(0,0,0,0)"), t.fillStyle = D, t.beginPath(), t.arc(0, 0, E, 0, Math.PI * 2), t.fill();
	for (let e = 0; e < 3; e++) {
		let n = e / 3 * Math.PI * 2 + p * 1.85 * _;
		t.save(), t.rotate(n), t.scale(1, .74), t.strokeStyle = e % 2 == 0 ? v : y, t.globalAlpha = .72 + m * .2, t.lineWidth = c ? 2.4 : 2, t.lineCap = "round", t.beginPath();
		for (let e = 0; e <= 16; e++) {
			let n = e / 16, r = g * (.98 - n * .68), i = n * Math.PI * 1.15, a = Math.cos(i) * r, o = Math.sin(i) * r;
			e === 0 ? t.moveTo(a, o) : t.lineTo(a, o);
		}
		t.stroke(), t.restore();
	}
	let ee = c ? 3 : 2;
	for (let e = 0; e < ee; e++) t.save(), t.rotate(p * (e % 2 == 0 ? 1.25 : -1.65) * _ + e * .9), t.scale(1, .46 + e * .16), t.strokeStyle = e === 0 ? v : y, t.globalAlpha = .85, t.lineWidth = 2, t.beginPath(), t.arc(0, 0, g - e * 4.5, 0, Math.PI * 2), t.stroke(), t.restore();
	for (let e = 0; e < 9; e++) {
		let n = p * (.48 + u * .45 + d * .9) + e / 9, r = f ? e / 9 % 1 : (n % 1 + 1) % 1, i = g * (1.42 * (1 - r) + .12), a = e * 2.17 + r * Math.PI * 2.8 + p * .8, o = Math.cos(a) * i, s = Math.sin(a) * i * .84, c = Math.sin(r * Math.PI) * (.65 + m * .25);
		c <= .02 || (t.fillStyle = e % 2 == 0 ? "#FFFBEB" : y, t.globalAlpha = Math.min(1, c), t.beginPath(), t.arc(o, s, 1.3 + (1 - r) * 1.4, 0, Math.PI * 2), t.fill());
	}
	let te = d > 0 ? Math.sin(d * Math.PI) * 11 : 0, O = (c ? 8.5 : 6.2) + te, ne = t.createRadialGradient(0, 0, .5, 0, 0, O * 1.9);
	ne.addColorStop(0, "#FFFFFF"), ne.addColorStop(.45, c ? "#FEF3C7" : v), ne.addColorStop(1, "rgba(0,0,0,0)"), t.globalAlpha = .92, t.fillStyle = ne, t.beginPath(), t.arc(0, 0, O * 1.9, 0, Math.PI * 2), t.fill(), t.restore();
}
// src/game/hintGuide.ts
function rn(e, t, n) {
	return t === "A" ? "#38BDF8" : t === "B" ? "#FB923C" : n === "switch" ? "#10B981" : n === "crystal" ? "#38BDF8" : n === "spring" ? "#34D399" : e;
}
function an(e, t, n, r, i, a) {
	let o = Math.min(e, n) - 20, s = Math.max(e, n) + 20, c = (t + r) * .5, l = c - Math.max(38, Math.min(92, Math.abs(n - e) * .32)), u = !1, d = !1;
	for (let e of i.hazards) {
		let n = e.x + e.w * .5;
		n >= o && n <= s && Math.abs(e.y - Math.max(t, r)) < 110 && (l = Math.min(l, e.y - 54), d = !0);
	}
	for (let e of a) e.alive && e.x >= o && e.x <= s && Math.abs(e.y - Math.max(t, r)) < 110 && (l = Math.min(l, e.centerY - e.radius - 48), u = !0);
	return {
		lift: Math.max(34, Math.min(145, c - l)),
		clearsBlob: u,
		clearsSpike: d
	};
}
function on(e) {
	let { chapter: t, dotX: n, dotY: r, dotRadius: i, isPlaneB: a, platPos: o, switchActivated: s, crumbleMap: c, unstableInkMap: l, inkBlobs: u } = e, d = [], f = [];
	for (let e of t.platforms) {
		if (e.kind === "ink_pool" || e.kind === "water_pool" || e.kind === "gate" || e.kind === "hold_gate") continue;
		if (e.kind === "crumble") {
			let t = c.get(e.id);
			if (t && t.brokenAt !== null) continue;
		}
		if (e.kind === "unstable_ink") {
			let t = l.get(e.id);
			if (t && t.dissolvedAt !== null) continue;
		}
		let t = o.get(e.id) ?? {
			x: e.x,
			y: e.y
		}, n = e.kind === "phase_a" && a || e.kind === "phase_b" && !a, r = e.kind === "phase_a" && a ? "A" : e.kind === "phase_b" && !a ? "B" : void 0, i = {
			def: e,
			x: t.x,
			y: t.y,
			w: e.w,
			h: e.h,
			cx: t.x + e.w * .5,
			phasedOut: n,
			requiredPlane: r
		};
		e.kind === "spring" ? f.push(i) : d.push(i);
	}
	d.sort((e, t) => e.x - t.x);
	let p = null;
	for (let e of t.switches) {
		if (s.get(e.id)) continue;
		let r = t.platforms.find((t) => t.id === e.targetPlatformId);
		if ((r ? o.get(r.id)?.x ?? r.x : e.x) >= n - 90 && e.x <= n + 440 && e.x >= n - 240) {
			let t = d.find((t) => e.x >= t.x - 10 && e.x <= t.x + t.w + 10 && Math.abs(e.y - t.y) <= 24);
			p = {
				x: e.x,
				y: e.y - i,
				kind: e.kind,
				platform: t
			};
			break;
		}
	}
	let m = d.find((e) => n >= e.x - 16 && n <= e.x + e.w + 16 && Math.abs(r + i - e.y) <= 34) ?? null, h = [], g = n, _ = r, v = !1, y = /* @__PURE__ */ new Set();
	if (m && y.add(m.def.id), m) {
		let e = f.find((e) => e.x >= m.x - 10 && e.x + e.w <= m.x + m.w + 20 && e.cx > g + 14 && Math.abs(e.y - m.y) < 36);
		if (e && !p) {
			let n = e.y - i, r = an(g, _, e.cx, n, t, u);
			h.push({
				fromX: g,
				fromY: _,
				toX: e.cx,
				toY: n,
				arcLift: r.lift,
				color: rn(t.theme.accent, void 0, "spring"),
				targetKind: "spring",
				cueLabel: r.clearsBlob ? "Leap Blob → Spring" : "Use Spring",
				targetPlatform: {
					x: e.x,
					y: e.y,
					w: e.w,
					h: e.h,
					kind: "spring",
					phasedOut: !1
				}
			}), g = e.cx, _ = n;
		}
	}
	for (; h.length < 3;) {
		if (p && !v) {
			v = !0;
			let e = p.platform, n = an(g, _, p.x, p.y, t, u), r = e?.requiredPlane ? e.requiredPlane === "A" ? "Cobalt Plane → Switch" : "Copper Plane → Switch" : p.kind === "trigger_plate" ? "Step on Plate" : p.kind === "hold_plate" ? "Hold with Echo [C]" : p.kind === "seal_pylon" ? "Shatter Seal Pylon" : "Activate Switch";
			h.push({
				fromX: g,
				fromY: _,
				toX: p.x,
				toY: p.y,
				arcLift: Math.max(n.lift, _ - p.y > 40 ? 58 : 42),
				color: rn(t.theme.accent, e?.requiredPlane, "switch"),
				targetKind: "switch",
				cueLabel: r,
				...e ? { targetPlatform: {
					x: e.x,
					y: e.y,
					w: e.w,
					h: e.h,
					kind: e.def.kind,
					phasedOut: e.phasedOut
				} } : {}
			}), g = p.x, _ = p.y, e && y.add(e.def.id);
			continue;
		}
		let e = t.anomalyPortals?.find((e) => {
			let t = Math.hypot(e.x - g, e.y - _);
			return t > 38 && t < 270;
		});
		if (e && h.length === 0) {
			h.push({
				fromX: g,
				fromY: _,
				toX: e.x,
				toY: e.y,
				arcLift: 36,
				color: "#FB7185",
				targetKind: "portal",
				cueLabel: e.rotateDir === "ccw" ? "Ink-Portal (↺ 90°)" : "Ink-Portal (↻ 90°)"
			});
			break;
		}
		if (Math.hypot(t.portal.x - g, t.portal.y - _) < 245 && t.portal.x >= g - 30) {
			let e = an(g, _, t.portal.x, t.portal.y, t, u);
			h.push({
				fromX: g,
				fromY: _,
				toX: t.portal.x,
				toY: t.portal.y,
				arcLift: Math.max(36, e.lift * .75),
				color: t.portal.isGreatAperture ? "#FDE68A" : t.theme.accent,
				targetKind: "portal",
				cueLabel: h.length === 0 ? "Enter Portal" : void 0
			});
			break;
		}
		let n = d.filter((e) => !y.has(e.def.id) && e.cx > g + 26 && e.x - g <= 460)[0], r = t.jumpCrystals.find((e) => e.x > g + 28 && e.x < (n ? n.x + 12 : t.portal.x) && e.x - g <= 220);
		if (r && h.length < 3) {
			let e = r.x - g;
			h.push({
				fromX: g,
				fromY: _,
				toX: r.x,
				toY: r.y,
				arcLift: Math.max(32, Math.min(72, e * .3)),
				color: rn(t.theme.accent, void 0, "crystal"),
				targetKind: "crystal",
				cueLabel: t.abilities.doubleJump && e > 96 ? "Double Jump (Space)" : "Reach Crystal"
			}), g = r.x, _ = r.y;
			continue;
		}
		if (!n) {
			t.portal.x > g + 20 && t.portal.x - g < 480 && h.push({
				fromX: g,
				fromY: _,
				toX: t.portal.x,
				toY: t.portal.y,
				arcLift: 46,
				color: t.theme.accent,
				targetKind: "portal"
			});
			break;
		}
		y.add(n.def.id);
		let a = Math.min(n.x + Math.min(n.w * .45, 72), n.cx), o = n.y - i, s = an(g, _, a, o, t, u), c = a - g, l = o - _, m;
		h.length === 0 ? n.requiredPlane === "A" ? m = "Shift Cobalt (Ctrl/E)" : n.requiredPlane === "B" ? m = "Shift Copper (Ctrl/E)" : t.abilities.doubleJump && c > 165 ? m = "Double Jump (Space)" : l < -95 ? m = "Spring / High Arc" : s.clearsBlob ? m = "Leap Over Ink-Blob" : s.clearsSpike ? m = "Clear Spikes" : (n.def.kind === "unstable_ink" || n.def.kind === "crumble") && (m = "Keep Moving") : n.requiredPlane && (m = n.requiredPlane === "A" ? "Cobalt Plane" : "Copper Plane"), h.push({
			fromX: g,
			fromY: _,
			toX: a,
			toY: o,
			arcLift: Math.max(s.lift, l < -60 ? Math.abs(l) * .45 + 34 : 38),
			color: rn(t.theme.accent, n.requiredPlane, "platform"),
			targetKind: "platform",
			cueLabel: m,
			targetPlatform: {
				x: n.x,
				y: n.y,
				w: n.w,
				h: n.h,
				kind: n.def.kind,
				phasedOut: n.phasedOut
			}
		}), g = a, _ = o;
		let b = f.find((e) => e.x >= n.x - 10 && e.x + e.w <= n.x + n.w + 20);
		b && h.length < 3 && (h.push({
			fromX: g,
			fromY: _,
			toX: b.cx,
			toY: b.y - i,
			arcLift: 24,
			color: rn(t.theme.accent, void 0, "spring"),
			targetKind: "spring",
			cueLabel: h.length === 1 ? "Hit Spring" : void 0
		}), g = b.cx, _ = b.y - i);
	}
	return h;
}
function sn(e, t, n, r, i) {
	if (t.length === 0) return;
	let a = i ? 0 : n;
	e.save(), e.lineCap = "round", e.lineJoin = "round", t.forEach((t, n) => {
		let o = n === 0 ? 1 : n === 1 ? .65 : .38, s = (t.fromX + t.toX) * .5, c = (t.fromY + t.toY) * .5 - t.arcLift;
		if (t.targetPlatform && t.targetPlatform.phasedOut) {
			let n = t.targetPlatform, r = n.kind === "phase_a" ? "#38BDF8" : "#FB923C", s = i ? .45 : .35 + Math.sin(a * 4.5) * .16;
			e.save(), e.setLineDash([5, 5]), e.globalAlpha = s * o, e.strokeStyle = r, e.lineWidth = 1.6, e.beginPath(), e.roundRect(n.x, n.y, n.w, n.h, 4), e.stroke(), e.restore();
		}
		e.save(), e.globalAlpha = (r.isLightBg ? .18 : .22) * o, e.strokeStyle = t.color, e.lineWidth = 4.6, e.beginPath(), e.moveTo(t.fromX, t.fromY), e.quadraticCurveTo(s, c, t.toX, t.toY), e.stroke(), e.globalAlpha = (r.isLightBg ? .42 : .52) * o, e.strokeStyle = t.color, e.lineWidth = 1.65, e.setLineDash([6, 8]), e.lineDashOffset = i ? 0 : -a * 36, e.beginPath(), e.moveTo(t.fromX, t.fromY), e.quadraticCurveTo(s, c, t.toX, t.toY), e.stroke(), e.setLineDash([]), e.restore();
		let l = n === 0 ? 3 : 2;
		for (let n = 0; n < l; n++) {
			let u = i ? (n + 1) / (l + 1) : (a * .62 + n / l) % 1, d = 1 - u, f = d * d * t.fromX + 2 * d * u * s + u * u * t.toX, p = d * d * t.fromY + 2 * d * u * c + u * u * t.toY, m = 2 * d * (s - t.fromX) + 2 * u * (t.toX - s), h = 2 * d * (c - t.fromY) + 2 * u * (t.toY - c), g = Math.atan2(h, m), _ = Math.sin(u * Math.PI);
			e.save(), e.translate(f, p), e.rotate(g), e.globalAlpha = _ * .72 * o, e.strokeStyle = r.isLightBg ? t.color : "#F8FAFC", e.lineWidth = 1.6, e.beginPath(), e.moveTo(-4, -3.5), e.lineTo(2.5, 0), e.lineTo(-4, 3.5), e.stroke(), e.restore();
		}
		let u = i ? 1 : 1 + Math.sin(a * 4.2 + n) * .14;
		if (e.save(), e.globalAlpha = (r.isLightBg ? .48 : .56) * o, e.strokeStyle = t.color, e.lineWidth = 1.5, t.targetKind === "crystal" || t.targetKind === "portal" ? (e.beginPath(), e.arc(t.toX, t.toY, 13 * u, 0, Math.PI * 2), e.stroke()) : (e.beginPath(), e.ellipse(t.toX, t.toY + 10, 14 * u, 4.2 * u, 0, 0, Math.PI * 2), e.stroke()), e.restore(), t.cueLabel) {
			let i = n === 0 ? (t.fromX + s) * .5 : t.toX, a = n === 0 ? c - 14 : t.toY - 26;
			e.save(), e.font = "600 11px \"Plus Jakarta Sans\", system-ui, sans-serif", e.textAlign = "center", e.textBaseline = "middle", e.globalAlpha = .85 * o;
			let l = e.measureText(t.cueLabel).width;
			e.fillStyle = r.isLightBg ? "rgba(246, 242, 233, 0.82)" : "rgba(8, 12, 21, 0.78)", e.beginPath(), e.roundRect(i - l * .5 - 7, a - 10, l + 14, 20, 6), e.fill(), e.strokeStyle = t.color, e.lineWidth = .9, e.globalAlpha = .45 * o, e.stroke(), e.globalAlpha = .94 * o, e.fillStyle = r.isLightBg ? "#0F172A" : "#F8FAFC", e.fillText(t.cueLabel, i, a), e.restore();
		}
	}), e.restore();
}
// src/game/backgroundFx.ts
var cn = 24, ln = 160;
function un() {
	return {
		rings: [],
		particles: []
	};
}
function dn(e) {
	e.rings.length = 0, e.particles.length = 0;
}
function fn(e, t, n, r, i = .7, a = !1, o = !1) {
	let s = Math.max(.25, Math.min(1.25, i)), c = o ? .48 : 1;
	if (a) {
		e.rings.push({
			x: t,
			y: n,
			life: 0,
			maxLife: .35,
			maxRadius: (36 + s * 18) * c,
			color: r.landingRingColor,
			glowRgba: r.landingGlowRgba,
			style: r.style,
			rot: 0,
			lineWidth: o ? 1.5 : 2.2
		}), e.rings.length > cn && e.rings.splice(0, e.rings.length - cn);
		return;
	}
	let l = r.style === "prismatic_storm" ? 3 : 2;
	for (let i = 0; i < l; i++) {
		let a = r.landingColors[i % r.landingColors.length] ?? r.landingRingColor;
		e.rings.push({
			x: t,
			y: n,
			life: -i * .045,
			maxLife: .44 + i * .1 + s * .12,
			maxRadius: (48 + i * 20 + s * 34) * c,
			color: a,
			glowRgba: r.landingGlowRgba,
			style: r.style,
			rot: i * .45,
			lineWidth: (o ? 1.8 : 2.5) - i * .45
		});
	}
	e.rings.length > cn && e.rings.splice(0, e.rings.length - cn);
	let u = o ? 8 : Math.round(11 + s * 10);
	for (let i = 0; i < u; i++) {
		let a = r.landingColors[i % r.landingColors.length] ?? r.landingRingColor, l = i / Math.max(1, u - 1) * 2 - 1;
		if (r.style === "aurora") {
			let u = i % 3 == 0;
			e.particles.push({
				x: t + l * (o ? 18 : 34) + (Math.random() - .5) * 8,
				y: n - Math.random() * 4,
				vx: l * (o ? 22 : 48) + (Math.random() - .5) * 18,
				vy: -(o ? 36 : 75) - Math.random() * (o ? 34 : 95) * s,
				life: 0,
				maxLife: (u ? .56 : .65) + Math.random() * .25,
				size: (u ? 9 : 4.2 + Math.random() * 2.8) * c,
				color: a,
				glowRgba: r.landingGlowRgba,
				rot: (Math.random() - .5) * .2,
				vRot: 0,
				shape: u ? "streak" : "star",
				gravity: u ? -18 : 45
			});
		} else if (r.style === "celestial_orrery") {
			let i = -Math.PI * .5 + l * 1.15 + (Math.random() - .5) * .16, u = ((o ? 42 : 95) + Math.random() * (o ? 44 : 110)) * s;
			e.particles.push({
				x: t + l * 8,
				y: n - 2,
				vx: Math.cos(i) * u,
				vy: Math.sin(i) * u,
				life: 0,
				maxLife: .48 + Math.random() * .32,
				size: (4.4 + Math.random() * 2.8) * c,
				color: a,
				glowRgba: r.landingGlowRgba,
				rot: Math.random() * Math.PI,
				vRot: (Math.random() - .5) * 5.2,
				shape: "star",
				gravity: 155 * c
			});
		} else if (r.style === "lotus_nebula") {
			let i = -Math.PI * .5 + l * 1.25 + (Math.random() - .5) * .2, u = ((o ? 32 : 70) + Math.random() * (o ? 34 : 85)) * s;
			e.particles.push({
				x: t + l * (o ? 12 : 22),
				y: n - 2,
				vx: Math.cos(i) * u,
				vy: Math.sin(i) * u,
				life: 0,
				maxLife: .68 + Math.random() * .38,
				size: (4.6 + Math.random() * 2.8) * c,
				color: a,
				glowRgba: r.landingGlowRgba,
				rot: Math.random() * Math.PI * 2,
				vRot: (Math.random() - .5) * 6.5,
				shape: "petal",
				gravity: 65 * c
			});
		} else if (r.style === "winter_festival") {
			let u = i % 2 == 0, d = -Math.PI * .5 + l * 1.25 + (Math.random() - .5) * .2, f = ((o ? 34 : 74) + Math.random() * (o ? 38 : 92)) * s;
			e.particles.push({
				x: t + l * (o ? 12 : 24),
				y: n - 2,
				vx: Math.cos(d) * f,
				vy: Math.sin(d) * f,
				life: 0,
				maxLife: .65 + Math.random() * .35,
				size: (u ? 5.2 + Math.random() * 2.4 : 4 + Math.random() * 2.2) * c,
				color: a,
				glowRgba: r.landingGlowRgba,
				rot: Math.random() * Math.PI * 2,
				vRot: (Math.random() - .5) * 4.5,
				shape: u ? "snowflake" : "star",
				gravity: (u ? 52 : 120) * c
			});
		} else {
			let i = -Math.PI * .5 + l * 1.32, u = ((o ? 52 : 120) + Math.random() * (o ? 50 : 130)) * s;
			e.particles.push({
				x: t + l * 6,
				y: n - 2,
				vx: Math.cos(i) * u,
				vy: Math.sin(i) * u,
				life: 0,
				maxLife: .42 + Math.random() * .28,
				size: (4.8 + Math.random() * 2.6) * c,
				color: a,
				glowRgba: r.landingGlowRgba,
				rot: i + Math.PI * .5,
				vRot: (Math.random() - .5) * 8,
				shape: "shard",
				gravity: 190 * c
			});
		}
	}
	e.particles.length > ln && e.particles.splice(0, e.particles.length - ln);
}
function pn(e, t) {
	for (let n = e.rings.length - 1; n >= 0; n--) {
		let r = e.rings[n];
		r.life += t, r.life >= r.maxLife && e.rings.splice(n, 1);
	}
	for (let n = e.particles.length - 1; n >= 0; n--) {
		let r = e.particles[n];
		r.life += t, r.life >= r.maxLife ? e.particles.splice(n, 1) : (r.vy += r.gravity * t, r.vx *= Math.exp(-1.6 * t), (r.shape === "petal" || r.shape === "snowflake") && (r.vx += Math.sin(r.life * 9.5 + r.rot) * 14 * t), r.x += r.vx * t, r.y += r.vy * t, r.rot += r.vRot * t);
	}
}
function mn(e, t) {
	if (t.rings.length !== 0 || t.particles.length !== 0) {
		for (let n of t.rings) {
			if (n.life < 0) continue;
			let t = Math.min(1, n.life / n.maxLife), r = 1 - (1 - t) ** 3, i = Math.max(0, 1 - t), a = Math.max(4, n.maxRadius * r), o = a * .28;
			if (e.save(), e.translate(n.x, n.y), t < .55) {
				let r = (1 - t / .55) * .42, i = e.createRadialGradient(0, 0, 1, 0, 0, a * .85);
				i.addColorStop(0, n.glowRgba), i.addColorStop(1, "rgba(0,0,0,0)"), e.globalAlpha = r, e.fillStyle = i, e.beginPath(), e.ellipse(0, 0, a * .9, o * 1.4, 0, 0, Math.PI * 2), e.fill();
			}
			if (e.globalAlpha = i * .92, e.strokeStyle = n.color, e.lineWidth = Math.max(.8, n.lineWidth * (1 - t * .45)), e.beginPath(), e.ellipse(0, 0, a, o, 0, 0, Math.PI * 2), e.stroke(), n.style === "celestial_orrery") {
				e.globalAlpha = i * .72, e.beginPath();
				for (let t = 0; t < 4; t++) {
					let r = n.rot + t * Math.PI / 2, i = Math.cos(r) * a, s = Math.sin(r) * o;
					e.moveTo(i * .55, s * .55), e.lineTo(i * 1.12, s * 1.12);
				}
				e.stroke();
			} else if (n.style === "aurora") {
				let t = a * .95, r = e.createLinearGradient(0, 0, 0, -t);
				r.addColorStop(0, n.glowRgba), r.addColorStop(1, "rgba(0,0,0,0)"), e.globalAlpha = i * .48, e.fillStyle = r, e.beginPath(), e.moveTo(-a * .55, 0), e.lineTo(-a * .28, -t), e.lineTo(a * .28, -t), e.lineTo(a * .55, 0), e.closePath(), e.fill();
			}
			e.restore();
		}
		for (let n of t.particles) {
			let t = Math.min(1, n.life / n.maxLife), r = Math.sin(t * Math.PI * .5 + Math.PI * .5), i = Math.max(0, r * .94);
			if (!(i <= .02)) {
				if (e.save(), e.translate(n.x, n.y), e.rotate(n.rot), e.globalAlpha = i * .3, e.fillStyle = n.glowRgba, e.beginPath(), e.arc(0, 0, n.size * 1.75, 0, Math.PI * 2), e.fill(), e.globalAlpha = i, e.fillStyle = n.color, n.shape === "streak") {
					let r = Math.max(1.2, n.size * .22), i = n.size * (1.5 - t * .5), a = e.createLinearGradient(0, i, 0, -i);
					a.addColorStop(0, "rgba(255,255,255,0)"), a.addColorStop(.5, n.color), a.addColorStop(1, "rgba(255,255,255,0)"), e.fillStyle = a, e.fillRect(-r * .5, -i, r, i * 2);
				} else if (n.shape === "petal") {
					let r = n.size * (.95 - t * .28);
					e.beginPath(), e.moveTo(0, -r), e.bezierCurveTo(r * .85, -r * .35, r * .72, r * .65, 0, r), e.bezierCurveTo(-r * .72, r * .65, -r * .85, -r * .35, 0, -r), e.fill();
				} else if (n.shape === "star") {
					let r = n.size * (1.15 - t * .4), i = r * .34;
					e.beginPath();
					for (let t = 0; t < 8; t++) {
						let n = t / 8 * Math.PI * 2, a = t % 2 == 0 ? r : i, o = Math.cos(n) * a, s = Math.sin(n) * a;
						t === 0 ? e.moveTo(o, s) : e.lineTo(o, s);
					}
					e.closePath(), e.fill();
				} else if (n.shape === "snowflake") {
					let r = n.size * (1.05 - t * .25);
					e.strokeStyle = n.color, e.lineWidth = Math.max(1, r * .22), e.lineCap = "round", e.beginPath();
					for (let t = 0; t < 3; t++) {
						let n = t * Math.PI / 3, i = Math.cos(n) * r, a = Math.sin(n) * r;
						e.moveTo(-i, -a), e.lineTo(i, a);
					}
					e.stroke(), e.fillStyle = "#FFFFFF", e.beginPath(), e.arc(0, 0, Math.max(1, r * .22), 0, Math.PI * 2), e.fill();
				} else {
					let r = n.size * .56 * (1 - t * .25), i = n.size * 1.25 * (1 - t * .25);
					e.beginPath(), e.moveTo(0, -i), e.lineTo(r, 0), e.lineTo(0, i), e.lineTo(-r, 0), e.closePath(), e.fill();
				}
				e.restore();
			}
		}
	}
}
function hn(e, t, n, r, i, a, o, s = !1, c = !1) {
	let l = s ? 0 : r, [u, d, f] = o.ambientColors;
	if (e.save(), o.style === "aurora") {
		let r = c ? 2 : 3;
		for (let a = 0; a < r; a++) {
			let r = n * (.08 + a * .1), o = n * (c ? .36 : .28 + a * .05), s = e.createLinearGradient(0, r, 0, r + o + 40), p = a === 0 ? u : a === 1 ? d : f;
			s.addColorStop(0, "rgba(0,0,0,0)"), s.addColorStop(.35, `${p}${c ? "36" : "2A"}`), s.addColorStop(.75, `${d}14`), s.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = s, e.beginPath();
			let m = c ? 10 : 18;
			for (let n = 0; n <= m; n++) {
				let o = n / m, s = o * t, u = r + (Math.sin(o * 5.2 + l * (.55 + a * .18) - i * 5e-4 + a * 1.9) * (c ? 8 : 22) + Math.cos(o * 9 - l * .35 + a) * (c ? 4 : 11));
				n === 0 ? e.moveTo(s, u) : e.lineTo(s, u);
			}
			for (let n = m; n >= 0; n--) {
				let s = n / m, u = s * t, d = Math.sin(s * 4.4 + l * (.48 + a * .15) - i * 5e-4 + a * 2.5) * (c ? 9 : 26);
				e.lineTo(u, r + o + d);
			}
			e.closePath(), e.fill();
		}
		let o = c ? 10 : 28;
		for (let r = 0; r < o; r++) {
			let o = (r * 197.3 + 41) % 997 / 997, s = (r * 313.7 + 89) % 991 / 991, f = ((o * t - i * .05 + l * (4 + r % 4)) % t + t) % t, p = ((s * n * .72 - a * .02) % n + n) % n;
			e.globalAlpha = .35 + .55 * (.5 + .5 * Math.sin(l * 2.2 + r * 1.7)), e.fillStyle = r % 3 == 0 ? u : d, e.beginPath(), e.arc(f, p, c ? 1.1 : 1.5 + r % 2 * .7, 0, Math.PI * 2), e.fill();
		}
	} else if (o.style === "celestial_orrery") {
		let r = t * .74 - i * .03 % (t * .25), o = n * .32 - a * .02 % (n * .15), s = Math.min(t, n) * (c ? .38 : .28);
		e.save(), e.translate(r, o);
		let p = e.createRadialGradient(0, 0, 2, 0, 0, s * 1.25);
		p.addColorStop(0, `${u}24`), p.addColorStop(.5, `${d}12`), p.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = p, e.beginPath(), e.arc(0, 0, s * 1.25, 0, Math.PI * 2), e.fill();
		for (let t = 0; t < 3; t++) {
			let n = s * (.52 + t * .32), r = t % 2 == 0 ? 1 : -1;
			e.save(), e.rotate(l * (.12 + t * .05) * r), e.globalAlpha = .26 - t * .05, e.strokeStyle = t === 1 ? d : u, e.lineWidth = c ? 1 : 1.35, t === 2 && e.setLineDash([4, 6]), e.beginPath(), e.arc(0, 0, n, 0, Math.PI * 2), e.stroke(), e.setLineDash([]);
			let i = n;
			e.globalAlpha = .72, e.fillStyle = t === 1 ? d : u, e.beginPath(), e.arc(i, 0, c ? 2 : 3.2, 0, Math.PI * 2), e.fill(), e.restore();
		}
		e.restore();
		let m = c ? 12 : 32;
		for (let r = 0; r < m; r++) {
			let i = (r * 223 + 37) % 997 / 997 * t, a = (r * 389 + 73) % 991 / 991 * n * .85;
			e.globalAlpha = .3 + .65 * (.5 + .5 * Math.sin(l * 2.5 + r * 2.1)), e.fillStyle = r % 4 == 0 ? u : f, e.beginPath(), e.arc(i, a, c ? 1 : 1.4, 0, Math.PI * 2), e.fill();
		}
	} else if (o.style === "lotus_nebula") {
		let r = t * .78 - i * .025 % (t * .16), o = n * .28 - a * .02 % (n * .12), s = Math.min(t, n) * (c ? .22 : .11), p = e.createRadialGradient(r, o, s * .4, r, o, s * 3.1);
		p.addColorStop(0, `${u}33`), p.addColorStop(.45, `${d}18`), p.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = p, e.beginPath(), e.arc(r, o, s * 3.1, 0, Math.PI * 2), e.fill(), e.globalAlpha = .82, e.fillStyle = d, e.beginPath(), e.arc(r, o, s, 0, Math.PI * 2), e.fill(), e.globalAlpha = .92, e.fillStyle = "#0F0618", e.beginPath(), e.arc(r - s * .24, o - s * .1, s * .88, 0, Math.PI * 2), e.fill(), e.globalAlpha = .55, e.strokeStyle = f, e.lineWidth = c ? 1.1 : 1.8, e.beginPath(), e.arc(r, o, s * 1.18, -Math.PI * .3, Math.PI * .55), e.stroke();
		let m = c ? 9 : 22;
		for (let r = 0; r < m; r++) {
			let o = 14 + r % 5 * 4, s = 9 + r % 4 * 3.5, f = r * 211.7 % 1e3 / 1e3, p = r * 409.3 % 1e3 / 1e3, m = ((f * t + l * o - i * .06 + Math.sin(l * 1.4 + r) * 14) % t + t) % t, h = ((p * n + l * s - a * .03) % n + n) % n, g = l * (.9 + r % 3 * .4) + r * 1.3, _ = c ? 2.4 : 3.4 + r % 3 * .9;
			e.save(), e.translate(m, h), e.rotate(g), e.globalAlpha = .48 + r % 3 * .14, e.fillStyle = r % 3 == 0 ? d : u, e.beginPath(), e.ellipse(0, 0, _, _ * .52, 0, 0, Math.PI * 2), e.fill(), e.restore();
		}
	} else if (o.style === "prismatic_storm") {
		let r = c ? 3 : 5;
		for (let a = 0; a < r; a++) {
			let r = a % 3 == 0 ? u : a % 3 == 1 ? d : f, o = (t * (.14 + a * .22) - i * .04 + Math.sin(l * .35 + a) * 18) % (t * 1.15), s = c ? 26 : 64 + a % 2 * 28, p = n * .38, m = e.createLinearGradient(o, 0, o + p, n);
			m.addColorStop(0, `${r}26`), m.addColorStop(.55, `${r}12`), m.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = m, e.beginPath(), e.moveTo(o, 0), e.lineTo(o + s, 0), e.lineTo(o + s + p, n), e.lineTo(o + p, n), e.closePath(), e.fill();
		}
		let a = c ? 8 : 20;
		for (let r = 0; r < a; r++) {
			let a = ((r * 263 + 53) % 997 / 997 * t - i * .05 + t) % t, o = (r * 347 + 91) % 991 / 991 * n * .82 + Math.sin(l * 1.4 + r * 1.1) * (c ? 4 : 10), s = r % 3 == 0 ? u : r % 3 == 1 ? d : f, p = c ? 2.8 : 4.6 + r % 3 * 1.4, m = .28 + .45 * (.5 + .5 * Math.sin(l * 2.8 + r * 1.9));
			e.save(), e.translate(a, o), e.rotate(l * .35 + r * .8), e.globalAlpha = m, e.strokeStyle = s, e.lineWidth = c ? .9 : 1.2, e.fillStyle = `${s}22`, e.beginPath(), e.moveTo(0, -p), e.lineTo(p * .62, 0), e.lineTo(0, p), e.lineTo(-p * .62, 0), e.closePath(), e.fill(), e.stroke(), e.restore();
		}
	} else if (o.style === "winter_festival") {
		let r = e.createRadialGradient(t * .16, n * .14, 8, t * .16, n * .14, Math.max(t, n) * .45);
		r.addColorStop(0, "rgba(16, 185, 129, 0.12)"), r.addColorStop(1, "rgba(16, 185, 129, 0)"), e.fillStyle = r, e.fillRect(0, 0, t, n);
		let o = e.createRadialGradient(t * .84, n * .18, 8, t * .84, n * .18, Math.max(t, n) * .42);
		o.addColorStop(0, "rgba(244, 63, 94, 0.10)"), o.addColorStop(1, "rgba(244, 63, 94, 0)"), e.fillStyle = o, e.fillRect(0, 0, t, n);
		let s = c ? 7 : 16, d = [
			"#FDE047",
			"#67E8F9",
			"#FB7185",
			"#34D399"
		];
		e.strokeStyle = "rgba(148, 163, 184, 0.22)", e.lineWidth = c ? .8 : 1, e.beginPath();
		for (let n = 0; n < s; n++) {
			let r = (n + .5) / s, i = r * t, a = (c ? 7 : 12) + Math.abs(Math.sin(r * Math.PI * 2)) * (c ? 8 : 18);
			n === 0 && e.moveTo(0, c ? 4 : 6), e.lineTo(i, a), n === s - 1 && e.lineTo(t, c ? 4 : 6);
		}
		e.stroke();
		for (let n = 0; n < s; n++) {
			let r = (n + .5) / s, i = r * t, a = (c ? 7 : 12) + Math.abs(Math.sin(r * Math.PI * 2)) * (c ? 8 : 18), o = d[n % d.length], u = .52 + .48 * Math.sin(l * (1.4 + n % 3 * .35) + n * .75), f = e.createRadialGradient(i, a, .5, i, a, (c ? 9 : 20) * (.7 + u * .3));
			f.addColorStop(0, `${o}55`), f.addColorStop(1, "rgba(0,0,0,0)"), e.fillStyle = f, e.beginPath(), e.arc(i, a, c ? 9 : 20, 0, Math.PI * 2), e.fill(), e.globalAlpha = .55 + u * .42, e.fillStyle = o, e.beginPath(), e.arc(i, a, c ? 1.6 : 2.3, 0, Math.PI * 2), e.fill(), e.globalAlpha = 1;
		}
		let f = c ? 16 : 42;
		for (let r = 0; r < f; r++) {
			let o = (r * 193.7 + 29) % 997 / 997, s = (r * 359.3 + 71) % 991 / 991, d = 18 + r % 5 * 6, f = Math.sin(l * (.7 + r % 3 * .25) + r * 1.4) * (c ? 6 : 14), p = ((o * t - i * .05 + f) % t + t) % t, m = ((s * n + l * d - a * .025) % n + n) % n, h = r % 4 == 0, g = c ? h ? 2.6 : 1.3 : h ? 4.2 : 1.5 + r % 3 * .6;
			if (e.save(), e.globalAlpha = h ? .68 : .45 + r % 3 * .14, h) {
				e.translate(p, m), e.rotate(l * .45 + r), e.strokeStyle = r % 8 == 0 ? u : "#F8FAFC", e.lineWidth = c ? .85 : 1.05, e.lineCap = "round", e.beginPath();
				for (let t = 0; t < 3; t++) {
					let n = t * Math.PI / 3, r = Math.cos(n) * g, i = Math.sin(n) * g;
					e.moveTo(-r, -i), e.lineTo(r, i);
				}
				e.stroke();
			} else e.fillStyle = r % 2 == 0 ? "#F8FAFC" : u, e.beginPath(), e.arc(p, m, g, 0, Math.PI * 2), e.fill();
			e.restore();
		}
	}
	e.restore();
}
// src/game/replay.ts
var gn = 12e3, _n = 1024, vn = 2048;
function yn(e) {
	let t = 0;
	return e.facing >= 0 && (t |= 1), e.isPlaneB && (t |= 2), e.grounded && (t |= 4), e.dead && (t |= 8), e.blink && (t |= 16), e.shield && (t |= 32), e.speed && (t |= 64), e.invincible && (t |= 128), e.feather && (t |= 256), e.timeDilation && (t |= 512), e.beacon && (t |= _n), e.magnet && (t |= vn), t;
}
function bn(e, t = gn) {
	if (e.length <= t) return e;
	let n = [], r = (e.length - 1) / (t - 1);
	for (let i = 0; i < t - 1; i++) n.push(e[Math.floor(i * r)]);
	return n.push(e[e.length - 1]), n;
}
function xn(e, t) {
	let n = e[7];
	return {
		tMs: t ?? e[0],
		x: e[1],
		y: e[2],
		vx: e[3],
		vy: e[4],
		squashX: e[5] / 100,
		squashY: e[6] / 100,
		facing: n & 1 ? 1 : -1,
		isPlaneB: !!(n & 2),
		grounded: !!(n & 4),
		dead: !!(n & 8),
		blink: !!(n & 16),
		shield: !!(n & 32),
		speed: !!(n & 64),
		invincible: !!(n & 128),
		feather: !!(n & 256),
		timeDilation: !!(n & 512),
		beacon: (n & _n) !== 0,
		magnet: (n & vn) !== 0
	};
}
function Sn(e, t) {
	if (e.length === 0) return null;
	if (t <= e[0][0] || e.length === 1) return xn(e[0], t);
	let n = e[e.length - 1];
	if (t >= n[0]) return xn(n, t);
	let r = 0, i = e.length - 1;
	for (; r + 1 < i;) {
		let n = r + i >> 1;
		e[n][0] <= t ? r = n : i = n;
	}
	let a = e[r], o = e[i], s = o[0] - a[0];
	if (s <= 0) return xn(a, t);
	if ((o[1] - a[1]) * (o[1] - a[1]) + (o[2] - a[2]) * (o[2] - a[2]) > 19600) return xn(t - a[0] < o[0] - t ? a : o, t);
	let c = Math.max(0, Math.min(1, (t - a[0]) / s)), l = c < .5 ? a[7] : o[7];
	return {
		tMs: t,
		x: a[1] + (o[1] - a[1]) * c,
		y: a[2] + (o[2] - a[2]) * c,
		vx: a[3] + (o[3] - a[3]) * c,
		vy: a[4] + (o[4] - a[4]) * c,
		squashX: (a[5] + (o[5] - a[5]) * c) / 100,
		squashY: (a[6] + (o[6] - a[6]) * c) / 100,
		facing: l & 1 ? 1 : -1,
		isPlaneB: !!(l & 2),
		grounded: !!(l & 4),
		dead: !!(l & 8),
		blink: !!(l & 16),
		shield: !!(l & 32),
		speed: !!(l & 64),
		invincible: !!(l & 128),
		feather: !!(l & 256),
		timeDilation: !!(l & 512),
		beacon: (l & _n) !== 0,
		magnet: (l & vn) !== 0
	};
}
// src/game/Canvas2DGame.tsx
var q = "/app/applet/src/game/Canvas2DGame.tsx";
function Cn(e, t) {
	if (e === 0) return {
		gravity: 135,
		drag: 4.1,
		curlStrength: 24,
		swirlFreq: 2.6,
		windX: 8,
		diffusionRate: 10.5,
		spinRate: 1.4,
		curlBias: 1,
		lifeScale: 1.12
	};
	if (e === 1) return {
		gravity: -38,
		drag: 2.3,
		curlStrength: 86,
		swirlFreq: 5.4,
		windX: -26,
		diffusionRate: 6.5,
		spinRate: 4.2,
		curlBias: 1,
		lifeScale: 1.22
	};
	if (e === 2) {
		let e = t ? -1 : 1;
		return {
			gravity: t ? -34 : 34,
			drag: 3.2,
			curlStrength: 74,
			swirlFreq: 4.5,
			windX: -18 * e,
			diffusionRate: 8.2,
			spinRate: 3.8 * e,
			curlBias: e,
			lifeScale: 1.2
		};
	}
	if (e === 3) return {
		gravity: -58,
		drag: 3.9,
		curlStrength: 92,
		swirlFreq: 3.5,
		windX: 12,
		diffusionRate: 12.2,
		spinRate: 3.1,
		curlBias: 1,
		lifeScale: 1.3
	};
	if (e === 9 || e === 10) {
		let n = t ? -1 : 1, r = e === 10;
		return {
			gravity: r ? -18 : -10,
			drag: r ? 1.85 : 2.1,
			curlStrength: r ? 158 : 138,
			swirlFreq: r ? 8.6 : 7.6,
			windX: 0,
			diffusionRate: r ? 15.8 : 14,
			spinRate: (r ? 8.2 : 6.8) * n,
			curlBias: n,
			lifeScale: r ? 1.48 : 1.38
		};
	}
	if (e === 5 || e === 6 || e === 7 || e === 8) {
		let n = t ? -1 : 1, r = e >= 6, i = e >= 7;
		return {
			gravity: i ? -20 : r ? -24 : -16,
			drag: i ? 2 : r ? 2.2 : 2.5,
			curlStrength: i ? 144 : r ? 136 : 122,
			swirlFreq: i ? 7.8 : r ? 7.4 : 6.8,
			windX: 0,
			diffusionRate: i ? 15.2 : r ? 14.8 : 13.8,
			spinRate: (i ? 7.4 : r ? 6.8 : 6) * n,
			curlBias: n,
			lifeScale: i ? 1.42 : r ? 1.38 : 1.34
		};
	}
	return {
		gravity: 40,
		drag: 3.2,
		curlStrength: 55,
		swirlFreq: 4,
		windX: 0,
		diffusionRate: 8.5,
		spinRate: 2.5,
		curlBias: 1,
		lifeScale: 1.15
	};
}
var J = 12, wn = 1480, Tn = 315, En = -575, Dn = -535, On = -840, kn = .11, An = .11, jn = [
	[
		-1,
		-1,
		-1
	],
	[
		1,
		-1,
		-1
	],
	[
		1,
		1,
		-1
	],
	[
		-1,
		1,
		-1
	],
	[
		-1,
		-1,
		1
	],
	[
		1,
		-1,
		1
	],
	[
		1,
		1,
		1
	],
	[
		-1,
		1,
		1
	]
], Mn = [
	[0, 1],
	[1, 2],
	[2, 3],
	[3, 0],
	[4, 5],
	[5, 6],
	[6, 7],
	[7, 4],
	[0, 4],
	[1, 5],
	[2, 6],
	[3, 7]
], Nn = [
	[
		0,
		1.35,
		0
	],
	[
		1,
		0,
		0
	],
	[
		0,
		0,
		1
	],
	[
		-1,
		0,
		0
	],
	[
		0,
		0,
		-1
	],
	[
		0,
		-1.35,
		0
	]
], Pn = [
	[0, 1],
	[0, 2],
	[0, 3],
	[0, 4],
	[5, 1],
	[5, 2],
	[5, 3],
	[5, 4],
	[1, 2],
	[2, 3],
	[3, 4],
	[4, 1]
];
function Fn(e, t, n, r, i, a) {
	let o = Math.cos(n), s = Math.sin(n), c = e[0] * o - e[2] * s, l = e[0] * s + e[2] * o, u = Math.cos(t), d = Math.sin(t), f = e[1] * u - l * d, p = e[1] * d + l * u, m = 4.2 / (4.2 + p * .45);
	return [
		i + c * r * m,
		a + f * r * m,
		p
	];
}
var In = ({ chapter: e, paused: t, difficulty: o = "normal", collectedIds: s, totalLumensCount: c = 0, equippedDotSkin: l = null, equippedBgSkin: u = null, savedCheckpoint: d, resetNonce: f = 0, hintAvailable: p = !1, hintActive: m = !1, powerUpInventory: h, pendingPowerUpTrigger: g = null, controlProfile: _, replayData: v = null, replayRank: y = null, embedded: b = !1, onCloseReplay: S, onActivateInventoryPowerUp: C, onToggleHint: w, onCollectItem: T, onActivateCheckpoint: E, onPowerUpChange: D, onProgressChange: ee, onDoubleJump: te, onPowerUpCollect: O, onEnemyDefeated: ne, onDeath: re, onCompleteChapter: ie, onElapsedTick: k }) => {
	let ae = i(null), oe = i(null), se = i(null), A = i(null), [j, ce] = a(null), le = i(null);
	le.current = j;
	let [M, ue] = a(!1), [N, de] = a(e.initialGravityQuad ?? 0), [fe, pe] = a(2), [P, me] = a("ready"), [F, he] = a(null), ge = !!v, _e = i(v ?? null);
	_e.current = v ?? null;
	let [I, ve] = a(!0), [L, ye] = a(1), [R, be] = a(0), xe = i(I);
	xe.current = I;
	let Se = i(L);
	Se.current = L;
	let Ce = i(null), we = r(() => {
		if (!v) return 0;
		let e = v.frames.length > 0 ? v.frames[v.frames.length - 1][0] : 0;
		return Math.max(Math.round(v.durationSeconds * 1e3), e);
	}, [v]), Te = v ? v.equippedDotSkin : l, Ee = v ? v.equippedBgSkin : u, De = r(() => ct(e.theme, Te, Ee), [
		e.theme,
		Te,
		Ee
	]), Oe = i(De);
	Oe.current = De;
	let ke = i(B(Te));
	ke.current = B(Te);
	let Ae = i(B(Ee));
	Ae.current = B(Ee);
	let je = i(c);
	je.current = c, n(() => {
		oe.current?.updateTheme(De);
	}, [De]);
	let [Me, Ne] = a(null), [z, Pe] = a(null), Fe = i(t);
	Fe.current = t || z !== null;
	let Ie = i(o);
	Ie.current = o;
	let Le = i(p);
	Le.current = p;
	let Re = i(m);
	Re.current = m;
	let ze = i(s);
	ze.current = s;
	let Be = i(d);
	Be.current = d;
	let Ve = i(null);
	Ve.current = Me;
	let He = i(z);
	He.current = z;
	let Ue = i(h);
	Ue.current = h;
	let We = i(g ?? null);
	We.current = g ?? null;
	let Ge = i(g?.nonce ?? 0), Ke = r(() => _ ?? Dt(Et()), [_]), qe = i(Ke);
	qe.current = Ke;
	let Je = i({
		onCloseReplay: S,
		onActivateInventoryPowerUp: C,
		onToggleHint: w,
		onCollectItem: T,
		onActivateCheckpoint: E,
		onPowerUpChange: D,
		onProgressChange: ee,
		onDoubleJump: te,
		onPowerUpCollect: O,
		onEnemyDefeated: ne,
		onDeath: re,
		onCompleteChapter: ie,
		onElapsedTick: k
	});
	Je.current = {
		onCloseReplay: S,
		onActivateInventoryPowerUp: C,
		onToggleHint: w,
		onCollectItem: T,
		onActivateCheckpoint: E,
		onPowerUpChange: D,
		onProgressChange: ee,
		onDoubleJump: te,
		onPowerUpCollect: O,
		onEnemyDefeated: ne,
		onDeath: re,
		onCompleteChapter: ie,
		onElapsedTick: k
	};
	let Ye = () => {
		v && (R >= we - 20 ? (Ce.current = 0, be(0), ve(!0)) : ve((e) => !e));
	}, tt = (e) => {
		let t = Math.max(0, Math.min(we, Math.round(e)));
		Ce.current = t, be(t);
	}, nt = (e) => {
		let t = Math.max(0, Math.min(we, Math.round(R + e)));
		Ce.current = t, be(t);
	}, rt = () => {
		Ce.current = 0, be(0), ve(!0);
	}, it = i({
		togglePlay: Ye,
		skip: nt,
		restart: rt
	});
	it.current = {
		togglePlay: Ye,
		skip: nt,
		restart: rt
	};
	let [lt, ft] = a(null), pt = i(null), V = i({
		left: !1,
		right: !1,
		jumpHeld: !1,
		jumpJustPressed: !1,
		phaseJustPressed: !1,
		echoJustPressed: !1,
		inkCastJustPressed: !1,
		interactJustPressed: !1,
		retryJustPressed: !1
	}), mt = (e) => {
		let t = pt.current;
		if (!t) return;
		let n = t.getBoundingClientRect(), r = e - n.left, i = n.width * .5, a = Math.min(8, n.width * .06);
		r < i - a ? (V.current.left = !0, V.current.right = !1, ft((e) => e === "left" ? e : "left")) : r > i + a ? (V.current.left = !1, V.current.right = !0, ft((e) => e === "right" ? e : "right")) : (V.current.left = !1, V.current.right = !1, ft((e) => e === null ? e : null));
	}, U = () => {
		V.current.left = !1, V.current.right = !1, ft((e) => e === null ? e : null);
	};
	n(() => {
		ce(null), ue(!1), de(e.initialGravityQuad ?? 0), pe(2), me("ready"), he(e.bossEncounter ? {
			name: e.bossEncounter.name,
			title: e.bossEncounter.title,
			hp: e.bossEncounter.maxHp,
			maxHp: e.bossEncounter.maxHp
		} : null), Ne(null), Pe(null), ft(null), ve(!0), ye(1), be(0), Ce.current = null, V.current.left = !1, V.current.right = !1, V.current.jumpHeld = !1, V.current.jumpJustPressed = !1, V.current.phaseJustPressed = !1, V.current.echoJustPressed = !1, V.current.inkCastJustPressed = !1, V.current.interactJustPressed = !1, V.current.retryJustPressed = !1, Je.current.onPowerUpChange({ ...Ze });
	}, [
		e.index,
		e.bossEncounter,
		f,
		v?.entryId
	]);
	let ht = (e) => {
		x.playDialogueBlip(), Pe({
			npc: e,
			lineIndex: 0
		});
	}, _t = () => {
		Pe((e) => e ? (x.playDialogueBlip(), e.lineIndex + 1 < e.npc.lines.length ? {
			...e,
			lineIndex: e.lineIndex + 1
		} : null) : null);
	};
	return n(() => {
		let t = se.current;
		if (!t) return;
		let n = t.getContext("2d");
		if (!n) return;
		let r = e.visualArchetype ?? e.index, i = ae.current, a = i ? Jt(i, Oe.current, r) : null;
		oe.current = a;
		let o = A.current, s = o ? Lt(o) : null;
		o && (o.style.opacity = "0");
		let c = 0, l = performance.now(), u = document.createElement("canvas"), d = u.getContext("2d"), f = 0, p = 0, m = 0, h = 0, g = Be.current, _ = g ? e.checkpoints.find((e) => e.id === g.checkpointId) : void 0, v = () => {
			let e = t.getBoundingClientRect(), n = typeof window < "u" ? window.visualViewport : null;
			return {
				vw: e.width > 2 ? e.width : n?.width || (typeof window < "u" ? window.innerWidth : 800),
				vh: e.height > 2 ? e.height : n?.height || (typeof window < "u" ? window.innerHeight : 600),
				measured: e.width > 2 && e.height > 2
			};
		}, y = (t, n, r, i) => {
			let a = r < 768, o = i < 540, s = a ? Math.min(148, Math.round(i * .28)) : 0, c = a || o ? 54 : 60, l = Math.max(120, i - c - s), u = a || o ? c + l * .5 : i * .56, d = Math.max(0, e.worldWidth - r), f = Math.max(0, e.worldHeight + s - i), p = Math.max(0, Math.min(d, t - r * .38)), m = Math.max(0, Math.min(f, n - u)), h = Math.max(c + 48, i - s - (o ? 32 : 54));
			return {
				targetX: p,
				targetY: m,
				maxCamX: d,
				maxCamY: f,
				safeTopScreenY: c + 22,
				safeBottomScreenY: h
			};
		}, b = v(), S = b.measured, C = e.initialGravityQuad ?? 0, w = (e, t = C) => e === "left_wall" ? 1 : e === "ceiling" ? 2 : e === "right_wall" ? 3 : e === "floor" ? 0 : t, T = _ ? w(_.mount, C) : C, E = dt(T), D = _ ? {
			x: _.x - E.gx * 16,
			y: _.y - E.gy * 16
		} : { ...e.spawn }, ee = e.platforms[0], te = _ || C !== 0 ? 0 : Math.min(140, Math.max(44, Math.round(b.vh * .2))), O = Math.max(32, D.y - te), ne = !_ && C === 0, re = _ ? _.id : null, ie = 0, k = 0, j = 0, M = 0, N = 0, fe = 0, P = 0, F = {
			speed: 0,
			inv: 0,
			magnet: 0,
			beacon: 0,
			feather: 0,
			shield: 0,
			timeDilation: 0
		}, ge = /* @__PURE__ */ new Map(), I = {
			x: D.x,
			y: O,
			vx: 0,
			vy: _ || C !== 0 ? 0 : 90,
			facing: 1,
			grounded: !1,
			coyoteTimer: 0,
			jumpBuffer: 0,
			airJumpsRemaining: +!!e.abilities.doubleJump,
			squashX: _ || C !== 0 ? 1 : .86,
			squashY: _ || C !== 0 ? 1 : 1.18,
			blinkTimer: 2.5,
			deadTimer: 0,
			completed: !1,
			standingPlatformId: null
		}, L = !1, ye = 0, R = T, we = T, Te = 0, Ee = T, De = 0, Me = [], z = null, Pe = 0, Ke = "ready", Ye = [], tt = 0, nt = 2, rt = 2, B = null, ct = 0, lt = e.whiteoutChase?.enabled ? e.whiteoutChase.startPos : 0, pt = /* @__PURE__ */ new Map(), mt = /* @__PURE__ */ new Map(), H = [], U = e.bossEncounter ? 1.85 : 0, W = 0, gt = !1, G = !1, vt = e.bossEncounter?.maxHp ?? -1, yt = 0, bt = Math.max(0, Math.min(1, (e.stageNumber - 1) / Math.max(1, e.stageTotal))), xt = null, St = 0, Ct = e.act >= 2 ? .68 : .52, wt = 0, Tt = e.portal.x, Et = e.portal.y, Dt = 0, Ot = 0, kt = null, At = [], jt = [], Mt = [], Nt = un(), Pt = [], Ft = 0, It = [], Rt = 0, zt = [], Bt = [], Vt = [], Ht = 0, Ut = I.x, Gt = I.y, Kt = 0, qt = null, Xt = null, Zt = 0, Qt = 0, $t = 0, en = I.x, tn = I.y, rn = 0, an = _ ? 0 : .58, cn = !_, ln = /* @__PURE__ */ new Map(), gn = /* @__PURE__ */ new Map(), _n = /* @__PURE__ */ new Map(), vn = /* @__PURE__ */ new Map(), xn = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Map(), In = /* @__PURE__ */ new Map(), Ln = /* @__PURE__ */ new Map(), Rn = 0, Y = /* @__PURE__ */ new Map(), zn = 0;
		e.switches.forEach((e) => {
			let t = e.kind !== "hold_plate" && !!(_ && g?.activatedSwitchIds.includes(e.id));
			vn.set(e.id, t), e.kind === "hold_plate" && xn.set(e.id, !1);
		});
		let Bn = /* @__PURE__ */ new Map();
		e.platforms.forEach((t) => {
			let n = (t.kind === "bridge" || t.kind === "gate") && e.switches.some((e) => e.targetPlatformId === t.id && vn.get(e.id));
			Bn.set(t.id, {
				x: t.x + (n && t.activeOffsetX || 0),
				y: t.y + (n && t.activeOffsetY || 0),
				dx: 0,
				dy: 0
			}), t.kind === "crumble" && ln.set(t.id, {
				triggeredAt: null,
				brokenAt: null,
				dissolveElapsed: 0
			}), t.kind === "unstable_ink" && gn.set(t.id, {
				integrity: 1,
				dissolvedAt: null,
				lastStoodAt: -10,
				dripAccum: 0,
				tickAccum: 0
			}), (t.kind === "bridge" || t.kind === "gate" || t.kind === "hold_gate") && q.set(t.id, +!!n);
		}), e.jumpCrystals.forEach((e) => {
			_n.set(e.id, { cooldownUntil: 0 });
		}), e.powerUps.forEach((e) => {
			In.set(e.id, 0);
		});
		let Vn = e.enemies.map((e, t) => new K(e, t % 2 == 0 ? 1 : -1)), Hn = /* @__PURE__ */ new Map(), Un = /* @__PURE__ */ new Set(), Wn = y(I.x, I.y, b.vw, b.vh), Gn = Wn.targetX, Kn = Wn.targetY, qn = 0, Jn = 0, Yn = 0, X = typeof window < "u" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, Xn = Array.from({ length: 36 }, (e, t) => ({
			x: (t * 197 + 53) % 1600 + Math.random() * 60,
			y: (t * 131 + 29) % 900 + Math.random() * 40,
			depth: .22 + t * 17 % 10 * .068,
			size: 1.1 + t * 7 % 4 * .48,
			phase: t * .73,
			driftX: 6 + t % 5 * 2.2,
			driftY: -4 - t % 4 * 1.8
		})), Zn = Array.from({ length: 14 }, (e, t) => ({
			x: (t * 223 + 41) % 1600 + Math.random() * 80,
			y: (t * 167 + 71) % 900 + Math.random() * 50,
			depth: .35 + t * 13 % 10 * .06,
			length: 26 + t % 5 * 11,
			phase: t * 1.15
		}));
		function Qn(e) {
			X || (Yn = Math.min(1, Math.max(Yn, e)));
		}
		let $n = /* @__PURE__ */ new Set(), Z = /* @__PURE__ */ new Set(), er = (e) => {
			x.unlock();
			let t = qe.current.keyBindings;
			if (([
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Space"
			].includes(e.code) || t.moveLeft.includes(e.code) || t.moveRight.includes(e.code) || t.jump.includes(e.code)) && e.preventDefault(), _e.current) e.code === "Space" && !e.repeat ? it.current.togglePlay() : e.code === "ArrowLeft" ? it.current.skip(-5e3) : e.code === "ArrowRight" ? it.current.skip(5e3) : e.code === "KeyR" && !e.repeat ? it.current.restart() : e.code === "Escape" && !e.repeat && Je.current.onCloseReplay?.();
			else if (He.current) (e.code === "Space" || e.code === "Enter" || e.code === "KeyF" || e.code === "KeyE" || t.interact.includes(e.code)) && _t();
			else if (t.hint.includes(e.code) && !e.repeat && Le.current && Je.current.onToggleHint) Je.current.onToggleHint();
			else {
				if (!e.repeat && !Fe.current && (e.code === "Digit1" || e.code === "Digit2" || e.code === "Digit3" || e.code === "Digit4" || e.code === "Digit5" || e.code === "Digit6" || e.code === "Digit7" || e.code === "Digit8")) {
					let t = Qe[Number(e.code.replace("Digit", "")) - 1];
					if (t && et(Ue.current, t.id) > 0) {
						Je.current.onActivateInventoryPowerUp?.(t.id);
						return;
					}
				}
				$n.has(e.code) || Z.add(e.code), $n.add(e.code);
			}
		}, tr = (e) => {
			$n.delete(e.code);
		}, nr = () => {
			$n.clear(), Z.clear(), V.current.left = !1, V.current.right = !1, V.current.jumpHeld = !1, V.current.jumpJustPressed = !1, V.current.phaseJustPressed = !1, V.current.echoJustPressed = !1, V.current.inkCastJustPressed = !1, V.current.interactJustPressed = !1, V.current.retryJustPressed = !1, ft(null);
		};
		window.addEventListener("keydown", er), window.addEventListener("keyup", tr), window.addEventListener("blur", nr);
		let rr = () => {
			let e = t.getBoundingClientRect(), n = Math.min(window.devicePixelRatio || 1, 2), r = Math.max(1, e.width), i = Math.max(1, e.height);
			if (t.width = Math.max(1, Math.floor(r * n)), t.height = Math.max(1, Math.floor(i * n)), u.width = Math.max(1, Math.floor(r * .5)), u.height = Math.max(1, Math.floor(i * .5)), a?.resize(r, i, n), s?.resize(r, i, n), !S && e.width > 2 && e.height > 2) {
				S = !0;
				let t = y(I.x, I.y, e.width, e.height);
				Gn = t.targetX, Kn = t.targetY;
			}
		};
		rr(), window.addEventListener("resize", rr), window.addEventListener("orientationchange", rr);
		let ir = typeof window < "u" ? window.visualViewport : null;
		ir?.addEventListener("resize", rr);
		let ar = typeof ResizeObserver < "u" ? new ResizeObserver(() => rr()) : null;
		ar?.observe(t);
		function Q(e, t, n, r, i = 140) {
			for (let a = 0; a < n; a++) {
				let n = Math.random() * Math.PI * 2, a = i * (.35 + Math.random() * .75);
				At.push({
					x: e,
					y: t,
					vx: Math.cos(n) * a,
					vy: Math.sin(n) * a - 25,
					life: 0,
					maxLife: .35 + Math.random() * .3,
					size: 2 + Math.random() * 3.5,
					color: r
				});
			}
		}
		function or(t, n, r, i = .75) {
			let a = Math.max(.35, Math.min(1.2, i)), o = r === "ink", s = o ? e.theme.isLightBg ? "#0F172A" : e.theme.accent : "#7DD3FC";
			jt.push({
				x: t,
				y: n,
				life: 0,
				maxLife: .42,
				maxRadius: 20 + a * 18,
				color: s
			});
			let c = Math.round(5 + a * 8);
			for (let r = 0; r < c; r++) {
				let i = (Math.random() - .5) * 1.45, s = -Math.PI * .5 + i, c = (85 + Math.random() * 145) * (.65 + a * .45), l = o ? r % 3 == 0 ? e.theme.accent : "#0F172A" : r % 2 == 0 ? "#38BDF8" : "#E0F2FE";
				At.push({
					x: t + (Math.random() - .5) * 12,
					y: n - 2,
					vx: Math.cos(s) * c,
					vy: Math.sin(s) * c,
					life: 0,
					maxLife: .28 + Math.random() * .26,
					size: 2 + Math.random() * 2.8,
					color: l
				});
			}
		}
		function $(e, t, n, r) {
			zt.push({
				x: e,
				y: t,
				text: n,
				color: r,
				life: 0,
				maxLife: .85
			});
		}
		function sr(t, n, r, i = 0, a = I.squashX, o = I.squashY) {
			if (X) return;
			Bt.length >= 110 && Bt.shift();
			let s = Cn(e.visualArchetype ?? e.index, L), c = Oe.current, l = ke.current?.dotPalette, u = l?.trailRimColor ?? c.accent;
			ie > 0 ? u = "#34D399" : k > 0 ? u = "#60A5FA" : fe > 0 ? u = "#22D3EE" : P > 0 ? u = "#818CF8" : M > 0 ? u = "#FDE047" : N > 0 ? u = "#A78BFA" : j > 0 ? u = "#F59E0B" : e.abilities.phaseShift ? u = L ? "#FB923C" : "#38BDF8" : t === "jump" && c.isLightBg && !l && (u = "rgba(217, 119, 6, 0.45)");
			let d = t === "double_jump" ? .18 : t === "spring" ? .16 : .13, f = t === "double_jump" ? 22 : 16, p = J * (t === "double_jump" ? .94 : .88), m = (Qt % 2 == 0 ? 1 : -1) * s.curlBias;
			$t += 1, Bt.push({
				x: I.x,
				y: I.y,
				vx: -I.vx * d + (Math.random() - .5) * f,
				vy: -I.vy * (d * .72) + (Math.random() - .5) * f,
				life: 0,
				maxLife: r * s.lifeScale,
				radius: p,
				baseRadius: p,
				squashX: a,
				squashY: o,
				angle: i,
				angVel: (.45 + Math.random() * .55) * s.spinRate * (I.facing || 1),
				strokeId: Qt,
				kind: t,
				inkColor: l?.trailInkColor ?? (c.isLightBg ? "#0F172A" : "#090E1A"),
				rimColor: u,
				isEcho: n,
				wobbleSeed: $t * .42 + Math.random() * .18,
				curlSign: m,
				dragScale: .82 + Math.random() * .36
			});
		}
		function cr(e) {
			if (e.kind === "ink_pool" || e.kind === "water_pool") return !1;
			if (e.kind === "phase_a") return !L;
			if (e.kind === "phase_b") return L;
			if (e.kind === "crumble") {
				let t = ln.get(e.id);
				if (t && t.brokenAt !== null) return !1;
			}
			if (e.kind === "unstable_ink") {
				let t = gn.get(e.id);
				if (t && t.dissolvedAt !== null) return !1;
			}
			if (e.kind === "wireframe_floor") {
				let t = pt.get(e.id), n = mt.get(e.id);
				if (t !== void 0 && n !== void 0 && m >= t && m < n) return !1;
			}
			return !0;
		}
		let lr = e.collectibles.filter((e) => !!ze.current[e.id]).map((e) => e.id), ur = [], dr = [], fr = 0, pr = 0, mr = 0, hr = 0;
		function gr(e = !1) {
			if (_e.current || !e && pr < 50) return;
			e || (pr = 0);
			let t = Math.round(fr), n = [
				t,
				Math.round(I.x * 10) / 10,
				Math.round(I.y * 10) / 10,
				Math.round(I.vx),
				Math.round(I.vy),
				Math.round(I.squashX * 100),
				Math.round(I.squashY * 100),
				yn({
					facing: I.facing,
					isPlaneB: L,
					grounded: I.grounded,
					dead: I.deadTimer > 0,
					blink: I.blinkTimer < 0,
					shield: fe > 0,
					speed: ie > 0,
					invincible: k > 0,
					feather: N > 0,
					timeDilation: P > 0,
					beacon: M > 0,
					magnet: j > 0
				})
			];
			ur.length > 0 && ur[ur.length - 1][0] === t ? ur[ur.length - 1] = n : ur.push(n);
		}
		_e.current || gr(!0);
		function _r(t) {
			I.deadTimer > 0 || I.completed || (I.deadTimer = .42, mr += 1, dr.push({
				t: Math.round(fr),
				type: "death",
				x: Math.round(I.x * 10) / 10,
				y: Math.round(I.y * 10) / 10
			}), gr(!0), Qn(.85), t?.skipSound || x.playDeath(), Q(I.x, I.y, 18, e.theme.hazardColor, 220), Je.current.onDeath());
		}
		function vr() {
			I.x = D.x, I.y = D.y, I.vx = 0, I.vy = 0, I.coyoteTimer = 0, I.jumpBuffer = 0, I.standingPlatformId = null, I.airJumpsRemaining = +!!e.abilities.doubleJump, I.grounded = !1, I.deadTimer = 0, ne = !1, Yn = 0, qn = 0, Jn = 0, I.squashX = .75, I.squashY = 1.25, Pt.length = 0, Ft = 0, It.length = 0, Rt = 0, jt.length = 0, Mt.length = 0, dn(Nt), qt = null, Xt = null, Zt = 0, Bt.length = 0, Vt.length = 0, Ht += 1, Ut = D.x, Gt = D.y, Kt = 0, Qt += 1, en = D.x, tn = D.y, rn = 0, an = 0, cn = !1, ie = 0, k = 0, j = 0, M = 0, N = 0, fe = 0, P = 0, ge.clear(), Ln.clear(), Rn = 0, Y.clear(), zn = 0, Je.current.onPowerUpChange({ ...Ze }), L = !1, ue(!1), R = we, Te = m + .3, De = 0, de(R), Ee = R, z = null, Pe = 0, Me.length = 0, Ye.length = 0, nt = 2, pe(2), rt = 2, me("ready"), Ke = "ready", B = null, ct = 0, e.whiteoutChase?.enabled && (lt = e.whiteoutChase.axis === "x" ? Math.min(e.whiteoutChase.startPos, D.x - 320) : Math.max(e.whiteoutChase.startPos, D.y + 300)), H.length = 0, pt.clear(), mt.clear(), U = e.bossEncounter ? 1.85 : 0, gt = !1, G = !1, xn.forEach((e, t) => xn.set(t, !1)), ln.forEach((e) => {
				e.triggeredAt = null, e.brokenAt = null, e.dissolveElapsed = 0;
			}), gn.forEach((e) => {
				e.integrity = 1, e.dissolvedAt = null, e.lastStoodAt = -10, e.dripAccum = 0, e.tickAccum = 0;
			}), _n.forEach((e) => {
				e.cooldownUntil = 0;
			}), Vn.forEach((e) => e.reset()), Hn.clear(), Un.clear(), wt = 0, Dt = 0;
			let t = v(), n = y(I.x, I.y, t.vw, t.vh);
			Gn = n.targetX, Kn = n.targetY, Q(D.x, D.y, 12, re ? "#10B981" : e.theme.accent, 115);
		}
		let yr = e.switches.filter((e) => e.kind === "seal_pylon"), br = !e.portalLockedBySeals && Math.abs(e.portal.x - e.spawn.x) < 280 && Math.abs(e.portal.y - e.spawn.y) > 400, xr = !e.portalLockedBySeals && !br && Math.abs(e.portal.y - e.spawn.y) > 420 && Math.abs(e.portal.x - e.spawn.x) > 420, Sr = Math.max(1, e.portal.x - e.spawn.x), Cr = Math.max(1, e.spawn.y - e.portal.y), wr = e.portal.x - e.spawn.x, Tr = e.portal.y - e.spawn.y, Er = Math.max(1, wr * wr + Tr * Tr), Dr = () => {
			if (I.completed) return 1;
			if (e.portalLockedBySeals && yr.length > 0) {
				let e = yr.filter((e) => !!vn.get(e.id)).length;
				return Math.min(.95, e / yr.length * .92);
			}
			if (br) return Math.max(0, Math.min(1, (e.spawn.y - I.y) / Cr));
			if (xr) {
				let t = ((I.x - e.spawn.x) * wr + (I.y - e.spawn.y) * Tr) / Er;
				return Math.max(0, Math.min(1, t));
			}
			return Math.max(0, Math.min(1, (I.x - e.spawn.x) / Sr));
		}, Or = (t, n) => {
			if (e.portalLockedBySeals) return Math.max(.05, Math.min(.96, t / Math.max(1, e.worldWidth)));
			if (br && typeof n == "number") return Math.max(.03, Math.min(.99, (e.spawn.y - n) / Cr));
			if (xr && typeof n == "number") {
				let r = ((t - e.spawn.x) * wr + (n - e.spawn.y) * Tr) / Er;
				return Math.max(.03, Math.min(.99, r));
			}
			return Math.max(.03, Math.min(.99, (t - e.spawn.x) / Sr));
		}, kr = e.collectibles.filter((e) => e.kind === "lumen"), Ar = -1, jr = -1, Mr = (t = !1) => {
			let n = Je.current.onProgressChange;
			if (!n) return;
			let r = Dr(), i = re ? e.checkpoints.findIndex((e) => e.id === re) : -1, a = [
				...e.checkpoints.map((e, t) => ({
					id: e.id,
					ratio: Or(e.x, e.y),
					kind: "checkpoint",
					completed: t <= i || I.completed
				})),
				...e.switches.map((e) => ({
					id: e.id,
					ratio: Or(e.x, e.y),
					kind: "switch",
					completed: !!vn.get(e.id) || !!xn.get(e.id) || I.completed
				})),
				...kr.map((e) => ({
					id: e.id,
					ratio: Or(e.x, e.y),
					kind: "lumen",
					completed: !!ze.current[e.id]
				})),
				{
					id: `${e.index}_portal`,
					ratio: 1,
					kind: "portal",
					completed: I.completed
				}
			], o = a.filter((e) => e.completed).length, s = Math.round(r * 100);
			(t || s !== Ar || o !== jr) && (Ar = s, jr = o, n({
				travelRatio: r,
				completedObjectives: o,
				totalObjectives: a.length,
				markers: a
			}));
		}, Nr = _e.current, Pr = new Set(Nr?.initiallyCollectedIds ?? []), Fr = Nr ? Math.max(Math.round(Nr.durationSeconds * 1e3), Nr.frames.length > 0 ? Nr.frames[Nr.frames.length - 1][0] : 0) : 0, Ir = 0, Lr = 0, Rr = 0, zr = null, Br = () => {
			At.length = 0, Pt.length = 0, It.length = 0, jt.length = 0, Mt.length = 0, zt.length = 0, Bt.length = 0, Vt.length = 0, dn(Nt), Yn = 0, f = 0, Ft = 0, Rt = 0;
		}, Vr = (t, n) => {
			if (t.type === "collect") {
				Pr.add(t.id);
				let r = e.collectibles.find((e) => e.id === t.id);
				r && (r.kind === "coin" ? (n && x.playCoin(), Q(r.x, r.y, 8, "#F59E0B", 130), $(r.x, r.y - 12, `+${r.points}`, "#F59E0B")) : r.kind === "prism" ? (n && x.playPrism(), Q(r.x, r.y, 12, "#38BDF8", 160), $(r.x, r.y - 14, `+${r.points}`, "#38BDF8")) : (n && x.playLumen(1), f = 1, jt.push({
					x: r.x,
					y: r.y,
					life: 0,
					maxLife: .72,
					maxRadius: 92,
					color: "#FBBF24"
				}), Q(r.x, r.y, 18, "#FBBF24", 200), $(r.x, r.y - 16, `+${r.points} Lumen`, "#FBBF24")));
			} else if (t.type === "switch") {
				vn.set(t.id, !0);
				let r = e.switches.find((e) => e.id === t.id);
				r && (n && x.playSwitch(), Q(r.x, r.y - 12, 14, "#10B981", 160), $(r.x, r.y - 34, r.kind === "trigger_plate" ? "Bridge Extended" : "Gate Unlocked", "#10B981"));
			} else if (t.type === "checkpoint") {
				re = t.id;
				let r = e.checkpoints.find((e) => e.id === t.id);
				r && (n && x.playCheckpoint(), Q(r.x, r.y - 36, 14, "#10B981", 130), $(r.x, r.y - 54, "Checkpoint Saved", "#10B981"));
			} else if (t.type === "phase") L = t.planeB, ue(L), n && x.playPhaseShift(L), Q(I.x, I.y, 10, L ? "#FB923C" : "#38BDF8", 150);
			else if (t.type === "jump") Qt += 1, an = .42, en = t.x, tn = t.y, rn = 0, sr("jump", !0, .4, 0, .74, 1.3), n && x.playJump(), Q(t.x, t.y + J, 6, e.theme.inkSecondary, 90);
			else if (t.type === "double_jump") Qt += 1, an = .44, en = t.x, tn = t.y, rn = 0, sr("double_jump", !0, .42, 0, .72, 1.34), n && x.playDoubleJump(), Q(t.x, t.y + J, 10, e.theme.accent, 165), jt.push({
				x: t.x,
				y: t.y + J * .65,
				life: 0,
				maxLife: .34,
				maxRadius: 24,
				color: e.theme.accent
			});
			else if (t.type === "death") Qn(.75), n && x.playDeath(), Q(t.x, t.y, 18, e.theme.hazardColor, 220);
			else if (t.type === "gravity") {
				let e = R;
				R = t.quad, de(R), Ee = R, X || (De = (t.quad - e + 4) % 4 == 3 ? -.14 : .14), n && x.playGravityFlip(R !== 0), Q(I.x, I.y, 14, "#F43F5E", 175);
			} else t.type === "warp" && (Ht += 1, Ut = t.toX, Gt = t.toY, Qt += 1, en = t.toX, tn = t.toY, Mt.push({
				x1: t.fromX,
				y1: t.fromY,
				x2: t.toX,
				y2: t.toY,
				life: 0,
				maxLife: .44
			}), jt.push({
				x: t.fromX,
				y: t.fromY,
				life: 0,
				maxLife: .42,
				maxRadius: 34,
				color: "#C084FC"
			}, {
				x: t.toX,
				y: t.toY,
				life: 0,
				maxLife: .44,
				maxRadius: 38,
				color: "#E879F9"
			}), Q(t.fromX, t.fromY, 12, "#C084FC", 180), Q(t.toX, t.toY, 14, "#E879F9", 200), $(t.toX, t.toY - 24, "Ink-Warp!", "#E879F9"), Qn(.3), n && x.playInkWarp());
		}, Hr = (t) => {
			if (!Nr) return;
			Pr.clear();
			for (let e of Nr.initiallyCollectedIds) Pr.add(e);
			e.switches.forEach((e) => vn.set(e.id, !1)), re = null, L = !1, R = C, De = 0;
			let n = 0;
			for (let e = 0; e < Nr.events.length; e++) {
				let r = Nr.events[e];
				if (r.t > t) break;
				n = e + 1, r.type === "collect" ? Pr.add(r.id) : r.type === "switch" ? vn.set(r.id, !0) : r.type === "checkpoint" ? re = r.id : r.type === "phase" ? L = r.planeB : r.type === "gravity" && (R = r.quad);
			}
			Lr = n, ue(L), de(R), Ee = R;
			let r = ut(Nr.difficulty);
			if (m = t / 1e3, h = m * r.platformSpeedScale, e.platforms.forEach((t) => {
				let n = Bn.get(t.id);
				if (t.kind === "moving") {
					let e = (Math.sin(h * (t.speed || 1.4) + (t.phaseOffset || 0)) + 1) * .5;
					n.x = t.x + (t.moveX || 0) * e, n.y = t.y + (t.moveY || 0) * e, n.dx = 0, n.dy = 0;
				} else if (t.kind === "bridge" || t.kind === "gate") {
					let r = +!!e.switches.some((e) => e.targetPlatformId === t.id && vn.get(e.id));
					q.set(t.id, r), n.x = t.x + (t.activeOffsetX || 0) * r, n.y = t.y + (t.activeOffsetY || 0) * r, n.dx = 0, n.dy = 0;
				}
			}), Vn.forEach((e) => e.reset()), t > 0 && Vn.length > 0) {
				let e = t / 1e3, n = Math.min(800, Math.max(1, Math.ceil(e / .05))), r = e / n;
				for (let e = 0; e < n; e++) for (let e of Vn) e.update(r, Nr.difficulty, 1, I.x, I.y);
			}
			Br(), Ht += 1, Qt += 1;
			let i = Sn(Nr.frames, t);
			if (zr = i, i) {
				I.x = i.x, I.y = i.y, I.vx = i.vx, I.vy = i.vy, I.squashX = i.squashX, I.squashY = i.squashY, I.facing = i.facing, I.grounded = i.grounded, I.deadTimer = i.dead ? .3 : 0, I.blinkTimer = i.blink ? -.05 : 2, L = i.isPlaneB, ue(L), Ut = i.x, Gt = i.y, en = i.x, tn = i.y;
				let e = v(), t = y(I.x, I.y, e.vw, e.vh);
				Gn = t.targetX, Kn = t.targetY;
			}
		};
		Nr ? Hr(0) : Mr(!0);
		let Ur = performance.now(), Wr = 0, Gr = null, Kr = (r) => {
			Wr = requestAnimationFrame(Kr);
			let g = (r - Ur) / 1e3;
			Ur = r;
			let _ = Math.max(0, Math.min(g, .033)), v = Math.min(window.devicePixelRatio || 1, 2), b = t.width / v, S = t.height / v, T = _e.current, E = Fe.current ? 0 : _, te = !1;
			if (Fe.current && !T && ($n.clear(), Z.clear(), Yn = 0), T) {
				$n.clear(), Z.clear();
				let t = ut(T.difficulty);
				if (Ce.current !== null) {
					let e = Math.max(0, Math.min(Fr, Ce.current));
					Ce.current = null, Ir = e, Hr(e), be(Math.round(Ir)), te = !0, E = 0;
				} else if (xe.current) {
					let e = _ * 1e3 * Se.current, n = Math.min(Fr, Ir + e), i = Math.max(0, (n - Ir) / 1e3);
					for (Ir = n, m += i, h += i * t.platformSpeedScale, E = i; Lr < T.events.length && T.events[Lr].t <= Ir;) Vr(T.events[Lr], Se.current <= 2), Lr += 1;
					Ir >= Fr && xe.current && ve(!1), (r - Rr >= 60 || Ir >= Fr) && (Rr = r, be(Math.round(Ir)));
				} else E = 0;
				let n = P > 0 ? Xe : 1;
				if (E > 0) {
					for (let t of e.platforms) {
						let n = Bn.get(t.id);
						if (t.kind === "moving") {
							let e = (Math.sin(h * (t.speed || 1.4) + (t.phaseOffset || 0)) + 1) * .5, r = t.x + (t.moveX || 0) * e, i = t.y + (t.moveY || 0) * e;
							n.dx = r - n.x, n.dy = i - n.y, n.x = r, n.y = i;
						} else if (t.kind === "bridge" || t.kind === "gate") {
							let r = e.switches.some((e) => e.targetPlatformId === t.id && vn.get(e.id)), i = q.get(t.id) || 0, a = i + (+!!r - i) * Math.min(1, 5.5 * E);
							q.set(t.id, a);
							let o = t.x + (t.activeOffsetX || 0) * a, s = t.y + (t.activeOffsetY || 0) * a;
							n.dx = o - n.x, n.dy = s - n.y, n.x = o, n.y = s;
						} else n.dx = 0, n.dy = 0;
					}
					for (let e of Vn) e.update(E, T.difficulty, n, I.x, I.y);
				}
				let i = Sn(T.frames, Ir);
				if (i) {
					if (Math.hypot(i.x - I.x, i.y - I.y) > 140 && (Ht += 1, Ut = i.x, Gt = i.y, Qt += 1, en = i.x, tn = i.y, te = !0), I.x = i.x, I.y = i.y, I.vx = i.vx, I.vy = i.vy, I.squashX = i.squashX, I.squashY = i.squashY, I.facing = i.facing, I.grounded = i.grounded, I.deadTimer = i.dead ? .3 : 0, I.blinkTimer = i.blink ? -.05 : 2, I.completed = !1, i.isPlaneB !== L && (L = i.isPlaneB, ue(L)), fe = +!!i.shield, ie = +!!i.speed, k = +!!i.invincible, N = +!!i.feather, P = +!!i.timeDilation, M = +!!i.beacon, j = +!!i.magnet, E > 0 && zr && !zr.grounded && i.grounded && zr.vy > 115) {
						let e = Ae.current?.bgPalette?.premiumFx;
						if (e) {
							let t = Math.min(1.15, Math.max(.45, (zr.vy - 110) / 520));
							fn(Nt, I.x, I.y + J, e, t, X);
						}
					}
					zr = i;
				}
			} else if (!Fe.current) {
				let t = ut(Ie.current);
				m += _, h += _ * t.platformSpeedScale, fr += _ * 1e3, pr += _ * 1e3, I.completed || Je.current.onElapsedTick(_);
				let n = () => {
					let t = dt(R), n = I.x, r = I.y, i = I.facing >= 0 ? 1 : -1, a = Math.max(16, Math.min(e.worldWidth - J - 4, n + t.tx * i * 150)), o = Math.max(16, Math.min(e.worldHeight - J - 4, r + t.ty * i * 150));
					for (let n = 0; n < 3; n++) {
						let n = !1;
						for (let r of e.platforms) {
							if (!cr(r) || r.kind === "spring") continue;
							let e = Bn.get(r.id);
							a + J > e.x && a - J < e.x + r.w && o + J > e.y && o - J < e.y + r.h && (t.gy === 0 ? (a = t.gx === -1 ? e.x + r.w + J : e.x - J, I.vx = 0) : (o = t.gy === 1 ? e.y - J : e.y + r.h + J, I.vy = 0), n = !0);
						}
						if (!n) break;
					}
					I.x = a, I.y = o, t.gy === 0 ? I.vx = Math.min(I.vx * t.gx, 90) * t.gx : I.vy = Math.min(I.vy * t.gy, 90) * t.gy, I.grounded = !1, I.standingPlatformId = null, I.coyoteTimer = Math.max(I.coyoteTimer, .14), I.squashX = 1.32, I.squashY = .72, Ht += 1, Ut = a, Gt = o, Qt += 1, en = a, tn = o, Qn(.24), Mt.push({
						x1: n,
						y1: r,
						x2: a,
						y2: o,
						life: 0,
						maxLife: .42
					}), jt.push({
						x: n,
						y: r,
						life: 0,
						maxLife: .36,
						maxRadius: 34,
						color: "#E879F9"
					}), jt.push({
						x: a,
						y: o,
						life: 0,
						maxLife: .44,
						maxRadius: 42,
						color: "#E879F9"
					}), Q(n, r, 14, "#E879F9", 185), Q(a, o, 18, "#F0ABFC", 210), $(a, o - 20, "Void Blink!", "#E879F9");
				}, r = (t, r, i, a) => {
					if (t === "void_blink") {
						n();
						return;
					}
					let o = $e(t), s = o?.color ?? "#34D399", c = o ? `${o.name}!` : "Power-Up!";
					if (t === "speed") ie = Math.max(ie, r);
					else if (t === "invincible") k = Math.max(k, r);
					else if (t === "magnet") j = Math.max(j, r);
					else if (t === "beacon") M = Math.max(M, r), f = Math.max(f, .9);
					else if (t === "feather") {
						N = Math.max(N, r);
						let t = +!!e.abilities.doubleJump + 1;
						I.airJumpsRemaining = Math.min(t, I.airJumpsRemaining + 1);
					} else t === "shield" ? fe = Math.max(fe, r) : t === "time_dilation" && (P = Math.max(P, r));
					Q(i, a, 16, s, 180), $(i, a - 18, c, s);
				}, i = We.current;
				i && i.nonce !== Ge.current && (Ge.current = i.nonce, r(i.kind, i.duration, I.x, I.y)), ie > 0 && (ie = Math.max(0, ie - _)), k > 0 && (k = Math.max(0, k - _)), j > 0 && (j = Math.max(0, j - _)), M > 0 && (M = Math.max(0, M - _)), N > 0 && (N = Math.max(0, N - _)), fe > 0 && (fe = Math.max(0, fe - _)), P > 0 && (P = Math.max(0, P - _)), (Math.abs(ie - F.speed) > .08 || Math.abs(k - F.inv) > .08 || Math.abs(j - F.magnet) > .08 || Math.abs(M - F.beacon) > .08 || Math.abs(N - F.feather) > .08 || Math.abs(fe - F.shield) > .08 || Math.abs(P - F.timeDilation) > .08 || ie === 0 && F.speed > 0 || k === 0 && F.inv > 0 || j === 0 && F.magnet > 0 || M === 0 && F.beacon > 0 || N === 0 && F.feather > 0 || fe === 0 && F.shield > 0 || P === 0 && F.timeDilation > 0) && (F = {
					speed: ie,
					inv: k,
					magnet: j,
					beacon: M,
					feather: N,
					shield: fe,
					timeDilation: P
				}, Je.current.onPowerUpChange({
					speedRemaining: ie,
					invincibleRemaining: k,
					magnetRemaining: j,
					beaconRemaining: M,
					featherRemaining: N,
					shieldRemaining: fe,
					timeDilationRemaining: P
				}));
				let a = P > 0 ? Xe : 1;
				for (let t = Ye.length - 1; t >= 0; t--) if (m >= Ye[t].expiresAt) {
					let n = Ye[t];
					Q(n.x + n.w * .5, n.y + n.h * .5, 6, e.theme.accent, 80), Ye.splice(t, 1);
				}
				for (let [e, t] of mt.entries()) m >= t && (pt.delete(e), mt.delete(e));
				z && m >= z.expiresAt && (Q(z.x, z.y, 10, "#22D3EE", 130), z = null);
				for (let t of e.switches) {
					if (t.kind !== "hold_plate") continue;
					let e = dt(w(t.mount, 0)), n = t.x - e.gx * 10, r = t.y - e.gy * 10, i = I.deadTimer <= 0 && Math.abs(I.x - n) < 34 && Math.abs(I.y - r) < 34, a = !!z && Math.abs(z.x - n) < 36 && Math.abs(z.y - r) < 36;
					xn.set(t.id, i || a);
				}
				for (let n of e.platforms) {
					let r = Bn.get(n.id);
					if (n.kind === "moving") {
						let e = (Math.sin(h * (n.speed || 1.4) + (n.phaseOffset || 0)) + 1) * .5, t = n.x + (n.moveX || 0) * e, i = n.y + (n.moveY || 0) * e;
						r.dx = t - r.x, r.dy = i - r.y, r.x = t, r.y = i;
					} else if (n.kind === "bridge" || n.kind === "gate" || n.kind === "hold_gate") {
						let t = n.kind === "hold_gate" ? e.switches.some((e) => e.kind === "hold_plate" && e.targetPlatformId === n.id && !!xn.get(e.id)) : e.switches.some((e) => e.targetPlatformId === n.id && vn.get(e.id)), i = q.get(n.id) || 0, a = +!!t, o = n.kind === "hold_gate" ? 7.5 : 5.5, s = i + (a - i) * Math.min(1, o * _);
						q.set(n.id, s);
						let c = n.x + (n.activeOffsetX || 0) * s, l = n.y + (n.activeOffsetY || 0) * s;
						r.dx = c - r.x, r.dy = l - r.y, r.x = c, r.y = l;
					} else r.dx = 0, r.dy = 0;
					if (n.kind === "crumble") {
						let i = ln.get(n.id);
						i.triggeredAt !== null && i.brokenAt === null && (i.dissolveElapsed += _ * a, i.dissolveElapsed >= .52 * t.crumbleDelayScale && (i.brokenAt = m, Q(r.x + n.w * .5, r.y + n.h * .5, 10, e.theme.platformStroke, 120))), i.brokenAt !== null && m - i.brokenAt >= 2.3 && (i.triggeredAt = null, i.brokenAt = null, i.dissolveElapsed = 0);
					}
				}
				for (let e of Vn) e.update(_, Ie.current, a, I.x, I.y);
				if (I.deadTimer > 0) I.deadTimer -= _, I.deadTimer <= 0 && vr();
				else if (!I.completed) {
					let r = qe.current.keyBindings, i = (e) => e.some((e) => $n.has(e)), o = (e) => e.some((e) => Z.has(e));
					(o(r.retry) || V.current.retryJustPressed) && (V.current.retryJustPressed = !1, vr());
					let s = o(r.interact) || V.current.interactJustPressed;
					V.current.interactJustPressed = !1;
					let c = null;
					for (let t of e.npcs) if (Math.hypot(I.x - t.x, I.y - (t.y - 16)) < 64) {
						c = t;
						break;
					}
					(c?.id ?? null) !== Gr && (Gr = c?.id ?? null, Ne(c)), c && s && ht(c);
					let l = dt(R), u = i(r.moveLeft) || V.current.left, d = i(r.moveRight) || V.current.right, p = i(["ArrowDown", "KeyS"]), g = o(r.jump) || V.current.jumpJustPressed, v = i(r.jump) || V.current.jumpHeld, y = o(r.phase) || V.current.phaseJustPressed, b = o(r.echo) || V.current.echoJustPressed, S = o(r.inkCast) || V.current.inkCastJustPressed;
					if (V.current.jumpJustPressed = !1, V.current.phaseJustPressed = !1, V.current.echoJustPressed = !1, V.current.inkCastJustPressed = !1, Me.length === 0 || m - Me[Me.length - 1].t >= .045) for (Me.push({
						t: m,
						x: I.x,
						y: I.y,
						gravityQuad: R
					}); Me.length > 0 && m - Me[0].t > 3.5;) Me.shift();
					if (e.abilities.echoClone && b && m >= Pe && !B) {
						let e = Me.slice(-18).map((e) => ({
							x: e.x,
							y: e.y
						}));
						z = {
							x: I.x,
							y: I.y,
							gravityQuad: R,
							expiresAt: m + 3.5,
							trailSnapshot: e
						}, Pe = m + .35, x.playEchoSpawn(), Q(I.x, I.y, 14, "#22D3EE", 165), $(I.x - l.gx * 24, I.y - l.gy * 24, "Temporal Echo", "#22D3EE");
					}
					if (e.abilities.inkCast && S && nt > 0 && !B) {
						--nt, tt += 1;
						let t = l.gx !== 0, n = t ? 18 : 96, r = t ? 96 : 18, i = t ? l.gx === 1 ? I.x + J + 4 : I.x - J - n - 4 : Math.max(20, Math.min(e.worldWidth - n - 20, I.x - n * .5)), a = t ? Math.max(20, Math.min(e.worldHeight - r - 20, I.y - r * .5)) : l.gy === 1 ? I.y + J + 4 : I.y - J - r - 4;
						Ye.push({
							id: `cast_ledge_${tt}`,
							x: i,
							y: a,
							w: n,
							h: r,
							createdAt: m,
							expiresAt: m + 3.4
						}), Ye.length > 3 && Ye.shift();
						let o = I.vx * l.gx + I.vy * l.gy;
						o > 0 && (I.vx -= o * l.gx, I.vy -= o * l.gy), x.playInkCast(), Q(i + n * .5, a + r * .5, 12, e.theme.accent, 140), $(I.x - l.gx * 24, I.y - l.gy * 24, "Ink Ledge!", e.theme.accent);
					}
					if (e.abilities.phaseShift && y) {
						L = !L, ue(L), dr.push({
							t: Math.round(fr),
							type: "phase",
							planeB: L
						}), gr(!0), x.playPhaseShift(L), Q(I.x, I.y, 10, L ? "#FB923C" : "#38BDF8", 150);
						for (let t of e.platforms) {
							if (!cr(t)) continue;
							let e = Bn.get(t.id);
							I.x + J > e.x && I.x - J < e.x + t.w && I.y + J > e.y && I.y - J < e.y + t.h && (l.gx === -1 ? (I.x = e.x + t.w + J + 1, I.vx = 0) : l.gx === 1 ? (I.x = e.x - J - 1, I.vx = 0) : l.gy === 1 ? (I.y = e.y - J - 1, I.vy = 0) : (I.y = e.y + t.h + J + 1, I.vy = 0));
						}
					}
					let T = I.x, E = I.y, te = I.vx, O = I.vy, ae = I.grounded, oe = null, se = !1, A = () => {
						for (let t of e.platforms) {
							if (t.kind !== "ink_pool" && t.kind !== "water_pool") continue;
							let e = Bn.get(t.id);
							if (I.x + J * .65 > e.x && I.x - J * .65 < e.x + t.w && I.y + J > e.y && I.y - J < e.y + t.h) return {
								id: t.id,
								kind: t.kind === "ink_pool" ? "ink" : "water",
								surfaceY: e.y
							};
						}
						return null;
					};
					if (B) {
						B.t = Math.min(1, B.t + _ / B.duration);
						let t = B.t, n = t * t * (3 - 2 * t), r = 1 - n, i = r * r * B.fromX + 2 * r * n * B.ctrlX + n * n * B.toX, a = r * r * B.fromY + 2 * r * n * B.ctrlY + n * n * B.toY;
						I.vx = (i - I.x) / Math.max(.001, _), I.vy = (a - I.y) / Math.max(.001, _), I.x = i, I.y = a;
						let o = I.vx * l.tx + I.vy * l.ty;
						if (I.facing = o >= 0 ? 1 : -1, I.grounded = !1, I.standingPlatformId = null, I.coyoteTimer = .1, I.squashX = 1.24, I.squashY = .78, ne = !1, B.t >= 1) {
							let t = B.toX - B.fromX, n = B.toY - B.fromY, r = Math.max(1, Math.hypot(t, n));
							I.vx = t / r * 165 - l.gx * 175, I.vy = n / r * 165 - l.gy * 175, I.airJumpsRemaining = +!!e.abilities.doubleJump + +(N > 0), nt = 2, ct = m + .55, Q(I.x, I.y, 14, B.color, 165), B = null;
						}
					} else {
						if (I.grounded && I.standingPlatformId) {
							let t = Bn.get(I.standingPlatformId);
							t && (I.x += t.dx, I.y += t.dy);
							let n = e.platforms.find((e) => e.id === I.standingPlatformId);
							n?.kind === "conveyor" && n.conveyorSpeed && (I.x += l.tx * n.conveyorSpeed * a * _, I.y += l.ty * n.conveyorSpeed * a * _);
						}
						I.grounded ? (I.coyoteTimer = kn, I.airJumpsRemaining = +!!e.abilities.doubleJump + +(N > 0), nt = 2) : I.coyoteTimer = Math.max(0, I.coyoteTimer - _), g ? I.jumpBuffer = An : I.jumpBuffer = Math.max(0, I.jumpBuffer - _);
						let t = ie > 0 ? Tn * 1.42 : Tn, n = !!d - +!!u;
						l.gx !== 0 && n === 0 && p && (n = l.ty > 0 ? 1 : -1);
						let r = n * t;
						r !== 0 && (I.facing = r > 0 ? 1 : -1);
						let i = I.vx * l.tx + I.vy * l.ty, o = I.vx * l.gx + I.vy * l.gy, s = I.grounded ? 18 : 12;
						if (i += (r - i) * Math.min(1, s * _), ie > 0 && Math.abs(i) > 220 && Math.hypot(I.x - en, I.y - tn) >= 12 && (sr("speed", !0, .28, 0, 1.15, .88), en = I.x, tn = I.y), I.jumpBuffer > 0 && I.coyoteTimer > 0 ? (o = En, I.grounded = !1, I.coyoteTimer = 0, I.jumpBuffer = 0, I.airJumpsRemaining = +!!e.abilities.doubleJump + +(N > 0), I.squashX = .74, I.squashY = 1.3, Qt += 1, an = .42, en = I.x, tn = I.y, rn = 0, sr("jump", !0, .4, 0, .74, 1.3), dr.push({
							t: Math.round(fr),
							type: "jump",
							x: Math.round(I.x * 10) / 10,
							y: Math.round(I.y * 10) / 10
						}), x.playJump(), Q(I.x + J * l.gx, I.y + J * l.gy, 6, e.theme.inkSecondary, 90)) : (e.abilities.doubleJump || N > 0) && g && !I.grounded && I.coyoteTimer <= 0 && I.airJumpsRemaining > 0 && (--I.airJumpsRemaining, I.jumpBuffer = 0, o = Dn, I.squashX = .72, I.squashY = 1.34, Qt += 1, an = .44, en = I.x, tn = I.y, rn = 0, sr("double_jump", !0, .42, 0, .72, 1.34), dr.push({
							t: Math.round(fr),
							type: "double_jump",
							x: Math.round(I.x * 10) / 10,
							y: Math.round(I.y * 10) / 10
						}), x.playDoubleJump(), Je.current.onDoubleJump?.(), Q(I.x + J * l.gx, I.y + J * l.gy, 10, e.theme.accent, 165), jt.push({
							x: I.x + J * .65 * l.gx,
							y: I.y + J * .65 * l.gy,
							life: 0,
							maxLife: .34,
							maxRadius: 24,
							color: e.theme.accent
						})), !v && o < -180 && (o += wn * (N > 0 ? 1.05 : 1.45) * _), o = Math.min(N > 0 ? 520 : 920, o + wn * (N > 0 && o > 0 ? .62 : 1) * _), I.vx = i * l.tx + o * l.gx, I.vy = i * l.ty + o * l.gy, l.gy !== 0) {
							if (I.x += I.vx * _, ne && ee) {
								let e = ee.x + J + 10, t = ee.x + ee.w - J - 10;
								I.x = Math.max(e, Math.min(t, I.x));
							} else I.x = Math.max(22, Math.min(e.worldWidth - J - 10, I.x));
							for (let t of e.platforms) {
								if (!cr(t) || t.kind === "spring") continue;
								let e = Bn.get(t.id);
								I.x + J > e.x && I.x - J < e.x + t.w && I.y + J - 4 > e.y && I.y - J + 4 < e.y + t.h && (I.vx > 0 ? I.x = e.x - J : I.vx < 0 && (I.x = e.x + t.w + J), I.vx = 0);
							}
						} else {
							I.y += I.vy * _, I.y = Math.max(22, Math.min(e.worldHeight - J - 10, I.y));
							for (let t of e.platforms) {
								if (!cr(t) || t.kind === "spring") continue;
								let e = Bn.get(t.id);
								I.y + J > e.y && I.y - J < e.y + t.h && I.x + J - 4 > e.x && I.x - J + 4 < e.x + t.w && (I.vy > 0 ? I.y = e.y - J : I.vy < 0 && (I.y = e.y + t.h + J), I.vy = 0);
							}
						}
						ae = I.grounded, T = I.x, E = I.y, te = I.vx, O = I.vy, l.gy === 0 ? I.x += I.vx * _ : I.y += I.vy * _, I.grounded = !1, I.standingPlatformId = null;
						let c = [];
						for (let t of e.platforms) {
							if (!cr(t)) continue;
							let e = Bn.get(t.id);
							c.push({
								id: t.id,
								x: e.x,
								y: e.y,
								w: t.w,
								h: t.h,
								kind: t.kind,
								surface: t.surface
							});
						}
						for (let e of Ye) c.push({
							id: e.id,
							x: e.x,
							y: e.y,
							w: e.w,
							h: e.h,
							kind: "solid",
							surface: "ink"
						});
						let f = T * l.gx + E * l.gy;
						for (let t of c) {
							if (!(l.gy === 0 ? I.y + J - 2 > t.y && I.y - J + 2 < t.y + t.h : I.x + J - 2 > t.x && I.x - J + 2 < t.x + t.w)) continue;
							let n = I.x * l.gx + I.y * l.gy, r = I.vx * l.gx + I.vy * l.gy, i = R === 0 ? t.y : R === 1 ? -(t.x + t.w) : R === 2 ? -(t.y + t.h) : t.x, a = R === 0 ? t.y + t.h : R === 1 ? -t.x : R === 2 ? -t.y : t.x + t.w, o = r >= 0 && f + J <= i + 10 && n + J >= i, s = n + J > i && n - J < a;
							if (o || s) {
								let n = (e) => {
									R === 0 ? I.y = e : R === 1 ? I.x = -e : R === 2 ? I.y = -e : I.x = e;
								}, o = R === 1 ? t.x + t.w : R === 3 ? t.x : I.x, s = R === 0 ? t.y : R === 2 ? t.y + t.h : I.y;
								if (t.kind === "spring") {
									n(i - J), l.gx === 0 ? I.vy = On * l.gy : I.vx = On * l.gx, I.grounded = !1, ne = !1, I.airJumpsRemaining = +!!e.abilities.doubleJump, nt = 2, I.squashX = .68, I.squashY = 1.42, Qt += 1, an = .52, en = I.x, tn = I.y, rn = 0, sr("spring", !0, .46, 0, .68, 1.42), Qn(.16), x.playSpring(), Q(l.gx === 0 ? t.x + t.w * .5 : o, l.gy === 0 ? t.y + t.h * .5 : s, 10, e.theme.accent, 160);
									let r = Ae.current?.bgPalette?.premiumFx;
									r && fn(Nt, o, s, r, .92, X);
									continue;
								}
								if (r >= 0) {
									let a = ne;
									ne = !1;
									let c = Math.abs(r);
									if (n(i - J), !ae && c > 115 && !a) {
										let e = Ae.current?.bgPalette?.premiumFx;
										if (e) {
											let t = Math.min(1.15, Math.max(.45, (c - 110) / 520));
											fn(Nt, o, s, e, t, X);
										}
									}
									if (!ae && c > 180) {
										let n = Math.min(1, Math.max(0, (c - 460) / 420));
										I.squashX = 1.24 + n * .14, I.squashY = .8 - n * .1;
										let r = A(), i = r ? r.kind : t.kind === "unstable_ink" ? "ink" : t.surface || null;
										if (i) {
											let e = Math.max(.48, Math.min(1.15, (t.kind === "unstable_ink" ? .48 : .55) + n * .55));
											x.playInkSplash(e, i), or(o, r ? r.surfaceY + 2 : s, i, e), se = !0;
										} else x.playLand();
										!a && n > .05 && !i && Q(o, s, Math.round(4 + n * 6), e.theme.inkSecondary, 100 + n * 65);
									}
									if (l.gx === 0 ? I.vy = 0 : I.vx = 0, I.grounded = !0, I.standingPlatformId = t.id, t.surface ? oe = t.surface : t.kind === "unstable_ink" && (oe = "ink"), t.kind === "crumble") {
										let e = ln.get(t.id);
										e.triggeredAt === null && (e.triggeredAt = m, e.dissolveElapsed = 0);
									}
								} else n(a + J), l.gx === 0 ? I.vy = 0 : I.vx = 0;
							}
						}
					}
					for (let n of e.platforms) {
						if (n.kind !== "unstable_ink") continue;
						let r = gn.get(n.id), i = Bn.get(n.id);
						if (r.dissolvedAt !== null) m - r.dissolvedAt >= 2.35 && (r.dissolvedAt = null, r.integrity = 1, r.dripAccum = 0, r.tickAccum = 0, Q(i.x + n.w * .5, i.y + n.h * .5, 6, e.theme.accent, 70));
						else if (I.grounded && I.standingPlatformId === n.id) {
							let o = (n.dissolveDuration ?? 1) * t.unstableInkDurationScale, s = _ * a;
							for (r.integrity = Math.max(0, r.integrity - s / o), r.lastStoodAt = m, r.dripAccum += s * (4.5 + (1 - r.integrity) * 11), r.tickAccum += s; r.dripAccum >= 1;) {
								--r.dripAccum;
								let t = 45 + Math.random() * 85;
								At.push({
									x: i.x + 8 + Math.random() * Math.max(8, n.w - 16),
									y: l.gy === -1 ? i.y + 2 : i.y + n.h * .5 + (l.gy === 1 ? n.h * .5 - 2 : 0),
									vx: l.gx * t + (Math.random() - .5) * 28,
									vy: l.gy * t + (Math.random() - .5) * 28,
									life: 0,
									maxLife: .34 + Math.random() * .22,
									size: 1.8 + Math.random() * 2.1,
									color: e.theme.isLightBg ? "#0F172A" : r.integrity < .38 ? "#FB7185" : e.theme.accent
								});
							}
							let c = .21 - (1 - r.integrity) * .09;
							if (r.tickAccum >= c && (r.tickAccum = 0, x.playInkDissolveTick(r.integrity)), r.integrity <= 0) {
								r.dissolvedAt = m, x.playInkSplash(.62, "ink"), or(i.x + n.w * .5, i.y + n.h * .5, "ink", .8);
								for (let t = 0; t < 12; t++) {
									let r = 20 + Math.random() * 140;
									At.push({
										x: i.x + t / 11 * n.w,
										y: i.y + Math.random() * n.h,
										vx: l.gx * r + (Math.random() - .5) * 110,
										vy: l.gy * r + (Math.random() - .5) * 110,
										life: 0,
										maxLife: .42 + Math.random() * .25,
										size: 2.2 + Math.random() * 2.4,
										color: e.theme.isLightBg ? "#0F172A" : e.theme.accent
									});
								}
								I.grounded = !1, I.standingPlatformId = null;
							}
						} else r.integrity < 1 && m - r.lastStoodAt > .45 && (r.integrity = Math.min(1, r.integrity + _ * .32));
					}
					Zt > 0 && (Zt = Math.max(0, Zt - _));
					let le = A();
					if (le) {
						if (le.id !== qt) {
							let e = Math.hypot(I.vx, I.vy), t = Math.max(.45, Math.min(1.15, e / 500));
							se || (x.playInkSplash(t, le.kind), or(I.x, le.surfaceY + 2, le.kind, t)), Zt = .16;
						} else Zt <= 0 && Math.hypot(I.vx, I.vy) > 90 && (Zt = .2, x.playLiquidStep(le.kind), or(I.x, le.surfaceY + 2, le.kind, .35));
						qt = le.id, Xt = le.kind;
					} else qt !== null && Xt ? ((Math.abs(I.vy) > 160 || Math.abs(I.vx) > 220) && (x.playInkSplash(.5, Xt), or(I.x + l.gx * J, I.y + l.gy * J, Xt, .48)), qt = null, Xt = null) : oe && Zt <= 0 && Math.abs(I.vx * l.tx + I.vy * l.ty) > 105 && (Zt = .21, x.playLiquidStep(oe), or(I.x + l.gx * J, I.y + l.gy * J, oe, .35));
					if ((l.gy === 1 && I.y > e.worldHeight + 90 || l.gy === -1 && I.y < -180 || l.gx === -1 && I.x < -140 || l.gx === 1 && I.x > e.worldWidth + 140) && _r(), m >= Te && !B) {
						for (let t of e.gravityPrisms ?? []) if (Math.hypot(I.x - t.x, I.y - t.y) < 32) {
							let e = t.targetDir === "down" ? 0 : t.targetDir === "left" ? 1 : t.targetDir === "up" ? 2 : t.targetDir === "right" ? 3 : t.targetDir === "cw" ? (R + 1) % 4 : t.targetDir === "ccw" ? (R + 3) % 4 : (R + 2) % 4;
							if (Te = m + .45, e !== R) {
								R = e;
								let n = dt(e);
								I.grounded = !1, I.standingPlatformId = null, I.vx *= .45, I.vy *= .45, X || (De = t.targetDir === "ccw" ? -.14 : .14), dr.push({
									t: Math.round(fr),
									type: "gravity",
									quad: e
								}), x.playGravityFlip(e !== 0), Qn(.22);
								let r = e === 2 ? "#E879F9" : e === 0 ? "#38BDF8" : "#22D3EE", i = e === 0 ? "Gravity Down!" : e === 1 ? "Gravity Left!" : e === 2 ? "Gravity Up!" : "Gravity Right!";
								Q(t.x, t.y, 16, r, 180), $(t.x - n.gx * 24, t.y - n.gy * 24, i, r);
							}
							break;
						}
					}
					if (!B && m >= zn && e.anomalyPortals?.length) for (let t of e.anomalyPortals) {
						let n = Y.get(t.id) ?? 0;
						if (m < n) continue;
						let r = t.radius ?? 22;
						if (Math.hypot(I.x - t.x, I.y - t.y) < J + r - 2) {
							let n = t.rotateDir === "ccw" ? 3 : 1, r = (R + n) % 4;
							R = r, Te = m + .4, Y.set(t.id, m + (t.cooldown ?? 1.2)), zn = m + .5, X || (De = t.rotateDir === "ccw" ? -.19 : .19);
							let i = I.x, a = I.y, o = typeof t.exitX == "number" && typeof t.exitY == "number";
							o && (I.x = t.exitX, I.y = t.exitY);
							let s = dt(r);
							I.vx = -s.gx * 110 + s.tx * 75, I.vy = -s.gy * 110 + s.ty * 75, I.grounded = !1, I.standingPlatformId = null, I.coyoteTimer = .14, I.airJumpsRemaining = +!!e.abilities.doubleJump + +(N > 0), nt = 2, I.squashX = .74, I.squashY = 1.3, Ht += 1, Ut = I.x, Gt = I.y, Qt += 1, en = I.x, tn = I.y, dr.push({
								t: Math.round(fr),
								type: "gravity",
								quad: r
							}), o && (dr.push({
								t: Math.round(fr),
								type: "warp",
								fromX: Math.round(i * 10) / 10,
								fromY: Math.round(a * 10) / 10,
								toX: Math.round(I.x * 10) / 10,
								toY: Math.round(I.y * 10) / 10
							}), Mt.push({
								x1: i,
								y1: a,
								x2: I.x,
								y2: I.y,
								life: 0,
								maxLife: .44
							})), gr(!0);
							let c = r === 1 ? "#22D3EE" : r === 2 ? "#E879F9" : r === 3 ? "#FBBF24" : "#FB7185";
							x.playGravityFlip(r !== 0), o && x.playInkWarp(), Qn(.28), Q(i, a, 12, "#FB7185", 165), Q(I.x, I.y, 16, c, 200), jt.push({
								x: I.x,
								y: I.y,
								life: 0,
								maxLife: .42,
								maxRadius: 36,
								color: c
							});
							let l = r === 0 ? "Floor · 0°" : r === 1 ? "Left Wall · 90°" : r === 2 ? "Ceiling · 180°" : "Right Wall · 270°";
							$(I.x - s.gx * 26, I.y - s.gy * 26, `${t.rotateDir === "ccw" ? "↺" : "↻"} ${l}`, c);
							break;
						}
					}
					if (!B && m >= ct) for (let t of e.inkStreams ?? []) {
						let n = Math.hypot(I.x - t.x1, I.y - t.y1), r = t.bidirectional ? Math.hypot(I.x - t.x2, I.y - t.y2) : Infinity;
						if (n < 34 || r < 34) {
							let i = r < n, a = i ? t.x2 : t.x1, o = i ? t.y2 : t.y1, s = i ? t.x1 : t.x2, c = i ? t.y1 : t.y2, l = Math.hypot(s - a, c - o), u = t.color ?? e.theme.accent;
							B = {
								id: t.id,
								fromX: a,
								fromY: o,
								ctrlX: (a + s) * .5,
								ctrlY: Math.min(o, c) - Math.min(72, Math.max(36, l * .14)),
								toX: s,
								toY: c,
								t: 0,
								duration: Math.max(.32, Math.min(.68, l / 920)),
								color: u
							}, x.playInkStream(), Q(a, o, 12, u, 165);
							break;
						}
					}
					e.whiteoutChase?.enabled && (lt += e.whiteoutChase.speed * a * _, (e.whiteoutChase.axis === "x" ? I.x - J < lt - 4 : I.y + J > lt + 4) && _r());
					for (let t of e.switches) {
						if (t.kind === "hold_plate" || vn.get(t.id)) continue;
						let e = dt(w(t.mount, 0)), n = t.kind === "seal_pylon" ? t.x - e.gx * 14 : t.x - e.gx * 10, r = t.kind === "seal_pylon" ? t.y - e.gy * 14 : t.y - e.gy * 10;
						if (Math.hypot(I.x - n, I.y - r) < (t.kind === "seal_pylon" ? 38 : 28) && (vn.set(t.id, !0), dr.push({
							t: Math.round(fr),
							type: "switch",
							id: t.id
						}), t.kind === "seal_pylon" ? (x.playSealShatter(), Qn(.34), W = m + .45, H.length = 0, Q(n, r, 22, "#22D3EE", 210), Q(n, r, 12, "#FDE047", 175), $(t.x - e.gx * 34, t.y - e.gy * 34, t.label ? `${t.label} Shattered!` : "Seal Shattered!", "#FDE047")) : (x.playSwitch(), Q(n, r, 14, "#10B981", 160), $(t.x - e.gx * 32, t.y - e.gy * 32, t.kind === "trigger_plate" ? "Bridge Extended" : "Gate Unlocked", "#10B981")), re)) {
							let e = Array.from(vn.entries()).filter(([, e]) => e).map(([e]) => e);
							Je.current.onActivateCheckpoint(re, e);
						}
					}
					if (e.bossEncounter) {
						let t = e.bossEncounter, n = yr.filter((e) => !vn.get(e.id)).length, r = Math.max(0, Math.min(t.maxHp, n));
						if (r !== vt && (vt = r, he({
							name: t.name,
							title: t.title,
							hp: r,
							maxHp: t.maxHp
						})), t.flipsGravityInPhase2 && !gt && r > 0 && r <= Math.ceil(t.maxHp * .5)) {
							gt = !0;
							let e = (C + 2) % 4;
							R !== e && (R = e, Te = m + .5, I.grounded = !1, I.standingPlatformId = null, X || (De = .2), dr.push({
								t: Math.round(fr),
								type: "gravity",
								quad: R
							}), x.playGravityFlip(R !== 0)), Qn(.45), Q(t.x, t.y, 26, "#FDE047", 230), $(t.x, t.y + 56, "PHASE II · GRAVITY INVERTED!", "#FDE047");
						}
						if (r <= 0 && !G) G = !0, H.length = 0, pt.clear(), mt.clear(), R !== C && (R = C, X || (De = -.18), dr.push({
							t: Math.round(fr),
							type: "gravity",
							quad: R
						}), x.playGravityFlip(R !== 0)), x.playBossDefeat(), Qn(.65), Q(t.x, t.y, 40, "#FDE047", 280), Q(t.x, t.y, 28, "#22D3EE", 230), $(t.x, t.y - 32, `${t.name} Vanquished!`, "#34D399");
						else if (r > 0 && (U -= _ * a, U <= 0)) {
							let n = r <= Math.ceil(t.maxHp * .5);
							U = (t.attackInterval ?? 2.6) * (n ? .8 : 1);
							let i = Math.atan2(I.y - t.y, I.x - t.x), a = n ? [
								-.26,
								0,
								.26
							] : [-.18, .18], o = n ? 275 : 235;
							for (let e of a) {
								let n = i + e;
								H.push({
									x: t.x + Math.cos(n) * (t.radius * .65),
									y: t.y + Math.sin(n) * (t.radius * .65),
									vx: Math.cos(n) * o,
									vy: Math.sin(n) * o,
									radius: 8.5,
									life: 0,
									maxLife: 4.5,
									color: t.style === "omega_polytope" ? "#22D3EE" : t.style === "chromatic_weaver" ? "#34D399" : "#FB7185"
								});
							}
							let s = e.platforms.filter((e) => e.kind === "wireframe_floor" && !mt.has(e.id));
							if (s.length > 0) {
								let e = s[Math.floor(Math.random() * s.length)];
								pt.set(e.id, m + 1.15), mt.set(e.id, m + 3.65);
							}
						}
						for (let t = H.length - 1; t >= 0; t--) {
							let n = H[t];
							if (n.life += _ * a, n.x += n.vx * _ * a, n.y += n.vy * _ * a, n.life >= n.maxLife || n.x < -80 || n.x > e.worldWidth + 80 || n.y < -120 || n.y > e.worldHeight + 120) H.splice(t, 1);
							else if (Math.hypot(I.x - n.x, I.y - n.y) < J + n.radius - 2) {
								if (k > 0 || fe > 0) Q(n.x, n.y, 10, "#22D3EE", 160), H.splice(t, 1);
								else {
									_r();
									break;
								}
							}
						}
					}
					for (let t of e.hazards) if (t.kind === "pulse_barrier") {
						let e = Math.max(.5, t.cycleDuration ?? 2.5), n = Math.max(.2, t.activeDuration ?? 1);
						if (((h * a + (t.phaseOffset ?? 0)) % e + e) % e >= n) continue;
						if (t.w > t.h) {
							let e = z && Math.abs(z.y - (t.y + t.h * .5)) < J + t.h * .5 + 10 && z.x + J > t.x && z.x - J < t.x + t.w ? Math.max(t.x + 8, z.x - J - 10) : t.x + t.w;
							if (I.x + J - 2 > t.x && I.x - J + 2 < e && I.y + J - 3 > t.y && I.y - J + 3 < t.y + t.h) {
								k > 0 ? (I.vx = -l.gx * 240, I.vy = -l.gy * 240, Qn(.25), Q(I.x, I.y, 8, "#38BDF8", 140)) : _r();
								break;
							}
						} else {
							let e = z && Math.abs(z.x - (t.x + t.w * .5)) < J + t.w * .5 + 10 && z.y + J > t.y && z.y - J < t.y + t.h ? Math.max(t.y + 8, z.y - J - 10) : t.y + t.h;
							if (I.x + J - 3 > t.x && I.x - J + 3 < t.x + t.w && I.y + J - 2 > t.y && I.y - J + 2 < e) {
								k > 0 ? (I.vx = I.x < t.x + t.w * .5 ? -230 : 230, I.vy = -l.gy * 210, Qn(.25), Q(I.x, I.y, 8, "#38BDF8", 140)) : _r();
								break;
							}
						}
					} else if (t.kind === "saw_orb") {
						let e = Math.sin(h * a * (t.speed ?? 1.8) + (t.phaseOffset ?? 0)) * .5 + .5, n = t.x + t.w * .5 + (t.moveX ?? 0) * e, r = t.y + t.h * .5 + (t.moveY ?? 0) * e, i = t.radius ?? 13;
						if (Math.hypot(I.x - n, I.y - r) < J + i - 3) {
							k > 0 ? (I.vx = -l.gx * 380, I.vy = -l.gy * 380, Qn(.32), Q(n, r, 10, "#38BDF8", 150)) : _r();
							break;
						}
					} else if (t.kind === "ink_warp") {
						let n = X ? 0 : Math.sin(m * 3.1 + (t.phaseOffset ?? 0)) * 5, r = t.x + t.w * .5, i = t.y + t.h * .5 + n, a = t.radius ?? 16, o = Ln.get(t.id) ?? 0;
						if (m >= o && m >= Rn && Math.hypot(I.x - r, I.y - i) < J + a - 2) {
							let n = t.warpRadius ?? 460, a = e.platforms.filter((t) => t.kind === "gate" && !e.switches.some((e) => e.targetPlatformId === t.id && vn.get(e.id))), o = (t, n) => e.platforms.filter((e) => {
								if (!cr(e) || e.kind === "spring" || e.kind === "gate" || e.kind === "ink_pool" || e.kind === "water_pool" || e.id === I.standingPlatformId || e.w < 56 || !n && e.id.includes("_end_")) return !1;
								let o = Bn.get(e.id);
								if (!o) return !1;
								let s = o.x + e.w * .5, c = Math.hypot(s - r, o.y - i);
								if (c < 85 || c > t) return !1;
								let l = Math.min(r, s), u = Math.max(r, s);
								for (let e of a) {
									let t = (Bn.get(e.id)?.x ?? e.x) + e.w * .5;
									if (t > l && t < u) return !1;
								}
								return !0;
							}), s = o(n, !1);
							if (s.length === 0 && (s = o(720, !1)), s.length === 0 && (s = o(760, !0)), s.length > 0) {
								let n = s[Math.floor(Math.random() * s.length)], r = Bn.get(n.id), i = Math.min(28, Math.max(16, n.w * .2)), a = r.x + i, o = Math.max(a, r.x + n.w - i), c = a + (o - a) * .5, l = -1;
								for (let t = 0; t < 5; t++) {
									let n = o > a ? a + (o - a) * (t / 4) : a, i = r.y - J - 4, s = Infinity;
									for (let t of e.hazards) {
										let e = t.x + t.w * .5, r = t.y + t.h * .5, a = Math.hypot(n - e, i - r);
										a < s && (s = a);
									}
									for (let e of Vn) {
										if (!e.alive) continue;
										let t = Math.hypot(n - e.x, i - e.centerY);
										t < s && (s = t);
									}
									s > l && (l = s, c = n);
								}
								let u = r.y - J - 4, d = I.x, f = I.y;
								I.x = c, I.y = u, I.vx *= .25, I.vy = -135, I.grounded = !1, I.standingPlatformId = null, I.coyoteTimer = 0, I.squashX = .72, I.squashY = 1.32, Ht += 1, Ut = c, Gt = u, Qt += 1, en = c, tn = u, Mt.push({
									x1: d,
									y1: f,
									x2: c,
									y2: u,
									life: 0,
									maxLife: .44
								}), jt.push({
									x: d,
									y: f,
									life: 0,
									maxLife: .42,
									maxRadius: 34,
									color: "#C084FC"
								}, {
									x: c,
									y: u,
									life: 0,
									maxLife: .44,
									maxRadius: 38,
									color: "#E879F9"
								}), Q(d, f, 12, "#0B0F1A", 165), Q(d, f, 10, "#C084FC", 190), Q(c, u, 14, "#E879F9", 210), Q(c, u, 8, "#67E8F9", 150), $(c, u - 24, "Ink-Warp!", "#E879F9"), Qn(.32), x.playInkWarp(), dr.push({
									t: Math.round(fr),
									type: "warp",
									fromX: Math.round(d * 10) / 10,
									fromY: Math.round(f * 10) / 10,
									toX: Math.round(c * 10) / 10,
									toY: Math.round(u * 10) / 10
								}), gr(!0), Ln.set(t.id, m + (t.cooldown ?? 2.4)), Rn = m + .9;
								break;
							}
						}
					} else if (I.x + J - 4 > t.x && I.x - J + 4 < t.x + t.w && I.y + J - 3 > t.y && I.y - J + 4 < t.y + t.h) {
						k > 0 ? (I.vx = -l.gx * 380, I.vy = -l.gy * 380, l.gx === -1 ? I.x = t.x + t.w + J + 2 : l.gx === 1 ? I.x = t.x - J - 2 : l.gy === -1 ? I.y = t.y + t.h + J + 2 : I.y = t.y - J - 2, Qn(.36), Q(I.x, I.y, 8, "#38BDF8", 150)) : _r();
						break;
					}
					if (I.deadTimer <= 0) {
						let t = ut(Ie.current);
						for (let n of Vn) {
							if (!n.alive) continue;
							if (n.overlapsDot(I.x, I.y, J)) {
								let r = n.canBeStompedAlong(T, E, I.x, I.y, te, O, l.gx, l.gy);
								if (k > 0 || fe > 0) {
									let t = fe > 0 && k <= 0;
									n.alive = !1, Un.delete(n.def.id), Je.current.onEnemyDefeated?.(), x.playInkBlobEncounter("disperse"), Qn(.22), Q(n.x, n.centerY, 16, t ? "#22D3EE" : e.theme.accent, 190), $(n.x, n.centerY - 16, t ? "Shield · Ink Dispersed" : "Ink Dispersed", t ? "#22D3EE" : e.theme.accent);
								} else t.inkEnemiesKillable && r ? (n.alive = !1, Un.delete(n.def.id), Je.current.onEnemyDefeated?.(), x.playInkBlobEncounter("disperse"), Qn(.2), l.gx === 0 ? (I.y = n.centerY - l.gy * (n.radius + J - 4), I.vy = -l.gy * 420) : (I.x = n.x - l.gx * (n.radius + J - 4), I.vx = -l.gx * 420), I.grounded = !1, I.coyoteTimer = 0, I.squashX = 1.24, I.squashY = .78, e.abilities.doubleJump && (I.airJumpsRemaining = 1), Q(n.x, n.centerY, 12, e.theme.isLightBg ? "#0F172A" : "#1E293B", 175), Q(n.x, n.centerY, 10, e.theme.accent, 195), $(n.x, n.centerY - 16, "Ink Defeated", e.theme.accent)) : (x.playInkBlobEncounter("hit"), _r({ skipSound: !0 }));
								break;
							}
							let r = Math.hypot(I.x - n.x, I.y - n.centerY);
							r < 118 ? !Un.has(n.def.id) && m >= (Hn.get(n.def.id) ?? 0) && (Un.add(n.def.id), Hn.set(n.def.id, m + 4.5), x.playInkBlobEncounter("alert")) : r > 170 && Un.delete(n.def.id);
						}
					}
					for (let t of e.collectibles) {
						if (ze.current[t.id]) continue;
						let e = t.x, n = t.y, r = ge.get(t.id);
						r && (e = r.x, n = r.y);
						let i = I.x - e, a = I.y - n, o = Math.hypot(i, a);
						if (j > 0 && o > 1 && o < 230) {
							let r = Math.min(o, 360 * _);
							e += i / o * r, n += a / o * r, ge.set(t.id, {
								x: e,
								y: n
							});
						}
						if (Math.hypot(I.x - e, I.y - n) < 30) {
							if (ge.delete(t.id), hr += t.points, dr.push({
								t: Math.round(fr),
								type: "collect",
								id: t.id
							}), Je.current.onCollectItem(t.id, t.kind, t.points), t.kind === "coin") x.playCoin(), Q(e, n, 8, "#F59E0B", 130), $(e, n - 12, `+${t.points}`, "#F59E0B");
							else if (t.kind === "prism") x.playPrism(), Q(e, n, 12, "#38BDF8", 160), $(e, n - 14, `+${t.points}`, "#38BDF8");
							else {
								let r = Object.keys(ze.current).filter((e) => e.includes("lumen")).length + 1;
								x.playLumen(r), f = 1, jt.push({
									x: e,
									y: n,
									life: 0,
									maxLife: .72,
									maxRadius: 92,
									color: "#FBBF24"
								}), Q(e, n, 18, "#FBBF24", 200), $(e, n - 16, `+${t.points} Lumen · Fog Recedes`, "#FBBF24");
							}
						}
					}
					for (let t of e.powerUps) {
						let r = In.get(t.id) || 0;
						if (!(m < r) && Math.hypot(I.x - t.x, I.y - t.y) < 30) {
							if (In.set(t.id, m + 12), x.playPowerUp(t.kind), Je.current.onPowerUpCollect?.(), t.kind === "void_blink") {
								n();
								continue;
							}
							let r = $e(t.kind), i = Math.max(t.duration, r?.durationSeconds ?? 8), a = r?.color ?? "#34D399", o = r ? `${r.name}!` : "Power-Up!";
							if (t.kind === "speed") ie = Math.max(ie, i);
							else if (t.kind === "invincible") k = Math.max(k, i);
							else if (t.kind === "magnet") j = Math.max(j, i);
							else if (t.kind === "beacon") M = Math.max(M, i), f = Math.max(f, .9);
							else if (t.kind === "feather") {
								N = Math.max(N, i);
								let t = +!!e.abilities.doubleJump + 1;
								I.airJumpsRemaining = Math.min(t, I.airJumpsRemaining + 1);
							} else t.kind === "shield" ? fe = Math.max(fe, i) : t.kind === "time_dilation" && (P = Math.max(P, i));
							Q(t.x, t.y, 16, a, 180), $(t.x, t.y - 18, o, a);
						}
					}
					for (let t of e.jumpCrystals) {
						let n = _n.get(t.id);
						m >= n.cooldownUntil && Math.hypot(I.x - t.x, I.y - t.y) < 30 && (n.cooldownUntil = m + 2.2, I.airJumpsRemaining = +!!e.abilities.doubleJump, x.playLumen(3), Q(t.x, t.y, 12, "#38BDF8", 150), $(t.x, t.y - 18, "Air Jump!", "#38BDF8"));
					}
					let F = re ? e.checkpoints.findIndex((e) => e.id === re) : -1;
					for (let t = 0; t < e.checkpoints.length; t++) {
						let n = e.checkpoints[t];
						if (t <= F) continue;
						let r = w(n.mount, R), i = dt(r);
						if (Math.hypot(I.x - (n.x - i.gx * 24), I.y - (n.y - i.gy * 24)) < 38) {
							re = n.id, we = r, D = {
								x: n.x - i.gx * 16,
								y: n.y - i.gy * 16
							}, dr.push({
								t: Math.round(fr),
								type: "checkpoint",
								id: n.id
							}), x.playCheckpoint(), Q(n.x - i.gx * 36, n.y - i.gy * 36, 14, "#10B981", 130), $(n.x - i.gx * 52, n.y - i.gy * 52, "Checkpoint Saved", "#10B981");
							let e = Array.from(vn.entries()).filter(([, e]) => e).map(([e]) => e);
							Je.current.onActivateCheckpoint(n.id, e);
							break;
						}
					}
					for (let t of e.loreBeacons) Math.hypot(I.x - t.x, I.y - (t.y - 24)) < 56 && xt !== t.id && (xt = t.id, St = m + 5.6, ce(t.text), x.playDialogueBlip());
					St > 0 && m > St && (St = 0, ce(null)), R !== Ee && (Ee = R, de(R)), nt !== rt && (rt = nt, pe(nt));
					let _e = z ? "active" : m < Pe ? "cooldown" : "ready";
					_e !== Ke && (Ke = _e, me(_e));
					let ve = e.portalLockedBySeals ? yr.filter((e) => !vn.get(e.id)).length : 0, ye = Math.hypot(I.x - e.portal.x, I.y - e.portal.y);
					if (Dt = e.act >= 2 ? Yt(I.x, I.y, e.portal.x, e.portal.y, 240) : 0, e.act >= 2 && Dt > .25 && m >= Ot && (Ot = m + .85, x.playPortalProximityHum(Dt, e.act)), ye < (e.act >= 2 && e.portal.isGreatAperture ? 42 : 38)) {
						if (ve > 0) m >= yt && (yt = m + 1.8, $(e.portal.x, e.portal.y - 46, `Break ${ve} Seal${ve > 1 ? "s" : ""} First!`, "#FB7185"));
						else {
							if (I.completed = !0, e.anomalyGravityRotation && (R = (R + 1) % 4, Ee = R, de(R), X || (De = .22), dr.push({
								t: Math.round(fr),
								type: "gravity",
								quad: R
							}), x.playGravityFlip(R !== 0)), wt = 0, Tt = I.x, Et = I.y, Mr(!0), x.playInkPortal(e.visualArchetype ?? e.index, e.theme, !!e.portal.isGreatAperture, e.act), e.act >= 2 && !X) {
								Qn(e.act >= 4 ? .4 : e.act === 3 ? .34 : .26);
								let t = e.act >= 4 ? 22 : e.act === 3 ? 18 : 14;
								for (let n = 0; n < t; n++) {
									let r = n / t * Math.PI * 2, i = (e.act >= 3 ? 95 : 75) + Math.random() * 120;
									Pt.push({
										x: e.portal.x + Math.cos(r) * 30,
										y: e.portal.y + Math.sin(r) * 30,
										vx: -Math.cos(r) * i * .55 - Math.sin(r) * i * .7,
										vy: -Math.sin(r) * i * .55 + Math.cos(r) * i * .7,
										life: 0,
										maxLife: .52 + Math.random() * .24,
										size: (e.act >= 3 ? 2.7 : 2.4) + Math.random() * 1.9,
										kind: "light",
										color: e.act >= 4 ? n % 3 == 0 ? "#67E8F9" : n % 3 == 1 ? "#34D399" : "#FDE047" : e.act === 3 ? n % 2 == 0 ? "#FDE68A" : "#C084FC" : n % 2 == 0 ? e.theme.accent : "#BAE6FD",
										glowColor: e.theme.dotGlow,
										gravity: 0,
										rot: r,
										rotSpeed: 6
									});
								}
							}
							Q(e.portal.x, e.portal.y, e.act >= 3 ? 44 : e.act >= 2 ? 36 : 28, e.act >= 4 ? "#67E8F9" : e.theme.accent, e.act >= 3 ? 330 : e.act >= 2 ? 290 : 260), kt !== null && window.clearTimeout(kt), gr(!0), kt = window.setTimeout(() => {
								kt = null, gr(!0);
								let t = bn(ur), n = {
									version: 1,
									chapterIndex: e.index,
									durationSeconds: t.length > 0 ? t[t.length - 1][0] / 1e3 : Math.round(fr) / 1e3,
									deaths: mr,
									score: hr,
									difficulty: Ie.current,
									equippedDotSkin: ke.current?.id ?? null,
									equippedBgSkin: Ae.current?.id ?? null,
									initiallyCollectedIds: lr,
									frames: t,
									events: dr
								};
								Je.current.onCompleteChapter(n);
							}, Math.round(Ct * 1e3));
						}
					}
				} else if (I.completed && e.act >= 2) {
					wt = Math.min(Ct, wt + _);
					let t = Math.min(1, wt / Ct), n = t * t * (3 - 2 * t), r = 1 - n, i = Tt - e.portal.x, a = Et - e.portal.y, o = X ? 0 : n * Math.PI * 1.45;
					I.x = e.portal.x + (i * Math.cos(o) - a * Math.sin(o)) * r, I.y = e.portal.y + (i * Math.sin(o) + a * Math.cos(o)) * r;
					let s = Math.max(.14, 1 - n * .84);
					I.squashX = s, I.squashY = s;
				}
				Mr(), I.squashX += (1 - I.squashX) * Math.min(1, 14 * _), I.squashY += (1 - I.squashY) * Math.min(1, 14 * _), I.blinkTimer -= _, I.blinkTimer < -.11 && (I.blinkTimer = 2.2 + Math.random() * 2.5), gr(I.completed);
			}
			if (E > 0) {
				if (!X && I.deadTimer <= 0 && !I.completed) {
					let t = Math.hypot(I.vx, I.vy), n = t > 28 ? Math.min(64, 12 + t / Tn * 24) : 2.2;
					for (Ft += n * E; Ft >= 1;) {
						--Ft;
						let n = t > 28, r = n && Math.random() < .46 ? "ink" : "light", i = n ? -I.vx / t : 0, a = n ? -I.vy / t : -1, o = n ? Math.atan2(a, i) + (Math.random() - .5) * 2.1 : Math.random() * Math.PI * 2, s = J * (.55 + Math.random() * .6), c = Math.random() < .5 ? -1 : 1, l = n ? 18 + Math.random() * 42 : 6 + Math.random() * 14, u = i * l * .65 + -a * c * (8 + Math.random() * 20) + (Math.random() - .5) * 18, d = a * l * .65 + i * c * (8 + Math.random() * 20) + (r === "light" ? -14 - Math.random() * 18 : -4 + Math.random() * 14), f = Oe.current, p = ke.current?.dotPalette, m = p?.trailRimColor ?? (f.isLightBg ? "#D97706" : "#FDE68A"), h = f.dotGlow;
						ie > 0 ? (m = "#34D399", h = "rgba(52, 211, 153, 0.42)") : k > 0 ? (m = "#60A5FA", h = "rgba(96, 165, 250, 0.42)") : fe > 0 ? (m = "#22D3EE", h = "rgba(34, 211, 238, 0.44)") : P > 0 ? (m = "#818CF8", h = "rgba(129, 140, 248, 0.44)") : M > 0 ? (m = "#FDE047", h = "rgba(253, 224, 71, 0.48)") : N > 0 ? (m = "#A78BFA", h = "rgba(167, 139, 250, 0.42)") : j > 0 ? (m = "#F59E0B", h = "rgba(245, 158, 11, 0.42)") : e.abilities.phaseShift && (m = L ? "#FDBA74" : "#7DD3FC", h = L ? "rgba(251, 146, 60, 0.4)" : "rgba(56, 189, 248, 0.4)"), Pt.length >= 72 && Pt.shift(), Pt.push({
							x: I.x + Math.cos(o) * s,
							y: I.y + Math.sin(o) * s,
							vx: u,
							vy: d,
							life: 0,
							maxLife: r === "light" ? .42 + Math.random() * .34 : .32 + Math.random() * .24,
							size: r === "light" ? 2.8 + Math.random() * 2.2 : 1.9 + Math.random() * 1.9,
							kind: r,
							color: r === "ink" ? p?.trailInkColor ?? (f.isLightBg ? "#0F172A" : "#1E293B") : m,
							glowColor: r === "ink" ? f.isLightBg ? "rgba(15, 23, 42, 0.22)" : f.dotColor : h,
							gravity: r === "light" ? -44 : 135,
							rot: Math.random() * Math.PI,
							rotSpeed: (Math.random() - .5) * 5.2
						});
					}
				}
				for (let e = Pt.length - 1; e >= 0; e--) {
					let t = Pt[e];
					t.life += E, t.vx *= Math.exp(-3.2 * E), t.vy = t.vy * Math.exp(-2.6 * E) + t.gravity * E, t.x += t.vx * E, t.y += t.vy * E, t.rot += t.rotSpeed * E, t.life >= t.maxLife && Pt.splice(e, 1);
				}
				if (at(ke.current?.id) && !X && I.deadTimer <= 0 && !I.completed) {
					let e = Math.hypot(I.vx, I.vy), t = e > 22, n = t ? Math.min(44, 14 + e / Tn * 26) : 10.5;
					Rt += n * E;
					let r = st(ke.current?.id), i = ke.current?.dotPalette?.auraRgb ?? "232, 121, 249";
					for (; Rt >= 1;) {
						--Rt, It.length >= 92 && It.shift();
						let n = t ? -I.vx / e : -I.facing, a = t ? -I.vy / e : -.35, o = -a, s = n, c = (Math.random() - .5) * (t ? 15 : 22), l = J * (.55 + Math.random() * .65), u = I.x + n * l + o * c, d = I.y + a * l + s * c + (t ? 0 : (Math.random() - .3) * 6), f = t ? 18 + Math.random() * 34 : 6 + Math.random() * 14, p = Math.floor(Math.random() * r.particleColors.length), m = r.particleColors[p];
						It.push({
							x: u,
							y: d,
							vx: n * f + o * (Math.random() - .5) * 22,
							vy: a * f * .65 - (14 + Math.random() * 20),
							life: 0,
							maxLife: t ? .68 + Math.random() * .48 : .85 + Math.random() * .45,
							size: 2.1 + Math.random() * 2.5,
							phase: Math.random() * Math.PI * 2,
							floatAmp: 10 + Math.random() * 18,
							floatFreq: 3.2 + Math.random() * 2.8,
							color: m,
							glowColor: `rgba(${i}, 0.48)`,
							shape: Math.random() < .36 ? "diamond" : "orb"
						});
					}
				}
				for (let e = It.length - 1; e >= 0; e--) {
					let t = It[e];
					if (t.life += E, t.life >= t.maxLife) {
						It.splice(e, 1);
						continue;
					}
					t.vx *= Math.exp(-2.1 * E), t.vy = t.vy * Math.exp(-1.7 * E) - 24 * E;
					let n = Math.sin(m * t.floatFreq + t.phase) * t.floatAmp;
					t.x += (t.vx + n) * E, t.y += t.vy * E;
				}
				for (let e = At.length - 1; e >= 0; e--) {
					let t = At[e];
					t.life += E, t.x += t.vx * E, t.y += t.vy * E, t.vy += 320 * E, t.life >= t.maxLife && At.splice(e, 1);
				}
				for (let e = jt.length - 1; e >= 0; e--) {
					let t = jt[e];
					t.life += E, t.life >= t.maxLife && jt.splice(e, 1);
				}
				for (let e = Mt.length - 1; e >= 0; e--) {
					let t = Mt[e];
					t.life += E, t.life >= t.maxLife && Mt.splice(e, 1);
				}
				pn(Nt, E);
				for (let e = zt.length - 1; e >= 0; e--) {
					let t = zt[e];
					t.life += E, t.y -= 28 * E, t.life >= t.maxLife && zt.splice(e, 1);
				}
				if (!X && I.deadTimer <= 0 && !I.completed) {
					let t = Math.hypot(I.vx, I.vy);
					if (t <= 24) Kt += E, Kt > .08 && (Ht += 1, Ut = I.x, Gt = I.y);
					else if (Kt = 0, Math.hypot(I.x - Ut, I.y - Gt) >= 5) {
						Vt.length >= 76 && Vt.shift();
						let n = Oe.current, r = ke.current?.dotPalette, i = ie > 0 ? "#34D399" : k > 0 ? "#60A5FA" : fe > 0 ? "#22D3EE" : P > 0 ? "#818CF8" : M > 0 ? "#FDE047" : N > 0 ? "#A78BFA" : j > 0 ? "#F59E0B" : e.abilities.phaseShift ? L ? "#FB923C" : "#38BDF8" : r?.trailRimColor ?? n.accent;
						Vt.push({
							x: I.x,
							y: I.y + (I.grounded ? 2 : 0),
							vx: I.vx,
							vy: I.vy,
							life: 0,
							maxLife: .42,
							radius: J * Math.min(.86, .56 + t / Tn * .24),
							strokeId: Ht,
							inkColor: r?.trailInkColor ?? (n.isLightBg ? "#1E293B" : n.inkPrimary),
							bleedColor: i,
							grounded: I.grounded
						}), Ut = I.x, Gt = I.y;
					}
				}
				for (let e = Vt.length - 1; e >= 0; e--) {
					let t = Vt[e];
					if (t.life += E, t.life >= t.maxLife) {
						Vt.splice(e, 1);
						continue;
					}
					let n = Math.exp(-9.5 * E);
					t.vx *= n, t.vy *= n, t.x += t.vx * .045 * E, t.y += t.vy * .03 * E;
				}
				if (an = Math.max(0, an - E), I.deadTimer <= 0 && !I.completed) {
					if (!I.grounded && !cn && an <= 0 && (Qt += 1, en = I.x, tn = I.y, rn = 0), !I.grounded && (an > 0 || I.vy < -110 || I.vy > 340)) {
						let e = Math.hypot(I.x - en, I.y - tn);
						if (e >= 7) {
							rn += e;
							let t = rn >= 22;
							t && (rn = 0);
							let n = Math.atan2(I.vy, I.vx) * .25;
							sr("jump", t, an > 0 ? .36 : .28, n, I.squashX, I.squashY), en = I.x, tn = I.y;
						}
					}
					cn = !I.grounded;
				}
				let t = Cn(e.visualArchetype ?? e.index, L);
				for (let e = Bt.length - 1; e >= 0; e--) {
					let n = Bt[e];
					if (n.life += E, n.life >= n.maxLife) {
						Bt.splice(e, 1);
						continue;
					}
					let r = n.life / n.maxLife, i = Math.exp(-t.drag * n.dragScale * E);
					n.vx *= i, n.vy *= i, n.vy += t.gravity * n.dragScale * E, n.vx += t.windX * (.4 + .8 * r) * E;
					let a = m * t.swirlFreq + n.wobbleSeed + r * 4.2, o = t.curlStrength * (.35 + .9 * r), s = Math.hypot(n.vx, n.vy);
					if (s > 4) {
						let e = -n.vy / s * n.curlSign, t = n.vx / s * n.curlSign, r = Math.cos(a);
						n.vx += (e * o * .72 + Math.sin(a) * o * .42) * E, n.vy += (t * o * .72 + r * o * .42) * E;
					} else n.vx += Math.sin(a) * o * .68 * n.curlSign * E, n.vy += Math.cos(a * .9) * o * .56 * E;
					n.x += n.vx * E, n.y += n.vy * E, n.angle += n.angVel * (.5 + .8 * r) * E, n.radius += t.diffusionRate * (.45 + .8 * r) * E;
					let c = Math.min(.45, s * .0022);
					n.squashX += (1 + c - n.squashX) * Math.min(1, 5.5 * E), n.squashY += (1 - c * .55 - n.squashY) * Math.min(1, 5.5 * E);
				}
				if (X) qn = 0, Jn = 0;
				else {
					let e = Math.max(-68, Math.min(68, -I.vx * .145)), t = Math.max(-44, Math.min(44, -I.vy * .085)), n = 1 - Math.exp(-6.2 * E);
					qn += (e - qn) * n, Jn += (t - Jn) * n;
					for (let e of Xn) e.x += (e.driftX + Math.sin(m * .7 + e.phase) * 5) * E, e.y += (e.driftY + Math.cos(m * .55 + e.phase) * 3.5) * E;
					for (let e of Zn) e.x += -I.vx * (.42 + e.depth * .48) * E, e.y += -I.vy * (.28 + e.depth * .36) * E;
				}
				Yn = Math.max(0, Yn - E * 2.4);
			}
			Math.abs(De) > 8e-4 ? (De *= Math.exp(-5.8 * _), Math.abs(De) < 8e-4 && (De = 0)) : De = 0, Z.clear();
			let O = y(I.x, I.y, b, S), ae = ne ? 14 : T ? 10.5 : 7.5;
			if (te ? (Gn = O.targetX, Kn = O.targetY) : (Gn += (O.targetX - Gn) * Math.min(1, ae * _), Kn += (O.targetY - Kn) * Math.min(1, ae * _)), I.deadTimer <= 0 && !I.completed) {
				let e = I.y - Kn;
				if (e > O.safeBottomScreenY) {
					let e = Math.min(O.maxCamY, I.y - O.safeBottomScreenY);
					e > Kn && (Kn = ne ? e : Kn + (e - Kn) * Math.min(1, 20 * _));
				} else if (e < O.safeTopScreenY) {
					let e = Math.max(0, I.y - O.safeTopScreenY);
					e < Kn && (Kn = ne ? e : Kn + (e - Kn) * Math.min(1, 20 * _));
				}
				let t = Math.min(130, b * .24), n = Math.max(b - 130, b * .76), r = I.x - Gn;
				if (r < t) {
					let e = Math.max(0, I.x - t);
					e < Gn && (Gn += (e - Gn) * Math.min(1, 18 * _));
				} else if (r > n) {
					let e = Math.min(O.maxCamX, I.x - n);
					e > Gn && (Gn += (e - Gn) * Math.min(1, 18 * _));
				}
			}
			let oe = Yn * Yn, se = oe * 7 * (Math.sin(m * 57) * .65 + (Math.random() * 2 - 1) * .35), A = oe * 7 * (Math.cos(m * 63) * .65 + (Math.random() * 2 - 1) * .35);
			ye += (+!!L - ye) * Math.min(1, 5.5 * _);
			let Le = ie > 0 ? Math.min(1, ie / 2) : 0, Be = Oe.current, Ue = ke.current?.dotPalette, Ze = Ae.current?.bgPalette, Qe = Dr(), et = Math.max(0, Math.min(1, (e.stageNumber - 1 + Qe) / Math.max(1, e.stageTotal)));
			bt += (et - bt) * Math.min(1, 3.2 * _), p += (Qe - p) * Math.min(1, 2.6 * _), f = Math.max(0, f - _ * .44);
			let it = a?.active ? a.render(X ? 0 : m, Gn - qn * .45, Kn - Jn * .45, ye, Le, bt, e.act) : !1;
			if (n.save(), n.scale(v, v), it) n.clearRect(0, 0, b, S);
			else {
				let t = Wt(Be, e.act, bt), r = n.createLinearGradient(0, 0, 0, S);
				r.addColorStop(0, t.topColor), r.addColorStop(1, t.bottomColor), n.fillStyle = r, n.fillRect(0, 0, b, S);
				let i = n.createLinearGradient(0, S * .35, 0, S);
				i.addColorStop(0, "rgba(0, 0, 0, 0)"), i.addColorStop(1, t.horizonTint), n.fillStyle = i, n.fillRect(0, S * .35, b, S * .65);
			}
			Ze?.premiumFx && hn(n, b, S, m, Gn, Kn, Ze.premiumFx, X);
			let ft = (-(Gn * .08 - qn * .15) % 480 + 480) % 480, _t = -(Kn * .04) + Jn * .15, K = S * .84 + _t, Lt = e.visualArchetype ?? e.index;
			n.save();
			for (let e = ft - 480; e < b + 480; e += 480) if (Lt === 0) n.fillStyle = "rgba(30, 41, 59, 0.05)", n.fillRect(e + 24, K - 190, 96, 300), n.fillRect(e + 148, K - 260, 74, 370), n.fillRect(e + 258, K - 145, 118, 255), n.fillRect(e + 394, K - 220, 62, 330), n.strokeStyle = "rgba(30, 41, 59, 0.10)", n.lineWidth = 1, n.beginPath(), n.moveTo(e + 24, K - 190), n.lineTo(e + 120, K - 190), n.moveTo(e + 185, K - 260), n.lineTo(e + 185, K - 315), n.arc(e + 317, K - 145, 42, Math.PI, 0), n.stroke(), n.fillStyle = "rgba(217, 119, 6, 0.12)", n.beginPath(), n.arc(e + 185, K - 315, 3, 0, Math.PI * 2), n.fill();
			else if (Lt === 1) n.fillStyle = "rgba(15, 36, 62, 0.55)", n.beginPath(), n.moveTo(e, S + 80), n.lineTo(e + 45, K - 230), n.lineTo(e + 145, K - 230), n.lineTo(e + 195, K - 120), n.lineTo(e + 295, K - 285), n.lineTo(e + 395, K - 255), n.lineTo(e + 480, S + 80), n.closePath(), n.fill(), n.strokeStyle = "rgba(96, 165, 250, 0.13)", n.lineWidth = 1, n.beginPath(), n.moveTo(e + 45, K - 230), n.lineTo(e + 195, K - 120), n.lineTo(e + 295, K - 285), n.moveTo(e + 145, K - 230), n.lineTo(e + 295, K - 285), n.lineTo(e + 395, K - 255), n.stroke();
			else if (Lt === 2) {
				let t = L ? .055 : .14, r = L ? .14 : .055;
				n.strokeStyle = `rgba(56, 189, 248, ${t})`, n.lineWidth = 1.4, n.beginPath(), n.rect(e + 36, K - 245, 132, 340), n.arc(e + 102, K - 245, 66, Math.PI, 0), n.stroke(), n.strokeStyle = `rgba(251, 146, 60, ${r})`, n.beginPath(), n.rect(e + 220, K - 290, 150, 385), n.arc(e + 295, K - 290, 75, Math.PI, 0), n.moveTo(e + 295, K - 365), n.lineTo(e + 295, K + 60), n.stroke();
			} else if (Lt === 6) {
				n.fillStyle = "rgba(255, 255, 255, 0.035)", n.fillRect(e + 40, K - 330, 76, 440), n.fillRect(e + 318, K - 280, 94, 390), n.strokeStyle = "rgba(251, 191, 36, 0.14)", n.lineWidth = 1.1;
				let t = e + 218, r = K - 210;
				n.beginPath(), n.moveTo(t, r - 95), n.lineTo(t + 64, r), n.lineTo(t, r + 95), n.lineTo(t - 64, r), n.closePath(), n.stroke(), n.strokeStyle = "rgba(255, 255, 255, 0.10)", n.strokeRect(t - 38, r - 38, 76, 76);
			} else if (Lt === 7) n.fillStyle = "rgba(103, 232, 249, 0.045)", n.beginPath(), n.moveTo(e + 86, K - 340), n.lineTo(e + 122, K - 265), n.lineTo(e + 86, K - 115), n.lineTo(e + 50, K - 265), n.closePath(), n.fill(), n.strokeStyle = "rgba(253, 224, 71, 0.14)", n.lineWidth = 1.25, n.beginPath(), n.arc(e + 250, K - 220, 96, Math.PI, 0), n.moveTo(e + 154, K - 220), n.lineTo(e + 154, K + 70), n.moveTo(e + 346, K - 220), n.lineTo(e + 346, K + 70), n.stroke(), n.strokeStyle = "rgba(103, 232, 249, 0.16)", n.beginPath(), n.ellipse(e + 250, K - 235, 118, 28, -.18, 0, Math.PI * 2), n.stroke();
			else if (Lt === 8) {
				n.fillStyle = "rgba(94, 234, 212, 0.04)", n.fillRect(e + 34, K - 350, 56, 460), n.fillRect(e + 350, K - 310, 62, 420);
				let t = e + 224, r = K - 225;
				n.strokeStyle = "rgba(253, 224, 71, 0.16)", n.lineWidth = 1.2, n.beginPath(), n.arc(t, r, 84, 0, Math.PI * 2), n.stroke(), n.strokeStyle = "rgba(94, 234, 212, 0.15)", n.beginPath(), n.ellipse(t, r, 108, 34, .35, 0, Math.PI * 2), n.ellipse(t, r, 108, 34, -.35, 0, Math.PI * 2), n.stroke(), n.beginPath(), n.moveTo(t, r - 110), n.lineTo(t, r + 110), n.moveTo(t - 110, r), n.lineTo(t + 110, r), n.stroke();
			} else if (Lt === 9) {
				n.strokeStyle = Be.isLightBg ? "rgba(15, 23, 42, 0.14)" : "rgba(251, 113, 133, 0.18)", n.lineWidth = 1.25, n.setLineDash([7, 6]), n.strokeRect(e + 36, K - 300, 128, 220), n.strokeRect(e + 276, K - 250, 140, 260), n.setLineDash([]), n.strokeStyle = Be.isLightBg ? "rgba(225, 29, 72, 0.14)" : "rgba(248, 250, 252, 0.14)", n.beginPath(), n.moveTo(e + 195, K - 340), n.lineTo(e + 195, K + 90);
				for (let t = -300; t <= 60; t += 36) n.moveTo(e + 188, K + t), n.lineTo(e + 202, K + t);
				n.stroke();
			} else if (Lt === 10) {
				n.fillStyle = "rgba(52, 211, 153, 0.045)", n.fillRect(e + 28, K - 355, 62, 465), n.fillRect(e + 365, K - 320, 62, 430);
				let t = e + 228, r = K - 220;
				n.strokeStyle = "rgba(52, 211, 153, 0.19)", n.lineWidth = 1.3, n.beginPath(), n.ellipse(t, r, 116, 36, .42, 0, Math.PI * 2), n.ellipse(t, r, 116, 36, -.42, 0, Math.PI * 2), n.stroke(), n.strokeStyle = "rgba(253, 224, 71, 0.18)", n.beginPath(), n.arc(t, r, 76, 0, Math.PI * 2), n.stroke();
			} else n.fillStyle = "rgba(148, 163, 184, 0.045)", n.fillRect(e + 44, K - 310, 84, 420), n.fillRect(e + 286, K - 265, 102, 375), n.strokeStyle = "rgba(251, 191, 36, 0.11)", n.lineWidth = 1.1, n.strokeRect(e + 160, K - 280, 96, 180), n.strokeRect(e + 174, K - 262, 68, 144), n.beginPath(), n.moveTo(e + 160, K - 280), n.lineTo(e + 174, K - 262), n.moveTo(e + 256, K - 280), n.lineTo(e + 242, K - 262), n.stroke();
			n.restore();
			let Jt = (-(Gn * .22 - qn * .35) % 56 + 56) % 56, $t = (-(Kn * .22 - Jn * .35) % 56 + 56) % 56;
			n.strokeStyle = Be.gridColor, n.lineWidth = 1, n.beginPath();
			for (let e = Jt; e < b; e += 56) n.moveTo(e, 0), n.lineTo(e, S);
			for (let e = $t; e < S; e += 56) n.moveTo(0, e), n.lineTo(b, e);
			if (n.stroke(), e.theme.depthHint > 0) {
				let t = e.theme.depthHint, r = [
					{
						verts: Nn,
						edges: Pn,
						x: b * .25 - Gn * .14 + qn * .35,
						y: S * .32 - Kn * .05 + Jn * .35,
						scale: 72,
						speed: .35
					},
					{
						verts: jn,
						edges: Mn,
						x: b * .78 - Gn * .19 + qn * .35,
						y: S * .42 - Kn * .06 + Jn * .35,
						scale: 88,
						speed: .24
					},
					{
						verts: Nn,
						edges: Pn,
						x: b * 1.25 - Gn * .16 + qn * .35,
						y: S * .28 - Kn * .05 + Jn * .35,
						scale: 62,
						speed: .42
					}
				];
				n.strokeStyle = t > 1.2 ? "rgba(232, 121, 249, 0.24)" : t > .7 ? `rgba(251, 191, 36, ${.18 * t})` : `rgba(148, 163, 184, ${.22 * t})`, n.lineWidth = 1.2;
				for (let e of r) {
					let t = (e.x % (b + 400) + (b + 400)) % (b + 400) - 200, r = e.verts.map((n) => Fn(n, m * e.speed + .4, m * (e.speed * 1.3), e.scale, t, e.y));
					n.beginPath();
					for (let [t, i] of e.edges) n.moveTo(r[t][0], r[t][1]), n.lineTo(r[i][0], r[i][1]);
					n.stroke();
				}
				if (t > 1.2) {
					let t = ((b * .52 - Gn * .12 + qn * .35) % (b + 420) + (b + 420)) % (b + 420) - 210, r = S * .34 - Kn * .04 + Jn * .35, i = m * .45, a = m * .31, o = [];
					for (let e = 0; e < 16; e++) {
						let n = e & 1 ? 1 : -1, s = e & 2 ? 1 : -1, c = e & 4 ? 1 : -1, l = e & 8 ? 1 : -1, u = n * Math.cos(i) - l * Math.sin(i), d = n * Math.sin(i) + l * Math.cos(i), f = s * Math.cos(a) - c * Math.sin(a), p = s * Math.sin(a) + c * Math.cos(a), m = 2.6 / (2.6 - d * .55), h = u * m, g = f * m, _ = 3.6 / (3.6 + p * m * .35);
						o.push([t + h * 68 * _, r + g * 68 * _]);
					}
					n.strokeStyle = e.act === 6 ? "rgba(52, 211, 153, 0.32)" : e.act === 5 ? "rgba(251, 113, 133, 0.30)" : e.act === 4 ? "rgba(103, 232, 249, 0.30)" : "rgba(192, 132, 252, 0.28)", n.lineWidth = 1.3, n.beginPath();
					for (let e = 0; e < 16; e++) for (let t = 0; t < 4; t++) {
						let r = e ^ 1 << t;
						r > e && (n.moveTo(o[e][0], o[e][1]), n.lineTo(o[r][0], o[r][1]));
					}
					n.stroke(), e.act >= 4 && (n.strokeStyle = e.act === 5 ? "rgba(251, 113, 133, 0.24)" : "rgba(253, 224, 71, 0.24)", n.lineWidth = 1.1, n.beginPath(), n.ellipse(t, r, 94, 24, m * .22, 0, Math.PI * 2), n.stroke());
				}
			}
			let un = (-(Gn * .42 - qn * .6) % 340 + 340) % 340, dn = -(Kn * .18) + Jn * .6;
			n.save(), n.strokeStyle = e.theme.isLightBg ? "rgba(30, 41, 59, 0.075)" : "rgba(148, 163, 184, 0.075)", n.fillStyle = e.theme.isLightBg ? "rgba(30, 41, 59, 0.03)" : "rgba(148, 163, 184, 0.03)", n.lineWidth = 1;
			for (let e = un - 340; e < b + 340; e += 340) {
				n.fillRect(e + 40, 0, 14, S), n.beginPath(), n.moveTo(e + 47, 0), n.lineTo(e + 47, S), n.moveTo(e + 210, Math.max(0, 40 + dn % 90)), n.lineTo(e + 210, S);
				for (let t = 48 + (dn % 72 + 72) % 72; t < S; t += 72) n.moveTo(e + 40, t), n.lineTo(e + 58, t);
				n.stroke();
			}
			n.restore();
			let yn = b + 40, Wn = S + 40, er = Math.hypot(I.vx, I.vy);
			if (!X && er > 115) {
				let t = Math.min(1, (er - 115) / 360), r = -I.vx / er, i = -I.vy / er;
				n.save(), n.lineCap = "round", n.lineWidth = 1.2, n.strokeStyle = e.theme.isLightBg ? `rgba(30, 41, 59, ${(.14 * t).toFixed(3)})` : `rgba(226, 232, 240, ${(.18 * t).toFixed(3)})`, n.beginPath();
				for (let e of Zn) {
					let a = ((e.x - Gn * (.28 + e.depth * .45) + qn * .7) % yn + yn) % yn - 20, o = ((e.y - Kn * (.2 + e.depth * .35) + Jn * .65) % Wn + Wn) % Wn - 20, s = e.length * (.45 + t * .9);
					n.moveTo(a, o), n.lineTo(a + r * s, o + i * s);
				}
				n.stroke(), n.restore();
			}
			n.save();
			for (let t of Xn) {
				let r = ((t.x - Gn * (.14 + t.depth * .38) + qn * (.22 + t.depth * .52)) % yn + yn) % yn - 20, i = ((t.y - Kn * (.12 + t.depth * .3) + Jn * (.18 + t.depth * .45)) % Wn + Wn) % Wn - 20, a = X ? .85 : .65 + .35 * Math.sin(m * 1.4 + t.phase), o = (.09 + t.depth * .16) * a;
				n.fillStyle = e.theme.isLightBg ? `rgba(180, 83, 9, ${o.toFixed(3)})` : `rgba(226, 232, 240, ${o.toFixed(3)})`, n.beginPath(), n.arc(r, i, t.size, 0, Math.PI * 2), n.fill();
			}
			n.restore();
			let tr = e.act >= 2 && I.completed ? Math.min(1, wt / Ct) : 0, nr = !X && tr > 0 ? 1 + (1 - (1 - tr) ** 2) * .085 : 1;
			if (n.save(), !X && Math.abs(De) > .001 && (n.translate(b * .5, S * .5), n.rotate(De), n.translate(-b * .5, -S * .5)), nr > 1.0005) {
				let t = Math.max(0, Math.min(b, e.portal.x - Gn + se)), r = Math.max(0, Math.min(S, e.portal.y - Kn + A));
				n.translate(t, r), n.scale(nr, nr), n.translate(-t, -r);
			}
			n.translate(-Gn + se, -Kn + A);
			for (let t of e.switches) {
				let r = Bn.get(t.targetPlatformId), i = e.platforms.find((e) => e.id === t.targetPlatformId);
				if (r && i) {
					let e = !!vn.get(t.id), a = dt(w(t.mount, 0));
					n.save(), n.setLineDash([6, 6]), n.strokeStyle = e ? "rgba(16, 185, 129, 0.45)" : "rgba(245, 158, 11, 0.32)", n.lineWidth = 1.5, n.beginPath(), n.moveTo(t.x - a.gx * 8, t.y - a.gy * 8), n.lineTo(r.x + i.w * .5, r.y + i.h * .5), n.stroke(), n.restore();
				}
			}
			let rr = e.theme.depthHint * 14;
			for (let t of e.platforms) {
				let r = Bn.get(t.id), i = cr(t);
				if (t.kind === "crumble" && ln.get(t.id).brokenAt !== null) {
					n.save(), n.setLineDash([4, 4]), n.strokeStyle = "rgba(148, 163, 184, 0.28)", n.strokeRect(r.x, r.y, t.w, t.h), n.restore();
					continue;
				}
				if (t.kind === "unstable_ink") {
					let i = gn.get(t.id);
					if (i.dissolvedAt !== null) {
						let a = m - i.dissolvedAt, o = a > 1.8 ? Math.min(1, (a - 1.8) / .55) : 0;
						if (n.save(), n.setLineDash([4, 5]), n.strokeStyle = e.theme.isLightBg ? `rgba(15, 23, 42, ${(.18 + o * .28).toFixed(3)})` : `rgba(148, 163, 184, ${(.22 + o * .34).toFixed(3)})`, n.lineWidth = 1.4, n.strokeRect(r.x, r.y, t.w, t.h), o > 0) {
							n.fillStyle = e.theme.isLightBg ? `rgba(15, 23, 42, ${(o * .22).toFixed(3)})` : `rgba(255, 255, 255, ${(o * .12).toFixed(3)})`;
							let i = t.w * o;
							n.fillRect(r.x + (t.w - i) * .5, r.y + 4, i, t.h - 8);
						}
						n.restore();
						continue;
					}
					let a = i.integrity, o = 1 - a, s = !X && o > .05 ? (Math.random() - .5) * (1.2 + o * 3.4) : 0, c = !X && o > .05 ? (Math.random() - .5) * (.8 + o * 2.4) : 0, l = r.x + s, u = r.y + c, d = Math.max(7, t.h * (.36 + .64 * a)), f = X ? 0 : 1.1 + o * 2.2, p = 3.2 + o * 7.5, h = Math.max(6, Math.floor(t.w / 14));
					n.save(), n.globalAlpha = .45 + .55 * a, n.fillStyle = e.theme.isLightBg ? "#1E293B" : "#0B1221", n.beginPath();
					for (let e = 0; e <= h; e++) {
						let r = l + e / h * t.w, i = u + Math.sin(m * p + e * .95 + l * .04) * f;
						e === 0 ? n.moveTo(r, i) : n.lineTo(r, i);
					}
					for (let e = h; e >= 0; e--) {
						let r = l + e / h * t.w, i = Math.max(0, Math.sin(m * (2.1 + o * 3) + e * 1.45)) * (2.5 + o * 6.5);
						n.lineTo(r, u + d + i);
					}
					n.closePath(), n.fill();
					let g = P > 0 ? "#818CF8" : a < .38 ? "#FB7185" : e.theme.isLightBg ? "#D97706" : e.theme.accent;
					n.strokeStyle = g, n.lineWidth = 1.65, n.beginPath();
					for (let e = 0; e <= h; e++) {
						let r = l + e / h * t.w, i = u + Math.sin(m * p + e * .95 + l * .04) * f;
						e === 0 ? n.moveTo(r, i) : n.lineTo(r, i);
					}
					n.stroke(), a < .995 ? (n.fillStyle = g, n.fillRect(l + 4, u + 3, Math.max(0, (t.w - 8) * a), 2.5)) : (n.setLineDash([4, 4]), n.strokeStyle = e.theme.isLightBg ? "rgba(255, 255, 255, 0.35)" : "rgba(255, 255, 255, 0.28)", n.lineWidth = 1.1, n.beginPath(), n.moveTo(l + 6, u + d * .55), n.lineTo(l + t.w - 6, u + d * .55), n.stroke()), n.restore();
					continue;
				}
				let a = 0, o = 0;
				t.kind === "crumble" && ln.get(t.id).triggeredAt !== null && (a = (Math.random() - .5) * 4, o = (Math.random() - .5) * 3);
				let s = r.x + a, c = r.y + o;
				if (t.kind === "spring") n.fillStyle = e.theme.accent, n.beginPath(), n.roundRect(s, c + 4, t.w, t.h - 4, 4), n.fill(), n.fillStyle = "#FEF3C7", n.fillRect(s + 4, c, t.w - 8, 4);
				else if (t.kind === "bridge") n.fillStyle = "#B45309", n.strokeStyle = "#FCD34D", n.lineWidth = 1.8, n.beginPath(), n.roundRect(s, c, t.w, t.h, 3), n.fill(), n.stroke();
				else if (t.kind === "gate" || t.kind === "hold_gate") {
					let e = t.kind === "hold_gate", r = e ? "#22D3EE" : "#F59E0B";
					n.fillStyle = e ? "#16283B" : "#334155", n.strokeStyle = r, n.lineWidth = 2, n.beginPath(), n.roundRect(s, c, t.w, t.h, 3), n.fill(), n.stroke(), n.fillStyle = r, n.fillRect(s + 5, c + 12, t.w - 10, 8), n.fillRect(s + 5, c + t.h - 20, t.w - 10, 8);
				} else if (t.kind === "wireframe_floor") {
					let e = pt.get(t.id), r = mt.get(t.id), i = e !== void 0 && r !== void 0 && m >= e && m < r, a = e !== void 0 && r !== void 0 && m < e;
					if (n.save(), i) {
						n.setLineDash([4, 6]), n.strokeStyle = "rgba(251, 113, 133, 0.32)", n.lineWidth = 1.4, n.strokeRect(s, c, t.w, t.h), n.restore();
						continue;
					}
					let o = a ? .55 + Math.sin(m * 26) * .45 : 0;
					n.fillStyle = a ? `rgba(244, 63, 94, ${(.22 + o * .2).toFixed(2)})` : Be.isLightBg ? "rgba(56, 189, 248, 0.14)" : "rgba(56, 189, 248, 0.12)", n.strokeStyle = a ? "#FB7185" : Be.platformStroke, n.lineWidth = a ? 2.2 : 1.75, n.setLineDash([8, 4]), n.beginPath(), n.roundRect(s, c, t.w, t.h, 3), n.fill(), n.stroke(), n.restore();
				} else if (rr > .5 && i && (n.fillStyle = "rgba(0, 0, 0, 0.22)", n.beginPath(), n.moveTo(s + t.w, c), n.lineTo(s + t.w + rr, c - rr * .6), n.lineTo(s + t.w + rr, c + t.h - rr * .6), n.lineTo(s + t.w, c + t.h), n.closePath(), n.fill()), t.kind === "phase_a" || t.kind === "phase_b") {
					let e = t.kind === "phase_a", r = e ? "#38BDF8" : "#FB923C";
					i ? (n.fillStyle = e ? "rgba(56, 189, 248, 0.25)" : "rgba(251, 146, 60, 0.25)", n.strokeStyle = r, n.lineWidth = 2, n.beginPath(), n.roundRect(s, c, t.w, t.h, 4), n.fill(), n.stroke()) : (n.save(), n.setLineDash([5, 5]), n.strokeStyle = e ? "rgba(56, 189, 248, 0.35)" : "rgba(251, 146, 60, 0.35)", n.lineWidth = 1.5, n.strokeRect(s, c, t.w, t.h), n.restore());
				} else if (t.kind === "ink_pool" || t.kind === "water_pool") {
					let r = t.kind === "ink_pool", i = X ? 0 : 1.6;
					n.save(), n.fillStyle = r ? e.theme.isLightBg ? "rgba(15, 23, 42, 0.88)" : "rgba(10, 15, 30, 0.92)" : "rgba(56, 189, 248, 0.34)", n.beginPath(), n.moveTo(s, c + t.h), n.lineTo(s, c + 2);
					let a = Math.max(4, Math.floor(t.w / 14));
					for (let e = 0; e <= a; e++) {
						let r = s + e / a * t.w, o = c + 1.5 + Math.sin(m * 3.8 + e * .9 + s * .05) * i;
						n.lineTo(r, o);
					}
					n.lineTo(s + t.w, c + t.h), n.closePath(), n.fill(), n.strokeStyle = r ? e.theme.isLightBg ? "rgba(217, 119, 6, 0.72)" : e.theme.accent : "#BAE6FD", n.lineWidth = 1.6, n.beginPath();
					for (let e = 0; e <= a; e++) {
						let r = s + e / a * t.w, o = c + 1.5 + Math.sin(m * 3.8 + e * .9 + s * .05) * i;
						e === 0 ? n.moveTo(r, o) : n.lineTo(r, o);
					}
					n.stroke(), n.restore();
				} else if (n.fillStyle = t.kind === "crumble" ? "#475569" : Be.platformFill, n.strokeStyle = t.kind === "moving" ? Be.accent : Be.platformStroke, n.lineWidth = 1.75, n.beginPath(), n.roundRect(s, c, t.w, t.h, 4), n.fill(), n.stroke(), t.surface && (n.fillStyle = t.surface === "ink" ? Be.isLightBg ? "#0F172A" : Be.accent : "#38BDF8", n.fillRect(s + 3, c + 1, t.w - 6, 3)), t.kind === "moving" && (n.fillStyle = Be.accent, n.fillRect(s + 6, c + 4, t.w - 12, 2.5)), t.kind === "conveyor") {
					let e = (t.conveyorSpeed ?? 120) >= 0 ? 1 : -1, r = Math.abs(t.conveyorSpeed ?? 120), i = e > 0 ? "#67E8F9" : "#FBBF24";
					n.fillStyle = i, n.fillRect(s + 3, c + 1.5, t.w - 6, 3);
					let a = X ? 0 : (h * r * .65 * e % 22 + 22) % 22;
					n.save(), n.beginPath(), n.rect(s + 4, c + 5, t.w - 8, t.h - 8), n.clip(), n.strokeStyle = i, n.lineWidth = 1.7, n.lineCap = "round", n.lineJoin = "round";
					let o = c + t.h * .56;
					for (let r = s - 22 + a; r < s + t.w + 22; r += 22) n.beginPath(), n.moveTo(r - 4 * e, o - 4), n.lineTo(r + 3 * e, o), n.lineTo(r - 4 * e, o + 4), n.stroke();
					n.restore();
				}
			}
			for (let t of Ye) {
				let r = Math.max(0, Math.min(1, (t.expiresAt - m) / 3.4));
				n.save(), n.globalAlpha = r < .28 ? .4 + r * 2.1 : .95, n.fillStyle = e.theme.isLightBg ? "#0F172A" : "#1E293B", n.strokeStyle = e.theme.accent, n.lineWidth = 2, n.beginPath(), n.roundRect(t.x, t.y, t.w, t.h, 5), n.fill(), n.stroke(), n.fillStyle = e.theme.accent, t.h > t.w ? n.fillRect(t.x + 4, t.y + 6, 3, (t.h - 12) * r) : n.fillRect(t.x + 6, t.y + 4, (t.w - 12) * r, 3), n.restore();
			}
			for (let t of e.inkStreams ?? []) {
				let r = Math.hypot(t.x2 - t.x1, t.y2 - t.y1), i = (t.x1 + t.x2) * .5, a = Math.min(t.y1, t.y2) - Math.min(72, Math.max(36, r * .14)), o = t.color ?? e.theme.accent;
				n.save(), n.strokeStyle = o, n.globalAlpha = .25, n.lineWidth = 10, n.lineCap = "round", n.beginPath(), n.moveTo(t.x1, t.y1), n.quadraticCurveTo(i, a, t.x2, t.y2), n.stroke(), n.globalAlpha = .85, n.lineWidth = 2.6, n.setLineDash([10, 8]), n.lineDashOffset = X ? 0 : -m * 68, n.beginPath(), n.moveTo(t.x1, t.y1), n.quadraticCurveTo(i, a, t.x2, t.y2), n.stroke(), n.setLineDash([]);
				for (let [e, r, i] of [[
					t.x1,
					t.y1,
					!0
				], [
					t.x2,
					t.y2,
					!!t.bidirectional
				]]) n.globalAlpha = i ? .92 : .45, n.fillStyle = o, n.beginPath(), n.arc(e, r, i ? 10 : 6, 0, Math.PI * 2), n.fill(), n.strokeStyle = "#FFFFFF", n.lineWidth = 1.6, n.stroke();
				n.restore();
			}
			for (let t of e.gravityPrisms ?? []) {
				let e = X ? 0 : Math.sin(m * 2.8 + t.x) * 4, r = t.targetDir, i = r === "up" ? "#E879F9" : r === "down" ? "#38BDF8" : r === "left" || r === "right" ? "#22D3EE" : "#FDE047";
				n.save(), n.translate(t.x, t.y + e);
				let a = n.createRadialGradient(0, 0, 2, 0, 0, 26);
				if (a.addColorStop(0, `${i}55`), a.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = a, n.beginPath(), n.arc(0, 0, 26, 0, Math.PI * 2), n.fill(), n.rotate(X ? 0 : m * 1.1), n.strokeStyle = i, n.fillStyle = "rgba(15, 23, 42, 0.72)", n.lineWidth = 2, n.beginPath(), n.moveTo(0, -14), n.lineTo(13, 0), n.lineTo(0, 14), n.lineTo(-13, 0), n.closePath(), n.fill(), n.stroke(), n.rotate(X ? 0 : -m * 1.1), n.strokeStyle = "#FFFFFF", n.lineWidth = 2, n.beginPath(), r === "up" || r === "down" || r === "left" || r === "right") {
					let e = r === "down" ? 0 : r === "left" ? Math.PI * .5 : r === "up" ? Math.PI : -Math.PI * .5;
					n.rotate(e), n.moveTo(0, -5), n.lineTo(0, 5), n.moveTo(-4, 1), n.lineTo(0, 5), n.lineTo(4, 1);
				} else n.moveTo(0, -6), n.lineTo(0, 6), n.moveTo(-3.5, -2.5), n.lineTo(0, -6), n.lineTo(3.5, -2.5), n.moveTo(-3.5, 2.5), n.lineTo(0, 6), n.lineTo(3.5, 2.5);
				n.stroke(), n.restore();
			}
			for (let t of e.anomalyPortals ?? []) {
				let e = Y.get(t.id) ?? 0, r = m < e, i = t.radius ?? 22, a = t.rotateDir === "ccw" ? -1 : 1, o = "#22D3EE";
				typeof t.exitX == "number" && typeof t.exitY == "number" && (n.save(), n.globalAlpha = r ? .2 : .42, n.strokeStyle = o, n.lineWidth = 1.6, n.setLineDash([7, 7]), n.lineDashOffset = X ? 0 : -m * 42, n.beginPath(), n.moveTo(t.x, t.y), n.quadraticCurveTo((t.x + t.exitX) * .5, Math.min(t.y, t.exitY) - 42, t.exitX, t.exitY), n.stroke(), n.setLineDash([]), n.globalAlpha = r ? .3 : .72, n.strokeStyle = o, n.lineWidth = 1.8, n.beginPath(), n.arc(t.exitX, t.exitY, 12, 0, Math.PI * 2), n.stroke(), n.fillStyle = "#0F172A", n.beginPath(), n.arc(t.exitX, t.exitY, 4.5, 0, Math.PI * 2), n.fill(), n.restore()), n.save(), n.translate(t.x, t.y), n.globalAlpha = r ? .42 : 1;
				let s = n.createRadialGradient(0, 0, 4, 0, 0, i * 1.9);
				s.addColorStop(0, "rgba(15, 23, 42, 0.88)"), s.addColorStop(.55, "rgba(225, 29, 72, 0.36)"), s.addColorStop(1, "rgba(225, 29, 72, 0)"), n.fillStyle = s, n.beginPath(), n.arc(0, 0, i * 1.9, 0, Math.PI * 2), n.fill(), n.fillStyle = "#090D16", n.beginPath(), n.arc(0, 0, i * .66, 0, Math.PI * 2), n.fill();
				let c = X ? .25 : m * 1.65 * a;
				n.save(), n.rotate(c), n.strokeStyle = "#E11D48", n.lineWidth = 2.1, n.strokeRect(-i * .86, -i * .86, i * 1.72, i * 1.72), n.rotate(Math.PI * .25), n.strokeStyle = "rgba(34, 211, 238, 0.75)", n.lineWidth = 1.4, n.strokeRect(-i * .72, -i * .72, i * 1.44, i * 1.44), n.restore(), n.strokeStyle = "#FFFFFF", n.lineWidth = 2, n.lineCap = "round", n.beginPath();
				let l = -Math.PI * .65, u = l + a * Math.PI * 1.15;
				n.arc(0, 0, i * .42, Math.min(l, u), Math.max(l, u)), n.stroke();
				let d = Math.cos(u) * i * .42, f = Math.sin(u) * i * .42, p = u + Math.PI * .5 * a;
				n.fillStyle = o, n.beginPath(), n.moveTo(d + Math.cos(p) * 4.5, f + Math.sin(p) * 4.5), n.lineTo(d + Math.cos(p + 2.4) * 5, f + Math.sin(p + 2.4) * 5), n.lineTo(d + Math.cos(p - 2.4) * 5, f + Math.sin(p - 2.4) * 5), n.closePath(), n.fill(), n.restore();
			}
			for (let t of e.switches) {
				let e = t.kind === "hold_plate" ? !!xn.get(t.id) : !!vn.get(t.id), r = dt(w(t.mount, 0)).angleRad;
				if (n.save(), n.translate(t.x, t.y), n.rotate(r), t.kind === "trigger_plate" || t.kind === "hold_plate") {
					let r = t.kind === "hold_plate" ? e ? "#22D3EE" : "#38BDF8" : e ? "#10B981" : "#F59E0B";
					n.fillStyle = r, n.beginPath(), n.roundRect(-19, -(e ? 4 : 8), 38, e ? 4 : 8, 3), n.fill();
				} else if (t.kind === "seal_pylon") {
					let t = e ? "#475569" : "#FDE047";
					if (!e) {
						let e = n.createRadialGradient(0, -14, 2, 0, -14, 34);
						e.addColorStop(0, "rgba(253, 224, 71, 0.45)"), e.addColorStop(1, "rgba(253, 224, 71, 0)"), n.fillStyle = e, n.beginPath(), n.arc(0, -14, 34, 0, Math.PI * 2), n.fill();
					}
					n.fillStyle = e ? "rgba(71, 85, 105, 0.35)" : "#1E293B", n.strokeStyle = t, n.lineWidth = 2.2, n.beginPath(), n.moveTo(0, -28), n.lineTo(13, -14), n.lineTo(0, 0), n.lineTo(-13, -14), n.closePath(), n.fill(), n.stroke(), e || (n.fillStyle = "#FFFFFF", n.beginPath(), n.arc(0, -14, 4, 0, Math.PI * 2), n.fill());
				} else n.fillStyle = "#334155", n.fillRect(-10, -8, 20, 8), n.save(), n.translate(0, -8), n.rotate(e ? .45 : -.45), n.strokeStyle = e ? "#10B981" : "#F59E0B", n.lineWidth = 3, n.beginPath(), n.moveTo(0, 0), n.lineTo(0, -18), n.stroke(), n.fillStyle = e ? "#10B981" : "#F59E0B", n.beginPath(), n.arc(0, -19, 5, 0, Math.PI * 2), n.fill(), n.restore();
				n.restore();
			}
			let ir = P > 0 ? Xe : 1;
			for (let t of e.hazards) {
				if (t.kind === "pulse_barrier") {
					let e = Math.max(.5, t.cycleDuration ?? 2.5), r = Math.max(.2, t.activeDuration ?? 1), i = ((h * ir + (t.phaseOffset ?? 0)) % e + e) % e, a = i < r, o = !a && i >= e - .55;
					if (t.w > t.h) {
						let e = t.y + t.h * .5, r = !!z && Math.abs(z.y - e) < J + t.h * .5 + 10 && z.x + J > t.x && z.x - J < t.x + t.w, i = r ? Math.max(t.x + 8, z.x - J - 10) : t.x + t.w, s = Math.max(0, i - (t.x + 6));
						n.fillStyle = a ? "#FB7185" : o ? "#FBBF24" : "#475569", n.fillRect(t.x, e - 7, 6, 14), n.fillRect(t.x + t.w - 6, e - 7, 6, 14), a ? (n.save(), n.fillStyle = "rgba(244, 63, 94, 0.24)", n.fillRect(t.x + 6, t.y - 4, s, t.h + 8), n.fillStyle = "#FB7185", n.fillRect(t.x + 6, e - 3, s, 6), n.fillStyle = "#FFF1F2", n.fillRect(t.x + 6, e - 1.2, s, 2.4), r && (n.fillStyle = "#67E8F9", n.beginPath(), n.arc(i, e, 6 + Math.sin(m * 22) * 2, 0, Math.PI * 2), n.fill(), n.setLineDash([4, 4]), n.strokeStyle = "rgba(34, 211, 238, 0.45)", n.lineWidth = 1.4, n.beginPath(), n.moveTo(i, e), n.lineTo(t.x + t.w - 6, e), n.stroke()), n.restore()) : (n.save(), n.setLineDash([4, 5]), n.strokeStyle = o ? `rgba(251, 191, 36, ${(.55 + Math.sin(m * 28) * .35).toFixed(2)})` : "rgba(148, 163, 184, 0.28)", n.lineWidth = o ? 2.4 : 1.4, n.beginPath(), n.moveTo(t.x + 6, e), n.lineTo(t.x + t.w - 6, e), n.stroke(), n.restore());
						continue;
					}
					let s = t.x + t.w * .5, c = !!z && Math.abs(z.x - s) < J + t.w * .5 + 10 && z.y + J > t.y && z.y - J < t.y + t.h, l = c ? Math.max(t.y + 8, z.y - J - 10) : t.y + t.h, u = Math.max(0, l - (t.y + 6));
					n.fillStyle = a ? "#FB7185" : o ? "#FBBF24" : "#475569", n.fillRect(s - 7, t.y, 14, 6), n.fillRect(s - 7, t.y + t.h - 6, 14, 6), a ? (n.save(), n.fillStyle = "rgba(244, 63, 94, 0.24)", n.fillRect(t.x - 4, t.y + 6, t.w + 8, u), n.fillStyle = "#FB7185", n.fillRect(s - 3, t.y + 6, 6, u), n.fillStyle = "#FFF1F2", n.fillRect(s - 1.2, t.y + 6, 2.4, u), c && (n.fillStyle = "#67E8F9", n.beginPath(), n.arc(s, l, 6 + Math.sin(m * 22) * 2, 0, Math.PI * 2), n.fill(), n.setLineDash([4, 4]), n.strokeStyle = "rgba(34, 211, 238, 0.45)", n.lineWidth = 1.4, n.beginPath(), n.moveTo(s, l), n.lineTo(s, t.y + t.h - 6), n.stroke()), n.restore()) : (n.save(), n.setLineDash([4, 5]), n.strokeStyle = o ? `rgba(251, 191, 36, ${(.55 + Math.sin(m * 28) * .35).toFixed(2)})` : "rgba(148, 163, 184, 0.28)", n.lineWidth = o ? 2.4 : 1.4, n.beginPath(), n.moveTo(s, t.y + 6), n.lineTo(s, t.y + t.h - 6), n.stroke(), n.restore());
					continue;
				}
				if (t.kind === "saw_orb") {
					let r = t.x + t.w * .5, i = t.y + t.h * .5, a = r + (t.moveX ?? 0), o = i + (t.moveY ?? 0), s = Math.sin(h * ir * (t.speed ?? 1.8) + (t.phaseOffset ?? 0)) * .5 + .5, c = r + (a - r) * s, l = i + (o - i) * s, u = t.radius ?? 13;
					n.save(), n.setLineDash([4, 4]), n.strokeStyle = "rgba(251, 113, 133, 0.35)", n.lineWidth = 1.6, n.beginPath(), n.moveTo(r, i), n.lineTo(a, o), n.stroke(), n.restore(), n.save(), n.translate(c, l), n.rotate(X ? 0 : h * ir * 5.2), n.fillStyle = e.theme.hazardColor, n.beginPath();
					for (let e = 0; e < 16; e++) {
						let t = e / 16 * Math.PI * 2, r = e % 2 == 0 ? u + 2 : u * .62, i = Math.cos(t) * r, a = Math.sin(t) * r;
						e === 0 ? n.moveTo(i, a) : n.lineTo(i, a);
					}
					n.closePath(), n.fill(), n.fillStyle = "#FFF1F2", n.beginPath(), n.arc(0, 0, u * .34, 0, Math.PI * 2), n.fill(), n.restore();
					continue;
				}
				if (t.kind === "ink_warp") {
					let e = X ? 0 : Math.sin(m * 3.1 + (t.phaseOffset ?? 0)) * 5, r = t.x + t.w * .5, i = t.y + t.h * .5 + e, a = t.radius ?? 16, o = Ln.get(t.id) ?? 0, s = m < o;
					n.save(), n.translate(r, i), n.globalAlpha = s ? .35 : 1;
					let c = n.createRadialGradient(0, 0, 2, 0, 0, a * 1.85);
					c.addColorStop(0, "rgba(11, 15, 26, 0.95)"), c.addColorStop(.55, "rgba(192, 132, 252, 0.42)"), c.addColorStop(1, "rgba(192, 132, 252, 0)"), n.fillStyle = c, n.beginPath(), n.arc(0, 0, a * 1.85, 0, Math.PI * 2), n.fill(), n.fillStyle = "#090D16", n.beginPath(), n.arc(0, 0, a * .52, 0, Math.PI * 2), n.fill();
					let l = X ? 0 : m * 3.8;
					n.strokeStyle = "#E879F9", n.lineWidth = 2.1;
					for (let e = 0; e < 2; e++) {
						let t = l + e * Math.PI;
						n.beginPath(), n.arc(0, 0, a * .78, t, t + Math.PI * .68), n.stroke();
					}
					n.strokeStyle = "#67E8F9", n.lineWidth = 1.5, n.setLineDash([4, 4]), n.beginPath(), n.arc(0, 0, a + 2.5, -l * .7, -l * .7 + Math.PI * 1.65), n.stroke(), n.restore();
					continue;
				}
				n.fillStyle = e.theme.hazardColor;
				let r = t.direction ?? "up";
				if (n.beginPath(), r === "left" || r === "right") {
					let e = Math.max(2, Math.floor(t.h / 12)), i = t.h / e;
					for (let a = 0; a < e; a++) {
						let e = t.y + a * i;
						r === "right" ? (n.moveTo(t.x, e), n.lineTo(t.x + t.w, e + i * .5), n.lineTo(t.x, e + i)) : (n.moveTo(t.x + t.w, e), n.lineTo(t.x, e + i * .5), n.lineTo(t.x + t.w, e + i));
					}
				} else {
					let e = Math.max(2, Math.floor(t.w / 12)), i = t.w / e, a = r === "down";
					for (let r = 0; r < e; r++) {
						let e = t.x + r * i;
						a ? (n.moveTo(e, t.y), n.lineTo(e + i * .5, t.y + t.h), n.lineTo(e + i, t.y)) : (n.moveTo(e, t.y + t.h), n.lineTo(e + i * .5, t.y), n.lineTo(e + i, t.y + t.h));
					}
				}
				n.closePath(), n.fill();
			}
			if (e.bossEncounter) {
				let t = e.bossEncounter, r = yr.filter((e) => !vn.get(e.id)).length;
				if (Math.max(0, Math.min(t.maxHp, r)) > 0) {
					let e = X ? 0 : Math.sin(m * 2.1) * 7, r = t.x, i = t.y + e, a = t.radius, o = m < W ? "#FFFFFF" : t.style === "omega_polytope" ? "#FDE047" : t.style === "chromatic_weaver" ? "#34D399" : "#FB7185", s = t.style === "omega_polytope" ? "#22D3EE" : t.style === "chromatic_weaver" ? "#FBBF24" : "#F43F5E";
					n.save(), n.translate(r, i);
					let c = n.createRadialGradient(0, 0, a * .25, 0, 0, a * 2.1);
					c.addColorStop(0, `${o}66`), c.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = c, n.beginPath(), n.arc(0, 0, a * 2.1, 0, Math.PI * 2), n.fill(), n.strokeStyle = s, n.lineWidth = 2.4, n.beginPath(), n.ellipse(0, 0, Math.max(.01, a * 1.45), Math.max(.01, a * .48), m * .9, 0, Math.PI * 2), n.stroke(), n.strokeStyle = o, n.lineWidth = 2, n.beginPath(), n.ellipse(0, 0, Math.max(.01, a * 1.35), Math.max(.01, a * .44), -m * 1.25 + .6, 0, Math.PI * 2), n.stroke();
					let l = Nn.map((e) => Fn(e, .5, m * 1.5, a * .72, 0, 0));
					n.fillStyle = "rgba(11, 15, 28, 0.85)", n.strokeStyle = o, n.lineWidth = 2.2, n.beginPath();
					for (let [e, t] of Pn) n.moveTo(l[e][0], l[e][1]), n.lineTo(l[t][0], l[t][1]);
					n.stroke(), n.fillStyle = o, n.beginPath(), n.arc(0, 0, a * .24, 0, Math.PI * 2), n.fill(), n.restore();
				}
				for (let e of H) n.save(), n.fillStyle = e.color, n.beginPath(), n.arc(e.x, e.y, e.radius, 0, Math.PI * 2), n.fill(), n.fillStyle = "#FFFFFF", n.beginPath(), n.arc(e.x, e.y, e.radius * .42, 0, Math.PI * 2), n.fill(), n.restore();
			}
			for (let t of Vn) t.render(n, m, e.theme, Ie.current, P > 0);
			for (let t of e.checkpoints) {
				let r = re === t.id, i = dt(w(t.mount, 0)).angleRad;
				if (n.save(), n.translate(t.x, t.y), n.rotate(i), r) {
					let e = n.createRadialGradient(0, -24, 4, 0, -24, 34);
					e.addColorStop(0, "rgba(16, 185, 129, 0.32)"), e.addColorStop(1, "rgba(16, 185, 129, 0)"), n.fillStyle = e, n.beginPath(), n.arc(0, -24, 34, 0, Math.PI * 2), n.fill();
				}
				n.fillStyle = r ? "#10B981" : e.theme.inkSecondary, n.fillRect(-8, -4, 16, 4), n.strokeStyle = r ? "#10B981" : e.theme.inkSecondary, n.lineWidth = 2.2, n.beginPath(), n.moveTo(0, 0), n.lineTo(0, -44), n.stroke();
				let a = r ? Math.sin(m * 5) * 2.2 : 0;
				n.fillStyle = r ? "#10B981" : e.theme.inkSecondary, n.beginPath(), n.moveTo(0, -44), n.lineTo(20, -36 + a), n.lineTo(0, -28), n.closePath(), n.fill(), n.restore();
			}
			for (let t of e.loreBeacons) {
				let r = Math.sin(m * 2.5) * 3;
				n.strokeStyle = e.theme.inkSecondary, n.lineWidth = 1.5, n.beginPath(), n.moveTo(t.x, t.y), n.lineTo(t.x, t.y - 34), n.stroke(), n.fillStyle = e.theme.accent, n.beginPath(), n.arc(t.x, t.y - 42 + r, 5, 0, Math.PI * 2), n.fill();
			}
			for (let t of e.npcs) {
				let e = Math.sin(m * 2.2 + t.x) * 2.5;
				n.save(), n.translate(t.x, t.y - 16 + e), t.shape === "line" ? (n.fillStyle = t.color, n.beginPath(), n.roundRect(-22, -6, 44, 12, 6), n.fill(), n.fillStyle = "#FFFFFF", n.beginPath(), n.arc(-5, -1, 2.2, 0, Math.PI * 2), n.arc(5, -1, 2.2, 0, Math.PI * 2), n.fill()) : t.shape === "triangle" ? (n.fillStyle = t.color, n.beginPath(), n.moveTo(0, -18), n.lineTo(15, 12), n.lineTo(-15, 12), n.closePath(), n.fill(), n.fillStyle = "#0F172A", n.beginPath(), n.arc(-3.5, 1, 2.1, 0, Math.PI * 2), n.arc(3.5, 1, 2.1, 0, Math.PI * 2), n.fill()) : (n.fillStyle = t.color, n.beginPath(), n.arc(0, 8, 16, Math.PI, 0), n.closePath(), n.fill(), n.fillStyle = "#0F172A", n.beginPath(), n.arc(-4, 0, 2.1, 0, Math.PI * 2), n.arc(4, 0, 2.1, 0, Math.PI * 2), n.fill()), n.restore();
			}
			for (let t of e.powerUps) {
				let e = In.get(t.id) || 0;
				if (m < e) continue;
				let r = Math.sin(m * 3.4 + t.x * .02) * 4, i = t.y + r, a = $e(t.kind)?.color ?? "#34D399", o = t.kind === "speed" ? "rgba(52, 211, 153, 0.22)" : t.kind === "invincible" ? "rgba(96, 165, 250, 0.22)" : t.kind === "magnet" ? "rgba(245, 158, 11, 0.22)" : t.kind === "beacon" ? "rgba(253, 224, 71, 0.24)" : t.kind === "shield" ? "rgba(34, 211, 238, 0.24)" : t.kind === "time_dilation" ? "rgba(129, 140, 248, 0.24)" : t.kind === "void_blink" ? "rgba(232, 121, 249, 0.24)" : "rgba(167, 139, 250, 0.22)";
				if (n.save(), n.translate(t.x, i), n.fillStyle = o, n.strokeStyle = a, n.lineWidth = 2, n.beginPath(), n.arc(0, 0, 14, 0, Math.PI * 2), n.fill(), n.stroke(), n.strokeStyle = "#FFFFFF", n.lineWidth = 2, n.lineCap = "round", n.lineJoin = "round", n.beginPath(), t.kind === "speed") n.moveTo(-4, -5), n.lineTo(4, 0), n.lineTo(-4, 5);
				else if (t.kind === "invincible") {
					for (let e = 0; e < 6; e++) {
						let t = e / 6 * Math.PI * 2 - Math.PI * .5, r = Math.cos(t) * 6.5, i = Math.sin(t) * 6.5;
						e === 0 ? n.moveTo(r, i) : n.lineTo(r, i);
					}
					n.closePath();
				} else t.kind === "magnet" ? (n.arc(0, 1, 5, Math.PI, 0, !0), n.moveTo(-5, 1), n.lineTo(-5, -5), n.moveTo(5, 1), n.lineTo(5, -5)) : t.kind === "beacon" ? (n.moveTo(0, -7), n.lineTo(0, 7), n.moveTo(-7, 0), n.lineTo(7, 0), n.moveTo(-4, -4), n.lineTo(4, 4), n.moveTo(-4, 4), n.lineTo(4, -4)) : t.kind === "shield" ? (n.moveTo(0, -6.5), n.lineTo(6, -3.5), n.lineTo(6, 1.5), n.quadraticCurveTo(3.5, 5.5, 0, 7), n.quadraticCurveTo(-3.5, 5.5, -6, 1.5), n.lineTo(-6, -3.5), n.closePath()) : t.kind === "time_dilation" ? (n.moveTo(-5, -6), n.lineTo(5, -6), n.lineTo(1, 0), n.lineTo(5, 6), n.lineTo(-5, 6), n.lineTo(-1, 0), n.closePath()) : t.kind === "void_blink" ? (n.moveTo(-7, 0), n.lineTo(1, 0), n.moveTo(-3, -5), n.lineTo(2, 0), n.lineTo(-3, 5), n.moveTo(3, -6), n.lineTo(8, 0), n.lineTo(3, 6)) : (n.moveTo(-5, 5), n.quadraticCurveTo(-2, -5, 6, -5), n.quadraticCurveTo(3, 3, -5, 5));
				n.stroke(), n.restore();
			}
			for (let t of e.jumpCrystals) {
				let e = _n.get(t.id), r = m >= e.cooldownUntil, i = Math.sin(m * 3.2 + t.x * .01) * 4;
				n.save(), n.translate(t.x, t.y + i), n.rotate(m * 1.4), n.fillStyle = r ? "rgba(56, 189, 248, 0.28)" : "rgba(148, 163, 184, 0.12)", n.strokeStyle = r ? "#38BDF8" : "rgba(148, 163, 184, 0.4)", n.lineWidth = 2, n.beginPath(), n.moveTo(0, -13), n.lineTo(10, 0), n.lineTo(0, 13), n.lineTo(-10, 0), n.closePath(), n.fill(), n.stroke(), n.restore();
			}
			for (let t of e.collectibles) {
				if (T ? Pr.has(t.id) : ze.current[t.id]) continue;
				let e = ge.get(t.id), r = e ? e.x : t.x, i = (e ? e.y : t.y) + Math.sin(m * 2.8 + r * .02) * 4;
				if (t.kind === "coin") n.save(), n.translate(r, i), n.fillStyle = "#F59E0B", n.strokeStyle = "#FEF3C7", n.lineWidth = 1.5, n.beginPath(), n.arc(0, 0, 7.5, 0, Math.PI * 2), n.fill(), n.stroke(), n.fillStyle = "#78350F", n.fillRect(-2.5, -2.5, 5, 5), n.restore();
				else if (t.kind === "prism") n.save(), n.translate(r, i), n.fillStyle = "#38BDF8", n.strokeStyle = "#E0F2FE", n.lineWidth = 1.5, n.beginPath(), n.moveTo(0, -10), n.lineTo(8, 0), n.lineTo(0, 10), n.lineTo(-8, 0), n.closePath(), n.fill(), n.stroke(), n.restore();
				else {
					let e = n.createRadialGradient(r, i, 2, r, i, 24);
					e.addColorStop(0, "rgba(251, 191, 36, 0.55)"), e.addColorStop(1, "rgba(251, 191, 36, 0)"), n.fillStyle = e, n.beginPath(), n.arc(r, i, 24, 0, Math.PI * 2), n.fill();
					let t = Nn.map((e) => Fn(e, .45, m * 2.1 + r, 9.5, r, i));
					n.strokeStyle = "#FBBF24", n.lineWidth = 1.6, n.beginPath();
					for (let [e, r] of Pn) n.moveTo(t[e][0], t[e][1]), n.lineTo(t[r][0], t[r][1]);
					n.stroke(), n.fillStyle = "#FEF3C7", n.beginPath(), n.arc(r, i, 3.2, 0, Math.PI * 2), n.fill();
				}
			}
			let ar = e.portalLockedBySeals ? yr.length : 0, br = e.portalLockedBySeals ? yr.filter((e) => !vn.get(e.id)).length : 0;
			if (nn({
				ctx: n,
				portalX: e.portal.x,
				portalY: e.portal.y,
				dotX: I.x,
				dotY: I.y,
				simTime: m,
				act: e.act,
				isGreatAperture: !!e.portal.isGreatAperture,
				theme: e.theme,
				proximity: Dt,
				captureProgress: tr,
				prefersReducedMotion: X,
				lockedSealsRemaining: br,
				lockedSealsTotal: ar
			}), z) {
				let e = Math.max(0, Math.min(1, (z.expiresAt - m) / 3.5));
				n.save(), z.trailSnapshot.length > 1 && (n.strokeStyle = "rgba(34, 211, 238, 0.32)", n.lineWidth = 4, n.lineCap = "round", n.beginPath(), z.trailSnapshot.forEach((e, t) => {
					t === 0 ? n.moveTo(e.x, e.y) : n.lineTo(e.x, e.y);
				}), n.stroke()), n.translate(z.x, z.y), n.rotate(dt(z.gravityQuad).angleRad), n.strokeStyle = `rgba(34, 211, 238, ${(.35 + e * .55).toFixed(2)})`, n.lineWidth = 2.2, n.beginPath(), n.arc(0, 0, 20, -Math.PI * .5, -Math.PI * .5 + Math.PI * 2 * e), n.stroke(), n.fillStyle = `rgba(34, 211, 238, ${(.32 + e * .45).toFixed(2)})`, n.beginPath(), n.arc(0, 0, J * .96, 0, Math.PI * 2), n.fill(), n.fillStyle = "#ECFEFF", n.beginPath(), n.arc(-3.2, -1, 1.8, 0, Math.PI * 2), n.arc(3.2, -1, 1.8, 0, Math.PI * 2), n.fill(), n.restore();
			}
			if (Re.current && I.deadTimer <= 0 && !I.completed) {
				let t = on({
					chapter: e,
					dotX: I.x,
					dotY: I.y,
					dotRadius: J,
					isPlaneB: L,
					platPos: Bn,
					switchActivated: vn,
					crumbleMap: ln,
					unstableInkMap: gn,
					inkBlobs: Vn,
					simTime: m
				});
				sn(n, t, m, e.theme, X);
			}
			if (Vt.length > 1) {
				n.save(), n.lineCap = "round", n.lineJoin = "round";
				for (let t = 1; t < Vt.length; t++) {
					let r = Vt[t - 1], i = Vt[t];
					if (r.strokeId !== i.strokeId || Math.hypot(i.x - r.x, i.y - r.y) > 72) continue;
					let a = Math.max(0, 1 - r.life / r.maxLife), o = Math.max(0, 1 - i.life / i.maxLife), s = Math.min(a, o) ** 1.45;
					if (s <= .015) continue;
					let c = t + 1 < Vt.length && Vt[t + 1].strokeId === i.strokeId ? Vt[t + 1] : null, l = t > 1 && Vt[t - 2].strokeId === r.strokeId ? (Vt[t - 2].x + r.x) * .5 : r.x, u = t > 1 && Vt[t - 2].strokeId === r.strokeId ? (Vt[t - 2].y + r.y) * .5 : r.y, d = c ? (i.x + c.x) * .5 : i.x, f = c ? (i.y + c.y) * .5 : i.y, p = (r.radius * a + i.radius * o) * .65;
					n.globalAlpha = s * (e.theme.isLightBg ? .09 : .14), n.strokeStyle = i.bleedColor, n.lineWidth = Math.max(1.5, p * 1.55), n.beginPath(), n.moveTo(l, u), n.quadraticCurveTo(r.x, r.y, d, f), n.stroke(), n.globalAlpha = s * (e.theme.isLightBg ? .19 : .24), n.strokeStyle = i.inkColor, n.lineWidth = Math.max(1, p * .92), n.beginPath(), n.moveTo(l, u), n.quadraticCurveTo(r.x, r.y, d, f), n.stroke();
				}
				for (let t = 0; t < Vt.length; t += 4) {
					let r = Vt[t], i = r.life / r.maxLife, a = Math.max(0, 1 - i);
					a <= .06 || (n.globalAlpha = a * a * (e.theme.isLightBg ? .16 : .2), n.fillStyle = r.inkColor, n.beginPath(), n.ellipse(r.x, r.y + (r.grounded ? 3 : 0), Math.max(.25, r.radius * (.42 + i * .28)), Math.max(.25, r.radius * (r.grounded ? .18 : .28) * a), 0, 0, Math.PI * 2), n.fill());
				}
				n.restore();
			}
			if (Bt.length > 0) {
				n.save(), n.lineCap = "round", n.lineJoin = "round";
				for (let e = 1; e < Bt.length; e++) {
					let t = Bt[e - 1], r = Bt[e];
					if (t.strokeId !== r.strokeId || Math.hypot(r.x - t.x, r.y - t.y) > 125) continue;
					let i = t.life / t.maxLife, a = r.life / r.maxLife, o = Math.max(0, 1 - i), s = Math.max(0, 1 - a), c = Math.min(o, s) ** 1.15;
					if (c <= .02) continue;
					let l = (t.baseRadius * (1 + i * .32) * o + r.baseRadius * (1 + a * .32) * s) * .84, u = e + 1 < Bt.length && Bt[e + 1].strokeId === r.strokeId ? Bt[e + 1] : null, d = u ? (r.x + u.x) * .5 : r.x, f = u ? (r.y + u.y) * .5 : r.y, p = e > 1 && Bt[e - 2].strokeId === t.strokeId ? (Bt[e - 2].x + t.x) * .5 : t.x, m = e > 1 && Bt[e - 2].strokeId === t.strokeId ? (Bt[e - 2].y + t.y) * .5 : t.y;
					n.globalAlpha = c * (Be.isLightBg ? .17 : .3), n.strokeStyle = Be.isLightBg ? r.inkColor : r.rimColor, n.lineWidth = Math.max(1.6, l * (1.42 + a * .55)), n.beginPath(), n.moveTo(p, m), n.quadraticCurveTo(t.x, t.y, d, f), n.stroke(), n.globalAlpha = c * (Be.isLightBg ? .44 : .64), n.strokeStyle = r.inkColor, n.lineWidth = Math.max(1, l * (1.02 - a * .28)), n.beginPath(), n.moveTo(p, m), n.quadraticCurveTo(t.x, t.y, d, f), n.stroke();
				}
				for (let e of Bt) {
					if (!e.isEcho) continue;
					let t = e.life / e.maxLife, r = (1 - t) * (1 - t * .35);
					if (r <= .02) continue;
					n.save(), n.translate(e.x, e.y);
					let i = Math.hypot(e.vx, e.vy) > 18 ? Math.atan2(e.vy, e.vx) * .35 + e.angle * .65 : e.angle;
					n.rotate(i), n.scale(e.squashX, e.squashY);
					let a = e.radius * (1 - t * .24), o = e.radius * (1 - t * .24);
					if (n.globalAlpha = r * (Be.isLightBg ? .16 : .25), n.fillStyle = Be.isLightBg ? e.inkColor : e.rimColor, n.beginPath(), n.ellipse(0, 0, a * (1.16 + t * .34), o * (1.16 + t * .34), 0, 0, Math.PI * 2), n.fill(), n.globalAlpha = r * (Be.isLightBg ? .54 : .7), n.fillStyle = e.inkColor, n.beginPath(), n.ellipse(0, 0, a, o, 0, 0, Math.PI * 2), n.fill(), Be.isLightBg || (n.globalAlpha = r * .62, n.strokeStyle = e.rimColor, n.lineWidth = 1.15, n.stroke()), t > .14) {
						let i = t * (a * .95 + 6), o = r * Math.min(1, (t - .14) * 2.4);
						for (let r = 0; r < 3; r++) {
							let s = e.wobbleSeed + r * 2.094 + t * 3.4 * e.curlSign, c = Math.cos(s) * i, l = Math.sin(s) * i, u = Math.max(.9, a * (.28 - t * .14));
							n.globalAlpha = o * (Be.isLightBg ? .42 : .58), n.fillStyle = r === 0 && !Be.isLightBg ? e.rimColor : e.inkColor, n.beginPath(), n.arc(c, l, u, 0, Math.PI * 2), n.fill();
						}
					}
					n.restore();
				}
				n.restore(), n.globalAlpha = 1;
			}
			for (let e of At) {
				let t = 1 - e.life / e.maxLife;
				n.globalAlpha = t, n.fillStyle = e.color, n.beginPath(), n.arc(e.x, e.y, e.size * t, 0, Math.PI * 2), n.fill();
			}
			n.globalAlpha = 1;
			for (let t of Pt) {
				let r = t.life / t.maxLife, i = Math.sin(r * Math.PI);
				if (!(i <= .01)) {
					if (n.save(), n.translate(t.x, t.y), t.kind === "ink") {
						let a = Math.atan2(t.vy, t.vx);
						n.rotate(a);
						let o = t.size * (1.25 - r * .35), s = t.size * (.72 - r * .2);
						n.globalAlpha = i * .85, n.fillStyle = t.color, n.beginPath(), n.ellipse(0, 0, Math.max(.8, o), Math.max(.6, s), 0, 0, Math.PI * 2), n.fill(), e.theme.isLightBg || (n.globalAlpha = i * .55, n.strokeStyle = t.glowColor, n.lineWidth = .9, n.stroke());
					} else {
						let e = t.size * (2.2 + i * .8);
						n.globalAlpha = i * .38, n.fillStyle = t.glowColor, n.beginPath(), n.arc(0, 0, e, 0, Math.PI * 2), n.fill(), n.rotate(t.rot);
						let r = t.size * (.55 + i * .65), a = r * .3;
						n.globalAlpha = i * .92, n.fillStyle = t.color, n.beginPath();
						for (let e = 0; e < 8; e++) {
							let t = e / 8 * Math.PI * 2, i = e % 2 == 0 ? r : a, o = Math.cos(t) * i, s = Math.sin(t) * i;
							e === 0 ? n.moveTo(o, s) : n.lineTo(o, s);
						}
						n.closePath(), n.fill();
					}
					n.restore();
				}
			}
			n.globalAlpha = 1, n.font = "600 12px \"JetBrains Mono\", monospace", n.textAlign = "center";
			for (let e of zt) {
				let t = 1 - e.life / e.maxLife;
				n.globalAlpha = t, n.fillStyle = e.color, n.fillText(e.text, e.x, e.y);
			}
			n.globalAlpha = 1;
			for (let e of jt) {
				let t = e.life / e.maxLife, r = 5 + e.maxRadius * t;
				n.save(), n.globalAlpha = Math.max(0, 1 - t) * .78, n.strokeStyle = e.color, n.lineWidth = 1.8 * (1 - t * .5), n.beginPath(), n.ellipse(e.x, e.y, r, r * .34, 0, 0, Math.PI * 2), n.stroke(), n.restore();
			}
			mn(n, Nt);
			for (let e of Mt) {
				let t = Math.max(0, 1 - e.life / e.maxLife);
				n.save(), n.globalAlpha = t * .9, n.strokeStyle = "#E879F9", n.lineWidth = 6 * t, n.lineCap = "round", n.beginPath(), n.moveTo(e.x1, e.y1), n.lineTo(e.x2, e.y2), n.stroke(), n.strokeStyle = "#FFFFFF", n.lineWidth = 2 * t, n.beginPath(), n.moveTo(e.x1, e.y1), n.lineTo(e.x2, e.y2), n.stroke(), n.restore();
			}
			if (It.length > 0) {
				n.save();
				for (let e of It) {
					let t = e.life / e.maxLife, r = Math.min(1, t * 5.5) * Math.max(0, 1 - t) ** 1.35;
					if (r <= .02) continue;
					let i = .85 + .25 * Math.sin(m * 5.2 + e.phase), a = e.size * (.72 + (1 - t) * .45) * i;
					if (n.globalAlpha = r * .38, n.fillStyle = e.glowColor, n.beginPath(), n.arc(e.x, e.y, a * 2.8, 0, Math.PI * 2), n.fill(), e.shape === "diamond") {
						n.save(), n.translate(e.x, e.y), n.rotate(m * 1.4 + e.phase), n.globalAlpha = r * .94, n.fillStyle = e.color;
						let t = a * 1.35;
						n.beginPath(), n.moveTo(0, -t), n.lineTo(t * .55, 0), n.lineTo(0, t), n.lineTo(-t * .55, 0), n.closePath(), n.fill(), n.restore();
					} else n.globalAlpha = r * .92, n.fillStyle = e.color, n.beginPath(), n.arc(e.x, e.y, a, 0, Math.PI * 2), n.fill();
				}
				n.restore(), n.globalAlpha = 1;
			}
			if (I.deadTimer <= 0 && tr < .94) {
				let t = at(ke.current?.id), r = t ? st(ke.current?.id) : null;
				if (n.save(), n.translate(I.x, I.y), tr > 0 && (n.globalAlpha = Math.max(0, 1 - tr * .9)), t || e.act >= 4) {
					let i = X ? .35 : m * 1.15, a = t && r ? Ue?.trailRimColor ?? r.particleColors[1] : e.act === 5 ? "rgba(251, 113, 133, 0.78)" : e.act === 6 ? "rgba(52, 211, 153, 0.80)" : "rgba(103, 232, 249, 0.76)", o = t && r ? r.particleColors[0] : "rgba(253, 224, 71, 0.82)", s = t && r ? r.particleColors[0] : "#FDE047";
					n.save(), n.globalAlpha *= t ? .88 : .78, n.strokeStyle = a, n.lineWidth = 1.5, n.beginPath(), n.ellipse(0, 0, 20.5, J * .34, i, 0, Math.PI * 2), n.stroke(), n.strokeStyle = o, n.lineWidth = 1.35, n.beginPath(), n.ellipse(0, 0, 18.5, J * .3, -i * 1.35 + Math.PI * .25, 0, Math.PI * 2), n.stroke(), n.fillStyle = s;
					for (let e = 0; e < 4; e++) {
						let t = i * 1.2 + e * Math.PI / 2, r = Math.cos(t) * 21.2, a = Math.sin(t) * 21.2;
						n.save(), n.translate(r, a), n.rotate(t + Math.PI * .25);
						let o = 2.2;
						n.beginPath(), n.moveTo(0, -2.2), n.lineTo(o * .6, 0), n.lineTo(0, o), n.lineTo(-1.32, 0), n.closePath(), n.fill(), n.restore();
					}
					n.restore();
				}
				if (k > 0) {
					n.save(), n.rotate(m * 2.4), n.strokeStyle = "#60A5FA", n.lineWidth = 2.2, n.beginPath();
					for (let e = 0; e < 6; e++) {
						let t = e / 6 * Math.PI * 2, r = Math.cos(t) * 20, i = Math.sin(t) * 20;
						e === 0 ? n.moveTo(r, i) : n.lineTo(r, i);
					}
					n.closePath(), n.stroke(), n.restore();
				}
				if (j > 0) {
					let e = m * 1.4 % 1;
					n.save(), n.strokeStyle = `rgba(245, 158, 11, ${(.55 * (1 - e)).toFixed(3)})`, n.lineWidth = 1.8, n.setLineDash([5, 5]), n.beginPath(), n.arc(0, 0, 22 + e * 18, 0, Math.PI * 2), n.stroke(), n.restore();
				}
				if (fe > 0) {
					let e = .75 + Math.sin(m * 5) * .25;
					n.save(), n.strokeStyle = `rgba(34, 211, 238, ${(.85 * e).toFixed(3)})`, n.fillStyle = "rgba(34, 211, 238, 0.14)", n.lineWidth = 2.4, n.beginPath(), n.arc(0, 0, 19, 0, Math.PI * 2), n.fill(), n.stroke(), n.rotate(m * 2.1), n.strokeStyle = "rgba(165, 243, 252, 0.9)", n.lineWidth = 1.6, n.beginPath(), n.arc(0, 0, 22.5, 0, Math.PI * .55), n.stroke(), n.beginPath(), n.arc(0, 0, 22.5, Math.PI, Math.PI * 1.55), n.stroke(), n.restore();
				}
				if (P > 0 && (n.save(), n.rotate(m * .9), n.strokeStyle = "rgba(129, 140, 248, 0.78)", n.lineWidth = 1.9, n.setLineDash([6, 4]), n.beginPath(), n.arc(0, 0, 23.5, 0, Math.PI * 2), n.stroke(), n.restore()), N > 0 && (n.save(), n.rotate(-m * 1.6), n.strokeStyle = "rgba(167, 139, 250, 0.72)", n.lineWidth = 1.8, n.beginPath(), n.arc(0, 0, 18, .25, Math.PI * .75), n.stroke(), n.beginPath(), n.arc(0, 0, 18, Math.PI + .25, Math.PI * 1.75), n.stroke(), n.restore()), !t || ie > 0 || fe > 0 || P > 0 || M > 0) {
					let e = t ? 24 : J * 2.5, r = n.createRadialGradient(0, 0, 4, 0, 0, e);
					r.addColorStop(0, ie > 0 ? "rgba(52, 211, 153, 0.45)" : fe > 0 ? "rgba(34, 211, 238, 0.48)" : P > 0 ? "rgba(129, 140, 248, 0.46)" : M > 0 ? "rgba(253, 224, 71, 0.55)" : Be.dotGlow), r.addColorStop(1, "rgba(0,0,0,0)"), n.fillStyle = r, n.beginPath(), n.arc(0, 0, e, 0, Math.PI * 2), n.fill();
				}
				let i = dt(R);
				n.rotate(i.angleRad), n.scale(I.squashX, I.squashY);
				let a = ot(ke.current?.id);
				if (t && r) {
					let e = n.createRadialGradient(-12 * .3, -3.84, J * .12, 0, 0, J);
					a ? (e.addColorStop(0, Ue?.darkCoreHighlight ?? "#5B54D6"), e.addColorStop(.55, Be.dotColor), e.addColorStop(1, Ue?.darkCoreEdge ?? "#1E1B4B")) : Ue?.holidayMotif === "solstice_crown" ? (e.addColorStop(0, "#FFFFFF"), e.addColorStop(.5, "#FEF3C7"), e.addColorStop(1, "#E11D48")) : (e.addColorStop(0, "#FFFFFF"), e.addColorStop(.52, Be.dotColor), e.addColorStop(1, r.particleColors[1] ?? Be.dotColor)), n.fillStyle = e, n.beginPath(), n.arc(0, 0, J, 0, Math.PI * 2), n.fill();
					let t = Ue?.holidayMotif === "solstice_crown";
					n.strokeStyle = a ? Ue?.trailRimColor ?? "#FDE047" : t ? "#FDE047" : Ue?.trailInkColor ?? "#1E1B4B", n.lineWidth = a || t ? 1.75 : 1.5, n.beginPath(), n.arc(0, 0, 11.5, 0, Math.PI * 2), n.stroke(), a && (n.strokeStyle = `rgba(${Ue?.auraRgb ?? "244, 63, 94"}, 0.6)`, n.lineWidth = .9, n.beginPath(), n.arc(0, 0, 10, 0, Math.PI * 2), n.stroke());
				} else n.fillStyle = Be.dotColor, n.beginPath(), n.arc(0, 0, J, 0, Math.PI * 2), n.fill();
				let o = Math.cos(i.angleRad), s = Math.sin(i.angleRad), c = I.vx * o + I.vy * s, l = -I.vx * s + I.vy * o, u = (R === 2 ? -I.facing : I.facing) * 2.8 + Math.max(-2, Math.min(2, c * .008)), d = Math.max(-2.5, Math.min(2.5, l * .005)), f = I.blinkTimer < 0 ? .6 : 2.6, p = d - 1;
				n.fillStyle = Be.dotEyeColor, n.beginPath(), n.ellipse(u - 3.2, p, 2, f, 0, 0, Math.PI * 2), n.ellipse(u + 3.2, p, 2, f, 0, 0, Math.PI * 2), n.fill(), t && f > 1.2 && (n.fillStyle = a ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.85)", n.beginPath(), n.arc(u - 3.7, p - 1, .68, 0, Math.PI * 2), n.arc(u + 2.7, p - 1, .68, 0, Math.PI * 2), n.fill()), n.restore(), e.abilities.doubleJump && !I.grounded && I.airJumpsRemaining > 0 && (n.save(), n.translate(I.x, I.y), n.rotate(i.angleRad), n.strokeStyle = Ue?.trailRimColor ?? (Be.isLightBg ? "rgba(217, 119, 6, 0.55)" : "rgba(251, 191, 36, 0.55)"), n.lineWidth = 1.6, n.lineCap = "round", n.beginPath(), n.arc(0, 0, 16.5, Math.PI * .18, Math.PI * .82), n.stroke(), n.restore());
			}
			if (e.whiteoutChase?.enabled) {
				if (n.save(), e.whiteoutChase.axis === "x") {
					let t = lt, r = n.createLinearGradient(t - 180, 0, t, 0);
					r.addColorStop(0, "rgba(255, 255, 255, 0.98)"), r.addColorStop(.8, "rgba(248, 250, 252, 0.94)"), r.addColorStop(1, "rgba(255, 255, 255, 0)"), n.fillStyle = "rgba(255, 255, 255, 0.96)", n.fillRect(-400, -300, Math.max(0, t + 220), e.worldHeight + 600), n.fillStyle = r, n.fillRect(t - 180, -300, 180, e.worldHeight + 600), n.strokeStyle = "#FB7185", n.lineWidth = 3, n.beginPath();
					for (let r = -200; r <= e.worldHeight + 200; r += 24) {
						let e = t + Math.sin(m * 14 + r * .08) * 6;
						r === -200 ? n.moveTo(e, r) : n.lineTo(e, r);
					}
					n.stroke();
				} else {
					let t = lt;
					n.fillStyle = "rgba(255, 255, 255, 0.95)", n.fillRect(-300, t, e.worldWidth + 600, e.worldHeight + 500), n.strokeStyle = "#22D3EE", n.lineWidth = 3, n.beginPath();
					for (let r = -100; r <= e.worldWidth + 100; r += 28) {
						let e = t + Math.sin(m * 14 + r * .07) * 6;
						r === -100 ? n.moveTo(r, e) : n.lineTo(r, e);
					}
					n.stroke();
				}
				n.restore();
			}
			if (n.restore(), d && u.width > 0 && u.height > 0) {
				let t = kr.reduce((e, t) => (T ? Pr.has(t.id) : ze.current[t.id]) ? e + 1 : e, 0), r = je.current, i = Math.min(.16, e.index * .004), a = Math.min(1, p * .88 + i), o = Math.min(.68, t * .16), s = Math.min(.14, r * .0022), c = f * f, l = M > 0 ? Math.min(1, M / 1.5) : 0, h = .14 + a * .72, g = Math.max(.04, Math.min(.86, h - o * .58 - s - c * .42 - l * .24)), _ = 295 - a * 115, v = X ? 0 : Math.sin(m * 2.2) * 5, y = _ + t * 68 + Math.min(72, r * 1.4) + c * 240 + l * 235 + v, x = u.width, C = u.height, w = x / Math.max(1, b), E = C / Math.max(1, S);
				d.save(), d.globalCompositeOperation = "source-over", d.clearRect(0, 0, x, C);
				let D = Ze ? Ze.fogColorRgb : Be.isLightBg ? "14, 18, 28" : "4, 7, 15", ee = Be.isLightBg ? g * .9 : g;
				d.fillStyle = `rgba(${D}, ${ee.toFixed(3)})`, d.fillRect(0, 0, x, C), d.globalCompositeOperation = "destination-out";
				let te = (e, t, n, r) => {
					let i = (e - Gn + se) * w, a = (t - Kn + A) * E, o = n * w;
					if (i + o < 0 || i - o > x || a + o < 0 || a - o > C) return;
					let s = d.createRadialGradient(i, a, o * .16, i, a, o);
					s.addColorStop(0, `rgba(0, 0, 0, ${r})`), s.addColorStop(.55, `rgba(0, 0, 0, ${(r * .58).toFixed(3)})`), s.addColorStop(1, "rgba(0, 0, 0, 0)"), d.fillStyle = s, d.beginPath(), d.arc(i, a, o, 0, Math.PI * 2), d.fill();
				};
				I.deadTimer <= 0 && te(I.x, I.y, y, 1);
				for (let e of kr) (T ? Pr.has(e.id) : ze.current[e.id]) || te(e.x, e.y, 76, .72);
				te(e.portal.x, e.portal.y, e.portal.isGreatAperture ? 145 : 118, .82);
				for (let t of e.checkpoints) t.id === re && te(t.x, t.y - 16, 82, .58);
				for (let t of e.jumpCrystals) te(t.x, t.y, 56, .45);
				if (d.restore(), n.save(), n.drawImage(u, 0, 0, b, S), I.deadTimer <= 0 && tr < .9) {
					let e = I.x - Gn + se, r = I.y - Kn + A, i = Math.min(260, y * .7), a = n.createRadialGradient(e, r, 6, e, r, i), o = .08 + Math.min(.14, t * .03) + c * .24 + (M > 0 ? .16 : 0), s = ke.current?.dotPalette?.auraRgb ?? "251, 191, 36";
					a.addColorStop(0, `rgba(${s}, ${o.toFixed(3)})`), a.addColorStop(1, `rgba(${s}, 0)`), n.fillStyle = a, n.beginPath(), n.arc(e, r, i, 0, Math.PI * 2), n.fill();
				}
				n.restore();
			}
			if (tr > .32) {
				let t = ((tr - .32) / .68) ** 1.4 * (X ? .18 : .34);
				n.save(), n.globalAlpha = t, n.fillStyle = e.portal.isGreatAperture ? "#FEF3C7" : e.act === 3 ? "#E0E7FF" : Be.accent, n.fillRect(0, 0, b, S), n.restore();
			}
			n.restore();
			let xr = He.current?.npc, Sr = Ve.current, Cr = e.act >= 3, wr = Cr && !!(xr?.id.includes("monarch") || xr?.id.includes("sovereign_council")), Tr = Cr && !!(Sr?.id.includes("monarch") || Sr?.id.includes("sovereign_council")), Er = Cr && !!(le.current?.includes("4D Monarch") || le.current?.includes("Sovereign Council"));
			if (c += ((wr ? .9 : Er ? .42 : Tr ? .35 : 0) - c) * Math.min(1, _ * 4.5), o && s?.active && c > .005) {
				let e = (I.x - Gn + se) / Math.max(1, b), n = 1 - (I.y - Kn + A) / Math.max(1, S), a = wr ? xr : Tr ? Sr : null, u = a ? (a.x - Gn + se) / Math.max(1, b) : .5, d = a ? 1 - (a.y - 16 - Kn + A) / Math.max(1, S) : .35, f = (r - l) / 1e3, p = s.render({
					sceneCanvas: t,
					bgCanvas: it ? i : null,
					timeSec: f,
					dotUvX: e,
					dotUvY: n,
					monarchUvX: u,
					monarchUvY: d,
					strength: c,
					wAngle: f * .45,
					reducedMotion: X
				});
				o.style.opacity = p ? "1" : "0";
			} else o && (o.style.opacity = "0");
		};
		return Wr = requestAnimationFrame(Kr), () => {
			cancelAnimationFrame(Wr), kt !== null && window.clearTimeout(kt), window.removeEventListener("keydown", er), window.removeEventListener("keyup", tr), window.removeEventListener("blur", nr), window.removeEventListener("resize", rr), window.removeEventListener("orientationchange", rr), ir?.removeEventListener("resize", rr), ar?.disconnect(), oe.current = null, a?.dispose(), s?.dispose();
		};
	}, [
		e,
		f,
		v?.entryId
	]), /* @__PURE__ */ (0, H.jsxDEV)("div", {
		className: "relative w-full h-full select-none overflow-hidden",
		children: [
			/* @__PURE__ */ (0, H.jsxDEV)("canvas", {
				ref: ae,
				"aria-hidden": "true",
				className: "pointer-events-none absolute inset-0 block w-full h-full"
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8201,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, H.jsxDEV)("canvas", {
				ref: se,
				className: "relative block w-full h-full"
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8206,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, H.jsxDEV)("canvas", {
				ref: A,
				"aria-hidden": "true",
				className: "pointer-events-none absolute inset-0 block w-full h-full opacity-0"
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8207,
				columnNumber: 7
			}, void 0),
			v && S && /* @__PURE__ */ (0, H.jsxDEV)(yt, {
				replay: v,
				rank: y ?? null,
				currentTimeMs: R,
				durationMs: we,
				isPlaying: I,
				speed: L,
				isLightBg: De.isLightBg,
				onTogglePlay: Ye,
				onSeek: tt,
				onSkip: nt,
				onRestart: rt,
				onChangeSpeed: ye,
				onClose: S
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8214,
				columnNumber: 9
			}, void 0),
			!ge && F && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `pointer-events-none ${b ? "absolute top-12" : "fixed top-[3.75rem]"} left-1/2 -translate-x-1/2 z-20 w-[min(420px,88%)] px-4 py-2 rounded-xl bg-slate-950/90 border border-rose-400/40 shadow-xl`,
				children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "flex items-center justify-between gap-2 text-xs",
					children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						className: "font-semibold text-white truncate",
						children: F.name
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8239,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
						className: "font-mono tabular-nums text-[11px] text-amber-300 shrink-0",
						children: F.hp > 0 ? `${F.hp}/${F.maxHp} Seals` : "Aperture Open!"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8242,
						columnNumber: 13
					}, void 0)]
				}, void 0, !0, {
					fileName: q,
					lineNumber: 8238,
					columnNumber: 11
				}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "mt-1.5 flex items-center gap-1.5",
					children: Array.from({ length: F.maxHp }, (e, t) => /* @__PURE__ */ (0, H.jsxDEV)("div", { className: `h-1.5 flex-1 rounded-full transition-colors ${t < F.hp ? "bg-gradient-to-r from-rose-500 to-amber-400" : "bg-white/10"}` }, t, !1, {
						fileName: q,
						lineNumber: 8250,
						columnNumber: 15
					}, void 0))
				}, void 0, !1, {
					fileName: q,
					lineNumber: 8248,
					columnNumber: 11
				}, void 0)]
			}, void 0, !0, {
				fileName: q,
				lineNumber: 8233,
				columnNumber: 9
			}, void 0),
			!ge && /* @__PURE__ */ (0, H.jsxDEV)(gt, {
				triggerKey: `${e.index}-${f}`,
				eyebrow: `${e.act === 1 ? "Act I" : e.act === 2 ? "Act II" : e.act === 3 ? "Act III" : e.act === 4 ? "Act IV" : e.act === 5 ? "Act V" : "Act VI"} · ${e.stageKind === "level" ? "Level" : e.stageKind === "trial" ? "Trial" : e.stageKind === "domain" ? "Domain" : e.stageKind === "anomaly" ? "Anomaly" : "Singularity"} ${e.stageNumber} of ${e.stageTotal} · ${e.difficultyTier}`,
				title: e.title,
				description: e.atmosphere,
				accentColor: De.accent,
				isLightBg: De.isLightBg,
				embedded: b
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8265,
				columnNumber: 9
			}, void 0),
			!ge && Me && !z && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `hidden md:block ${b ? "absolute bottom-14" : "fixed bottom-24"} left-1/2 -translate-x-1/2 z-20`,
				children: /* @__PURE__ */ (0, H.jsxDEV)("button", {
					type: "button",
					onClick: () => ht(Me),
					className: "px-4 py-2 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-white border border-amber-400/40 text-xs font-medium shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
					children: [
						"Press F or Click to speak with ",
						Me.name,
						" (",
						Me.role,
						")"
					]
				}, void 0, !0, {
					fileName: q,
					lineNumber: 8305,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8300,
				columnNumber: 9
			}, void 0),
			!ge && z && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `${b ? "absolute bottom-4 w-[min(620px,92%)]" : "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-20 w-[min(620px,92vw)]"} left-1/2 -translate-x-1/2 z-30 rounded-2xl bg-[#0D1321]/95 border border-white/15 p-4 sm:p-5 shadow-2xl`,
				children: [
					/* @__PURE__ */ (0, H.jsxDEV)("div", {
						className: "flex items-center justify-between text-xs mb-2 gap-2",
						children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "font-semibold text-amber-300 truncate",
							children: [
								z.npc.lines[z.lineIndex].speaker,
								" ·",
								" ",
								/* @__PURE__ */ (0, H.jsxDEV)("span", {
									className: "text-slate-400 font-normal",
									children: z.npc.role
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8327,
									columnNumber: 15
								}, void 0)
							]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8325,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "font-mono tabular-nums text-slate-400 shrink-0",
							children: [
								z.lineIndex + 1,
								" / ",
								z.npc.lines.length
							]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8331,
							columnNumber: 13
						}, void 0)]
					}, void 0, !0, {
						fileName: q,
						lineNumber: 8324,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("p", {
						className: "text-sm md:text-base text-slate-100 leading-relaxed",
						children: z.npc.lines[z.lineIndex].text
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8335,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("div", {
						className: "mt-4 flex items-center justify-end gap-2",
						children: /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							onClick: _t,
							className: "px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer",
							children: z.lineIndex + 1 < z.npc.lines.length ? /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "sm:hidden",
								children: "Continue"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8346,
								columnNumber: 19
							}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "hidden sm:inline",
								children: "Continue (Space / F)"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8347,
								columnNumber: 19
							}, void 0)] }, void 0, !0, {
								fileName: q,
								lineNumber: 8345,
								columnNumber: 17
							}, void 0) : "Close"
						}, void 0, !1, {
							fileName: q,
							lineNumber: 8339,
							columnNumber: 13
						}, void 0)
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8338,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, !0, {
				fileName: q,
				lineNumber: 8317,
				columnNumber: 9
			}, void 0),
			!ge && j && !z && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `pointer-events-none ${b ? "absolute bottom-14 w-[min(600px,92%)]" : "fixed bottom-40 md:bottom-16 w-[min(600px,92vw)]"} left-1/2 -translate-x-1/2 z-20 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-slate-950/88 border border-white/15 text-center shadow-xl`,
				children: /* @__PURE__ */ (0, H.jsxDEV)("p", {
					className: "text-xs sm:text-sm md:text-base text-slate-100 leading-relaxed",
					children: j
				}, void 0, !1, {
					fileName: q,
					lineNumber: 8366,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8359,
				columnNumber: 9
			}, void 0),
			(e.abilities.gravityRotate || e.abilities.gravityFlip || e.anomalyGravityRotation || (e.anomalyPortals?.length ?? 0) > 0) && (() => {
				let e = N === 0 ? "Floor · 0°" : N === 1 ? "Left Wall · 90°" : N === 2 ? "Ceiling · 180°" : "Right Wall · 270°", t = N === 0 ? 0 : N === 1 ? 90 : N === 2 ? 180 : 270, n = N === 0 ? "#FB7185" : N === 1 ? "#22D3EE" : N === 2 ? "#E879F9" : "#FBBF24";
				return /* @__PURE__ */ (0, H.jsxDEV)("div", {
					"aria-label": `Gravity orientation: ${e}`,
					className: `pointer-events-none ${b ? `absolute ${F ? "top-24" : "top-12"} right-3` : `fixed ${F ? "top-[7.4rem] sm:top-[4.15rem]" : "top-[max(4.15rem,calc(env(safe-area-inset-top)+3.5rem))]"} right-3 sm:right-5`} z-20 inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border shadow-md whitespace-nowrap transition-colors ${De.isLightBg ? "bg-slate-950/90 text-slate-100 border-rose-500/40" : "bg-slate-950/85 text-slate-100 border-white/15"}`,
					children: [/* @__PURE__ */ (0, H.jsxDEV)("svg", {
						viewBox: "0 0 20 20",
						"aria-hidden": "true",
						className: "w-4 h-4 shrink-0 transition-transform duration-300",
						style: {
							transform: `rotate(${t}deg)`,
							color: n
						},
						children: [/* @__PURE__ */ (0, H.jsxDEV)("circle", {
							cx: "10",
							cy: "10",
							r: "8.25",
							fill: "none",
							stroke: "currentColor",
							strokeOpacity: "0.35",
							strokeWidth: "1.4"
						}, void 0, !1, {
							fileName: q,
							lineNumber: 8424,
							columnNumber: 15
						}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("path", {
							d: "M10 4.5v9.5m0 0-3.25-3.25M10 14l3.25-3.25",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "2",
							strokeLinecap: "round",
							strokeLinejoin: "round"
						}, void 0, !1, {
							fileName: q,
							lineNumber: 8433,
							columnNumber: 15
						}, void 0)]
					}, void 0, !0, {
						fileName: q,
						lineNumber: 8418,
						columnNumber: 13
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
						className: "font-mono tabular-nums text-[11px] font-semibold tracking-tight",
						children: e
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8442,
						columnNumber: 13
					}, void 0)]
				}, void 0, !0, {
					fileName: q,
					lineNumber: 8402,
					columnNumber: 11
				}, void 0);
			})(),
			!ge && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `pointer-events-none ${b ? "absolute bottom-3" : "fixed bottom-4"} left-1/2 -translate-x-1/2 z-10 hidden md:flex items-center gap-3.5 px-4 py-1.5 rounded-lg text-xs whitespace-nowrap ${De.isLightBg ? "bg-slate-900/10 text-slate-800" : "bg-black/40 text-slate-300 border border-white/10"}`,
				children: [
					/* @__PURE__ */ (0, H.jsxDEV)("span", { children: [
						"Move: ",
						kt(Ke.keyBindings.moveLeft, 1),
						" /",
						" ",
						kt(Ke.keyBindings.moveRight, 1)
					] }, void 0, !0, {
						fileName: q,
						lineNumber: 8460,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8464,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", { children: ["Jump / 2× Jump: ", kt(Ke.keyBindings.jump, 2)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8465,
						columnNumber: 11
					}, void 0),
					e.abilities.phaseShift && /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8470,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", { children: [
						"Phase: ",
						kt(Ke.keyBindings.phase, 2),
						" (",
						M ? "Copper" : "Cobalt",
						")"
					] }, void 0, !0, {
						fileName: q,
						lineNumber: 8471,
						columnNumber: 15
					}, void 0)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8469,
						columnNumber: 13
					}, void 0),
					e.abilities.echoClone && /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8479,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", { children: [
						"Echo: ",
						kt(Ke.keyBindings.echo, 2),
						" (",
						P === "active" ? "Active" : P === "cooldown" ? "Wait" : "Ready",
						")"
					] }, void 0, !0, {
						fileName: q,
						lineNumber: 8480,
						columnNumber: 15
					}, void 0)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8478,
						columnNumber: 13
					}, void 0),
					e.abilities.inkCast && /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8493,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", { children: [
						"Ink Ledge: ",
						kt(Ke.keyBindings.inkCast, 2),
						" (",
						fe,
						"/2)"
					] }, void 0, !0, {
						fileName: q,
						lineNumber: 8494,
						columnNumber: 15
					}, void 0)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8492,
						columnNumber: 13
					}, void 0),
					(e.abilities.gravityRotate || e.abilities.gravityFlip || N !== 0) && /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8503,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
						className: `font-semibold ${N === 0 ? De.isLightBg ? "text-rose-700" : "text-rose-300" : N === 1 ? "text-cyan-400" : N === 2 ? "text-fuchsia-400" : "text-amber-400"}`,
						children: [
							"Gravity:",
							" ",
							N === 0 ? "0°" : N === 1 ? "90°" : N === 2 ? "180°" : "270°"
						]
					}, void 0, !0, {
						fileName: q,
						lineNumber: 8504,
						columnNumber: 15
					}, void 0)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8502,
						columnNumber: 13
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8528,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", { children: ["Talk: ", kt(Ke.keyBindings.interact, 1)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8529,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8530,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("span", { children: ["Retry: ", kt(Ke.keyBindings.retry, 1)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8531,
						columnNumber: 11
					}, void 0),
					p && /* @__PURE__ */ (0, H.jsxDEV)(H.Fragment, { children: [/* @__PURE__ */ (0, H.jsxDEV)("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, !1, {
						fileName: q,
						lineNumber: 8534,
						columnNumber: 15
					}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", { children: ["Hint: ", kt(Ke.keyBindings.hint, 1)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8535,
						columnNumber: 15
					}, void 0)] }, void 0, !0, {
						fileName: q,
						lineNumber: 8533,
						columnNumber: 13
					}, void 0)
				]
			}, void 0, !0, {
				fileName: q,
				lineNumber: 8451,
				columnNumber: 9
			}, void 0),
			!ge && Qe.some((e) => et(h, e.id) > 0) && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				"aria-label": "Power-Up Satchel",
				className: `${b ? "absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)]" : "fixed bottom-[calc(8.75rem+env(safe-area-inset-bottom))] left-3 max-w-[calc(100vw-7.5rem)] md:bottom-4 md:left-4 md:max-w-none"} z-20 flex flex-wrap items-center gap-1.5`,
				children: Qe.map((e) => {
					let t = et(h, e.id);
					return t <= 0 ? null : /* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						onClick: () => {
							x.unlock(), C?.(e.id);
						},
						title: `${e.name} (${e.durationSeconds > 0 ? `${e.durationSeconds}s` : "Instant"}) — Press ${e.hotkey}`,
						className: "inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg bg-[#0D1321]/90 hover:bg-[#162036] border border-white/15 text-xs text-slate-100 shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
						style: { borderColor: `${e.color}66` },
						children: [
							/* @__PURE__ */ (0, H.jsxDEV)("span", {
								"aria-hidden": "true",
								className: "w-2 h-2 rounded-full shrink-0",
								style: { backgroundColor: e.color }
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8571,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "hidden sm:inline font-mono tabular-nums text-[10px] text-slate-400",
								children: [
									"[",
									e.hotkey,
									"]"
								]
							}, void 0, !0, {
								fileName: q,
								lineNumber: 8576,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "font-medium",
								children: e.shortLabel
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8579,
								columnNumber: 17
							}, void 0),
							/* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "font-mono tabular-nums font-semibold",
								style: { color: e.color },
								children: ["×", t]
							}, void 0, !0, {
								fileName: q,
								lineNumber: 8580,
								columnNumber: 17
							}, void 0)
						]
					}, e.id, !0, {
						fileName: q,
						lineNumber: 8558,
						columnNumber: 15
					}, void 0);
				})
			}, void 0, !1, {
				fileName: q,
				lineNumber: 8546,
				columnNumber: 9
			}, void 0),
			!ge && !z && Ke.visibilityMode !== "hidden" && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `${Ke.visibilityMode === "always" ? b ? "absolute" : "fixed" : b ? "md:hidden absolute" : "md:hidden fixed"} inset-0 z-20 pointer-events-none select-none`,
				children: [
					Ke.icons.move.enabled && (() => {
						let e = Ke.icons.move, t = At(e.shape), n = jt(e.accent, "move"), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return Ke.movementStyle === "split" ? /* @__PURE__ */ (0, H.jsxDEV)("div", {
							style: r,
							className: "absolute flex items-center gap-3 pointer-events-auto touch-none",
							children: [/* @__PURE__ */ (0, H.jsxDEV)("button", {
								type: "button",
								"aria-label": "Move Left",
								onPointerDown: (e) => {
									x.unlock(), e.currentTarget.setPointerCapture(e.pointerId), V.current.left = !0, V.current.right = !1, ft("left");
								},
								onPointerUp: (e) => {
									e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), V.current.left = !1, ft((e) => e === "left" ? null : e);
								},
								onPointerCancel: () => {
									V.current.left = !1, ft(null);
								},
								className: `w-[56px] h-[56px] ${t} border flex items-center justify-center shadow-xl active:scale-95 transition-transform touch-none ${lt === "left" ? "bg-amber-500 text-slate-950 border-amber-200" : n}`,
								children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
									glyph: e.glyph,
									side: "left",
									className: "w-5 h-5"
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8653,
									columnNumber: 25
								}, void 0)
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8624,
								columnNumber: 23
							}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("button", {
								type: "button",
								"aria-label": "Move Right",
								onPointerDown: (e) => {
									x.unlock(), e.currentTarget.setPointerCapture(e.pointerId), V.current.right = !0, V.current.left = !1, ft("right");
								},
								onPointerUp: (e) => {
									e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), V.current.right = !1, ft((e) => e === "right" ? null : e);
								},
								onPointerCancel: () => {
									V.current.right = !1, ft(null);
								},
								className: `w-[56px] h-[56px] ${t} border flex items-center justify-center shadow-xl active:scale-95 transition-transform touch-none ${lt === "right" ? "bg-amber-500 text-slate-950 border-amber-200" : n}`,
								children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
									glyph: e.glyph,
									side: "right",
									className: "w-5 h-5"
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8684,
									columnNumber: 25
								}, void 0)
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8655,
								columnNumber: 23
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8620,
							columnNumber: 21
						}, void 0) : /* @__PURE__ */ (0, H.jsxDEV)("div", {
							ref: pt,
							role: "group",
							"aria-label": "Horizontal movement rocker",
							style: r,
							onPointerDown: (e) => {
								x.unlock(), e.currentTarget.setPointerCapture(e.pointerId), mt(e.clientX);
							},
							onPointerMove: (e) => {
								e.buttons === 0 && e.pointerType === "mouse" || !e.currentTarget.hasPointerCapture(e.pointerId) && e.pointerType === "mouse" || mt(e.clientX);
							},
							onPointerUp: (e) => {
								e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), U();
							},
							onPointerCancel: () => {
								U();
							},
							className: `absolute flex items-center gap-2 p-1.5 ${t} border shadow-xl pointer-events-auto touch-none ${e.accent === "default" && De.isLightBg ? "bg-slate-900/85 border-slate-900/25" : e.accent === "default" ? "bg-slate-950/80 border-white/15" : n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
								"aria-label": "Move Left",
								className: `w-[54px] h-[54px] ${t} border flex items-center justify-center transition-transform pointer-events-none ${lt === "left" ? "bg-amber-500 text-slate-950 border-amber-200 scale-95" : "bg-white/10 text-white border-white/15"}`,
								children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
									glyph: e.glyph,
									side: "left",
									className: "w-5 h-5"
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8735,
									columnNumber: 23
								}, void 0)
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8727,
								columnNumber: 21
							}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
								"aria-label": "Move Right",
								className: `w-[54px] h-[54px] ${t} border flex items-center justify-center transition-transform pointer-events-none ${lt === "right" ? "bg-amber-500 text-slate-950 border-amber-200 scale-95" : "bg-white/10 text-white border-white/15"}`,
								children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
									glyph: e.glyph,
									side: "right",
									className: "w-5 h-5"
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8745,
									columnNumber: 23
								}, void 0)
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8737,
								columnNumber: 21
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8691,
							columnNumber: 19
						}, void 0);
					})(),
					Ke.icons.retry.enabled && (() => {
						let e = Ke.icons.retry, t = At(e.shape), n = jt(e.accent, "retry"), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Retry from checkpoint",
							style: r,
							onPointerDown: () => {
								x.unlock(), V.current.retryJustPressed = !0;
							},
							className: `absolute ${e.showLabel ? "min-w-[44px] h-11 px-2.5 gap-0.5" : "w-11 h-11"} ${t} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${e.accent === "default" && De.isLightBg ? "bg-slate-900/85 text-amber-200 border-slate-900/25" : n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8778,
								columnNumber: 21
							}, void 0), e.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "text-[9px] font-bold uppercase tracking-wider",
								children: e.label
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8780,
								columnNumber: 23
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8762,
							columnNumber: 19
						}, void 0);
					})(),
					p && w && Ke.icons.hint.enabled && (() => {
						let e = Ke.icons.hint, t = At(e.shape), n = jt(e.accent, "hint", { active: m }), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": m ? "Hide path hint" : "Show path hint",
							"aria-pressed": m,
							style: r,
							onPointerDown: () => {
								x.unlock(), w();
							},
							className: `absolute ${e.showLabel ? "h-11 px-3.5 gap-1.5" : "w-11 h-11"} ${t} border flex items-center justify-center text-xs font-semibold shadow-lg active:scale-95 transition-transform pointer-events-auto touch-none ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8816,
								columnNumber: 21
							}, void 0), e.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", { children: e.label }, void 0, !1, {
								fileName: q,
								lineNumber: 8817,
								columnNumber: 39
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8803,
							columnNumber: 19
						}, void 0);
					})(),
					Me && Ke.icons.interact.enabled && (() => {
						let e = Ke.icons.interact, t = At(e.shape), n = jt(e.accent, "interact"), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": `Talk to ${Me.name}`,
							style: r,
							onPointerDown: () => {
								x.unlock(), V.current.interactJustPressed = !0;
							},
							className: `absolute h-11 px-4 ${t} border flex items-center gap-1.5 text-xs font-bold shadow-lg active:scale-95 transition-transform pointer-events-auto touch-none whitespace-nowrap ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8847,
								columnNumber: 21
							}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", { children: e.showLabel ? `${e.label} · ${Me.name}` : Me.name }, void 0, !1, {
								fileName: q,
								lineNumber: 8848,
								columnNumber: 21
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8837,
							columnNumber: 19
						}, void 0);
					})(),
					e.abilities.echoClone && Ke.icons.echo.enabled && (() => {
						let e = Ke.icons.echo, t = At(e.shape), n = jt(e.accent, "echo", { active: P === "active" }), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Project Temporal Echo",
							style: r,
							onPointerDown: () => {
								x.unlock(), V.current.echoJustPressed = !0;
							},
							className: `absolute w-[48px] h-[48px] ${t} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8881,
								columnNumber: 21
							}, void 0), e.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "text-[9px] font-bold mt-0.5 whitespace-nowrap",
								children: e.label
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8883,
								columnNumber: 23
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8871,
							columnNumber: 19
						}, void 0);
					})(),
					e.abilities.inkCast && Ke.icons.inkCast.enabled && (() => {
						let e = Ke.icons.inkCast, t = At(e.shape), n = jt(e.accent, "inkCast", { depleted: fe <= 0 }), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Cast Temporary Ink Ledge",
							style: r,
							onPointerDown: () => {
								x.unlock(), V.current.inkCastJustPressed = !0;
							},
							className: `absolute w-[48px] h-[48px] ${t} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8917,
								columnNumber: 21
							}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "text-[9px] font-bold mt-0.5 whitespace-nowrap",
								children: [e.showLabel ? `${e.label} ` : "", /* @__PURE__ */ (0, H.jsxDEV)("span", {
									className: "font-mono",
									children: fe
								}, void 0, !1, {
									fileName: q,
									lineNumber: 8920,
									columnNumber: 23
								}, void 0)]
							}, void 0, !0, {
								fileName: q,
								lineNumber: 8918,
								columnNumber: 21
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8907,
							columnNumber: 19
						}, void 0);
					})(),
					e.abilities.phaseShift && Ke.icons.phase.enabled && (() => {
						let e = Ke.icons.phase, t = At(e.shape), n = jt(e.accent, "phase", { altPlane: M }), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Phase shift plane",
							style: r,
							onPointerDown: () => {
								x.unlock(), V.current.phaseJustPressed = !0;
							},
							className: `absolute w-[52px] h-[52px] ${t} border flex flex-col items-center justify-center leading-none shadow-lg active:scale-90 transition-transform pointer-events-auto touch-none ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								planeLabel: M ? "B" : "A",
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8950,
								columnNumber: 21
							}, void 0), e.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "text-[8px] uppercase tracking-wider font-bold opacity-90 mt-0.5 whitespace-nowrap",
								children: e.label
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8956,
								columnNumber: 23
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8940,
							columnNumber: 19
						}, void 0);
					})(),
					Ke.icons.jump.enabled && (() => {
						let e = Ke.icons.jump, t = At(e.shape), n = jt(e.accent, "jump"), r = Mt(e, {
							topSafePx: 62,
							bottomSafeExpr: "max(0.45rem, env(safe-area-inset-bottom, 0px))"
						});
						return /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Jump or Double Jump",
							style: r,
							onPointerDown: (e) => {
								x.unlock(), e.currentTarget.setPointerCapture(e.pointerId), V.current.jumpHeld = !0, V.current.jumpJustPressed = !0;
							},
							onPointerUp: (e) => {
								e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId), V.current.jumpHeld = !1;
							},
							onPointerCancel: () => {
								V.current.jumpHeld = !1;
							},
							className: `absolute w-[66px] h-[66px] ${t} flex flex-col items-center justify-center leading-none shadow-xl active:scale-95 transition-transform pointer-events-auto touch-none ${n}`,
							children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: e.glyph,
								className: "w-5 h-5"
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8996,
								columnNumber: 21
							}, void 0), e.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", {
								className: "text-[9px] font-bold uppercase tracking-wider mt-0.5 whitespace-nowrap",
								children: e.label
							}, void 0, !1, {
								fileName: q,
								lineNumber: 8998,
								columnNumber: 23
							}, void 0)]
						}, void 0, !0, {
							fileName: q,
							lineNumber: 8975,
							columnNumber: 19
						}, void 0);
					})()
				]
			}, void 0, !0, {
				fileName: q,
				lineNumber: 8596,
				columnNumber: 11
			}, void 0)
		]
	}, void 0, !0, {
		fileName: q,
		lineNumber: 8200,
		columnNumber: 5
	}, void 0);
}, Ln = class extends g {
	constructor() {
		super(), this.name = "RoomEnvironment", this.position.y = -3.5;
		let e = new l();
		e.deleteAttribute("uv");
		let t = new p({ side: c }), n = new p(), r = new h(16777215, 900, 28, 2);
		r.position.set(.418, 16.199, .3), this.add(r);
		let i = new d(e, t);
		i.position.set(-.757, 13.219, .717), i.scale.set(31.713, 28.305, 28.591), this.add(i);
		let a = new u(e, n, 6), o = new m();
		o.position.set(-10.906, 2.009, 1.846), o.rotation.set(0, -.195, 0), o.scale.set(2.328, 7.905, 4.651), o.updateMatrix(), a.setMatrixAt(0, o.matrix), o.position.set(-5.607, -.754, -.758), o.rotation.set(0, .994, 0), o.scale.set(1.97, 1.534, 3.955), o.updateMatrix(), a.setMatrixAt(1, o.matrix), o.position.set(6.167, .857, 7.803), o.rotation.set(0, .561, 0), o.scale.set(3.927, 6.285, 3.687), o.updateMatrix(), a.setMatrixAt(2, o.matrix), o.position.set(-2.017, .018, 6.124), o.rotation.set(0, .333, 0), o.scale.set(2.002, 4.566, 2.064), o.updateMatrix(), a.setMatrixAt(3, o.matrix), o.position.set(2.291, -.756, -2.621), o.rotation.set(0, -.286, 0), o.scale.set(1.546, 1.552, 1.496), o.updateMatrix(), a.setMatrixAt(4, o.matrix), o.position.set(-2.193, -.369, -5.547), o.rotation.set(0, .516, 0), o.scale.set(3.875, 3.487, 2.986), o.updateMatrix(), a.setMatrixAt(5, o.matrix), this.add(a);
		let s = new d(e, Rn(50));
		s.position.set(-16.116, 14.37, 8.208), s.scale.set(.1, 2.428, 2.739), this.add(s);
		let f = new d(e, Rn(50));
		f.position.set(-16.109, 18.021, -8.207), f.scale.set(.1, 2.425, 2.751), this.add(f);
		let g = new d(e, Rn(17));
		g.position.set(14.904, 12.198, -1.832), g.scale.set(.15, 4.265, 6.331), this.add(g);
		let _ = new d(e, Rn(43));
		_.position.set(-.462, 8.89, 14.52), _.scale.set(4.38, 5.441, .088), this.add(_);
		let v = new d(e, Rn(20));
		v.position.set(3.235, 11.486, -12.541), v.scale.set(2.5, 2, .1), this.add(v);
		let y = new d(e, Rn(100));
		y.position.set(0, 20, 0), y.scale.set(1, .1, 1), this.add(y);
	}
	dispose() {
		let e = /* @__PURE__ */ new Set();
		this.traverse((t) => {
			t.isMesh && (e.add(t.geometry), e.add(t.material));
		});
		for (let t of e) t.dispose();
	}
};
function Rn(e) {
	return new f({
		color: 0,
		emissive: 16777215,
		emissiveIntensity: e
	});
}
// src/game/Sanctuary3D.tsx
var Y = "/app/applet/src/game/Sanctuary3D.tsx", zn = [
	{
		speaker: "The Creator",
		text: "Welcome, Dot. From a quiet square in Flat Town across twelve levels of ink and light, you climbed out of your plane to meet me."
	},
	{
		speaker: "Dot",
		text: "Everything here has volume—front, back, and depth! This is what I saw in that single flashing moment when the Pulsing Circle caught me."
	},
	{
		speaker: "The Creator",
		text: "Yet look above the Sanctuary, Dot. Notice that violet lattice folding through the sky—even I cannot comprehend what casts it."
	},
	{
		speaker: "Dot",
		text: "Wait... even you don’t understand it? You mean there is a dimension higher than the 3D dimension?!"
	},
	{
		speaker: "The Creator",
		text: "Yes. Beyond height, width, and depth lies a Fourth Dimension ruled by an entity whispered of only as the 4D Monarch."
	},
	{
		speaker: "The Creator",
		text: "Take this new mission, Dot: step past my Sanctuary through the fifteen levels ahead, and discover what lies beyond the 3rd dimension."
	}
], Bn = new s.Vector3(), Vn = new s.Vector3(), Hn = new s.Vector3(), Un = new s.Vector3(), Wn = new s.Object3D();
function Gn() {
	let e = document.createElement("canvas");
	e.width = 512, e.height = 512;
	let t = e.getContext("2d");
	t.fillStyle = "#182030", t.fillRect(0, 0, 512, 512), t.strokeStyle = "rgba(248, 250, 252, 0.08)", t.lineWidth = 2;
	for (let e = 0; e <= 512; e += 64) t.beginPath(), t.moveTo(e, 0), t.lineTo(e, 512), t.stroke(), t.beginPath(), t.moveTo(0, e), t.lineTo(512, e), t.stroke();
	t.strokeStyle = "rgba(245, 158, 11, 0.35)", t.lineWidth = 3, t.strokeRect(10, 10, 492, 492);
	let n = new s.CanvasTexture(e);
	return n.colorSpace = s.SRGBColorSpace, n.wrapS = s.RepeatWrapping, n.wrapT = s.RepeatWrapping, n;
}
function Kn() {
	let e = document.createElement("canvas");
	e.width = 128, e.height = 128;
	let t = e.getContext("2d"), n = t.createRadialGradient(64, 64, 4, 64, 64, 60);
	n.addColorStop(0, "rgba(0, 0, 0, 0.6)"), n.addColorStop(1, "rgba(0, 0, 0, 0)"), t.fillStyle = n, t.fillRect(0, 0, 128, 128);
	let r = new s.CanvasTexture(e);
	return r.colorSpace = s.SRGBColorSpace, r;
}
var qn = ({ lumensCount: e, deaths: t, elapsedSeconds: r, muted: o, equippedDotSkin: c = null, equippedBgSkin: l = null, controlProfile: u, onToggleMute: d, onOpenChapters: f, onOpenControls: p, onJourneyComplete: m, onProgressChange: h }) => {
	let g = u ?? Dt(Et()), _ = i(g);
	_.current = g;
	let v = i(null), [y, b] = a("3d"), [S, C] = a(() => typeof window < "u" && window.innerWidth < 768), [w, T] = a(!1), [E, D] = a(null), [ee, te] = a(!1), [O, ne] = a(!1), re = i(y);
	re.current = y;
	let ie = i(!1);
	ie.current = E !== null;
	let k = i(!1);
	k.current = ee;
	let ae = i(h);
	ae.current = h;
	let oe = i(c);
	oe.current = c;
	let se = i(l);
	se.current = l;
	let A = i(null), j = i({
		x: 0,
		z: 0,
		jump: !1
	});
	n(() => {
		let e = A.current;
		if (!e) return;
		let t = B(c)?.dotPalette, n = B(l)?.bgPalette, r = at(c), i = ot(c);
		if (e.dotBodyMat.color.setHex(t?.bodyHex ?? 16776171), e.dotBodyMat.emissive.setHex(t?.emissiveHex ?? 16096779), e.dotBodyMat.emissiveIntensity = i ? .12 : .22, e.eyeMat.color.setHex(t?.eyeHex ?? 988970), e.eyeMat.emissive.setHex(i ? t?.eyeHex ?? 16707722 : 0), e.eyeMat.emissiveIntensity = i ? .45 : 0, e.sovereignTrailPoints.visible = r, r) {
			let n = st(c);
			e.sovereignTrailMat.uniforms.uColorA.value.set(n.particleColors[0]), e.sovereignTrailMat.uniforms.uColorB.value.set(n.particleColors[2]), e.gimbalMatA.color.set(t?.trailRimColor ?? n.particleColors[1]), e.gimbalMatA.emissive.set(t?.trailRimColor ?? n.particleColors[1]), e.gimbalMatA.emissiveIntensity = .35, e.gimbalMatB.color.set(n.particleColors[0]), e.gimbalMatB.emissive.set(n.particleColors[0]), e.gimbalMatB.emissiveIntensity = .35;
		} else e.gimbalMatA.color.setHex(15381256), e.gimbalMatA.emissive.setHex(0), e.gimbalMatA.emissiveIntensity = 0, e.gimbalMatB.color.setHex(14251782), e.gimbalMatB.emissive.setHex(0), e.gimbalMatB.emissiveIntensity = 0;
		let a = n?.skyHex ?? 527381;
		e.scene.background = new s.Color(a), e.scene.fog = new s.FogExp2(a, .018), e.rimLight.color.setHex(n?.premiumFx?.landingRingHex ?? 16498468), e.bgPrismMat.color.setHex(n?.premiumFx?.landingRingHex ?? 16498468), e.bgPrismMat.emissive.setHex(n?.premiumFx?.landingSparkHex ?? 16096779);
	}, [c, l]), n(() => {
		x.unlock();
	}, []), n(() => {
		let e = v.current;
		if (!e) return;
		let t = (() => {
			let e = document.createElement("canvas").getContext("webgl2");
			if (!e) return !0;
			let t = e.getExtension("WEBGL_debug_renderer_info"), n = t ? t.UNMASKED_RENDERER_WEBGL : e.RENDERER, r = String(e.getParameter(n));
			return e.getExtension("WEBGL_lose_context")?.loseContext(), /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(r);
		})(), n = new s.Scene(), r = B(se.current)?.bgPalette, i = r?.skyHex ?? 527381;
		n.background = new s.Color(i), n.fog = new s.FogExp2(i, .018);
		let a = e.clientWidth || window.innerWidth, o = e.clientHeight || window.innerHeight, c = new s.PerspectiveCamera(48, a / o, .1, 180);
		c.position.set(0, 6.5, 25);
		let l = new s.WebGLRenderer({
			antialias: !t,
			powerPreference: "high-performance"
		});
		l.setSize(a, o), l.outputColorSpace = s.SRGBColorSpace, l.toneMapping = s.ACESFilmicToneMapping, l.toneMappingExposure = 1.1, l.setPixelRatio(t ? 1 : Math.min(window.devicePixelRatio || 1, 2)), l.shadowMap.enabled = !t, l.shadowMap.type = s.PCFSoftShadowMap, e.appendChild(l.domElement);
		let u = (e) => {
			e.preventDefault(), ne(!0);
		}, d = () => {
			ne(!1);
		};
		l.domElement.addEventListener("webglcontextlost", u), l.domElement.addEventListener("webglcontextrestored", d);
		let f = new s.PMREMGenerator(l);
		n.environment = f.fromScene(new Ln(), .04).texture, f.dispose();
		let p = new s.HemisphereLight(9684477, 1976635, .75);
		n.add(p);
		let m = new s.DirectionalLight(16773590, 1.85);
		m.position.set(14, 24, 14), m.castShadow = !t, m.shadow.mapSize.width = 1024, m.shadow.mapSize.height = 1024, m.shadow.camera.left = -26, m.shadow.camera.right = 26, m.shadow.camera.top = 26, m.shadow.camera.bottom = -26, m.shadow.camera.near = 2, m.shadow.camera.far = 65, m.shadow.bias = -5e-4, m.shadow.normalBias = .02, n.add(m);
		let h = new s.PointLight(r?.premiumFx?.landingRingHex ?? 16498468, 2.2, 42, 1.4);
		h.position.set(0, 8.5, -22), n.add(h);
		let g = Gn();
		g.anisotropy = l.capabilities.getMaxAnisotropy();
		let y = Kn(), S = new s.MeshStandardMaterial({
			map: g,
			roughness: .72,
			metalness: .14
		}), w = new s.MeshStandardMaterial({
			color: 15381256,
			roughness: .24,
			metalness: .88
		}), E = new s.MeshStandardMaterial({
			color: 14251782,
			roughness: .34,
			metalness: .82
		}), D = new s.MeshStandardMaterial({
			color: 3359061,
			roughness: .55,
			metalness: .65
		}), ee = new s.MeshStandardMaterial({
			color: 16317180,
			roughness: .45,
			metalness: .08
		}), te = [
			{
				x: 0,
				y: 0,
				z: 15,
				w: 6.4,
				h: 1,
				d: 6.4
			},
			{
				x: 0,
				y: .75,
				z: 8,
				w: 4.4,
				h: 1,
				d: 4.4
			},
			{
				x: 0,
				y: 1.5,
				z: 1.5,
				w: 4.4,
				h: 1,
				d: 4.4
			},
			{
				x: 0,
				y: 2.25,
				z: -5,
				w: 4.4,
				h: 1,
				d: 4.4
			},
			{
				x: 0,
				y: 3,
				z: -15.5,
				w: 12.5,
				h: 1.4,
				d: 12.5
			}
		], O = new s.Group(), ce = [
			g,
			y,
			S,
			w,
			E,
			D,
			ee
		];
		te.forEach((e, t) => {
			let n = new s.BoxGeometry(e.w, e.h, e.d), r = new s.Mesh(n, S);
			r.position.set(e.x, e.y - e.h * .5, e.z), r.receiveShadow = !0, r.castShadow = !0, O.add(r), ce.push(n);
			let i = new s.BoxGeometry(e.w + .16, .14, e.d + .16), a = new s.Mesh(i, t === te.length - 1 ? w : D);
			a.position.set(e.x, e.y - .1, e.z), a.receiveShadow = !0, O.add(a), ce.push(i);
		}), n.add(O);
		let le = B(oe.current)?.dotPalette, M = new s.Group(), ue = new s.SphereGeometry(.62, 32, 24), N = new s.MeshStandardMaterial({
			color: le?.bodyHex ?? 16776171,
			emissive: le?.emissiveHex ?? 16096779,
			emissiveIntensity: .22,
			roughness: .22,
			metalness: .12
		}), de = new s.Mesh(ue, N);
		de.position.y = .65, de.castShadow = !0, M.add(de);
		let fe = new s.SphereGeometry(.11, 16, 12), pe = new s.MeshStandardMaterial({
			color: le?.eyeHex ?? 988970,
			roughness: .15,
			metalness: .3
		}), P = at(oe.current), me = ot(oe.current);
		N.emissiveIntensity = me ? .12 : .22, pe.emissive.setHex(me ? le?.eyeHex ?? 16707722 : 0), pe.emissiveIntensity = me ? .45 : 0;
		let F = st(oe.current), he = /* @__PURE__ */ new Float32Array(132), ge = /* @__PURE__ */ new Float32Array(44), _e = /* @__PURE__ */ new Float32Array(44), I = Array.from({ length: 44 }, () => ({
			vx: 0,
			vy: .4,
			vz: 0,
			life: Math.random(),
			maxLife: .9 + Math.random() * .6
		}));
		for (let e = 0; e < 44; e++) he[e * 3] = 0, he[e * 3 + 1] = 10.5, he[e * 3 + 2] = 15, ge[e] = Math.random() * Math.PI * 2, _e[e] = 1;
		let ve = new s.BufferGeometry();
		ve.setAttribute("position", new s.BufferAttribute(he, 3)), ve.setAttribute("aLife", new s.BufferAttribute(_e, 1)), ve.setAttribute("aSeed", new s.BufferAttribute(ge, 1));
		let L = new s.ShaderMaterial({
			uniforms: {
				uColorA: { value: new s.Color(F.particleColors[0]) },
				uColorB: { value: new s.Color(F.particleColors[2]) },
				uPixelRatio: { value: t ? 1 : Math.min(window.devicePixelRatio || 1, 2) }
			},
			vertexShader: "\n        attribute float aLife;\n        attribute float aSeed;\n        uniform float uPixelRatio;\n        varying float vLife;\n        varying float vSeed;\n        void main() {\n          vLife = aLife;\n          vSeed = aSeed;\n          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);\n          float fade = sin(clamp(aLife, 0.0, 1.0) * 3.14159265);\n          gl_PointSize = (18.0 + 10.0 * fade) * uPixelRatio * (1.0 / max(1.0, -mvPos.z * 0.12));\n          gl_Position = projectionMatrix * mvPos;\n        }\n      ",
			fragmentShader: "\n        uniform vec3 uColorA;\n        uniform vec3 uColorB;\n        varying float vLife;\n        varying float vSeed;\n        void main() {\n          vec2 cxy = 2.0 * gl_PointCoord - 1.0;\n          float r2 = dot(cxy, cxy);\n          if (r2 > 1.0) discard;\n          float glow = exp(-r2 * 3.2);\n          float fade = sin(clamp(vLife, 0.0, 1.0) * 3.14159265);\n          vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * sin(vSeed));\n          gl_FragColor = vec4(col, glow * fade * 0.85);\n        }\n      ",
			transparent: !0,
			depthWrite: !1,
			blending: s.AdditiveBlending
		}), ye = new s.Points(ve, L);
		ye.frustumCulled = !1, ye.visible = P, n.add(ye);
		let R = new s.MeshStandardMaterial({
			color: P ? le?.trailRimColor ?? F.particleColors[1] : 15381256,
			emissive: P ? le?.trailRimColor ?? F.particleColors[1] : 0,
			emissiveIntensity: P ? .35 : 0,
			roughness: .24,
			metalness: .88
		}), be = new s.MeshStandardMaterial({
			color: P ? F.particleColors[0] : 14251782,
			emissive: P ? F.particleColors[0] : 0,
			emissiveIntensity: P ? .35 : 0,
			roughness: .3,
			metalness: .84
		}), xe = new s.MeshStandardMaterial({
			color: r?.premiumFx?.landingRingHex ?? 16498468,
			emissive: r?.premiumFx?.landingSparkHex ?? 16096779,
			emissiveIntensity: r?.premiumFx ? .55 : .35,
			roughness: .35,
			metalness: .7
		});
		A.current = {
			scene: n,
			dotBodyMat: N,
			eyeMat: pe,
			gimbalMatA: R,
			gimbalMatB: be,
			sovereignTrailPoints: ye,
			sovereignTrailMat: L,
			rimLight: h,
			bgPrismMat: xe
		};
		let Se = new s.Mesh(fe, pe);
		Se.position.set(-.2, .72, -.53);
		let Ce = new s.Mesh(fe, pe);
		Ce.position.set(.2, .72, -.53), M.add(Se, Ce);
		let we = new s.TorusGeometry(.88, .038, 12, 48), Te = new s.Mesh(we, R);
		Te.position.y = .65;
		let Ee = new s.Mesh(we, be);
		Ee.position.y = .65, Ee.rotation.x = Math.PI * .5, M.add(Te, Ee);
		let De = new s.PlaneGeometry(1.7, 1.7), Oe = new s.MeshBasicMaterial({
			map: y,
			transparent: !0,
			depthWrite: !1,
			opacity: .55
		}), ke = new s.Mesh(De, Oe);
		ke.rotation.x = -Math.PI * .5, ke.position.y = .02, M.add(ke), M.position.set(0, 10.5, 15), n.add(M), ce.push(ue, N, fe, pe, we, R, be, De, Oe, ve, L);
		let Ae = new s.Group();
		Ae.position.set(0, 3, -18.5);
		let je = new s.CylinderGeometry(2.2, 2.7, .6, 8), Me = new s.Mesh(je, D);
		Me.position.y = .3, Me.castShadow = !0, Me.receiveShadow = !0, Ae.add(Me);
		let Ne = new s.CylinderGeometry(2.35, 2.35, .12, 8), z = new s.Mesh(Ne, w);
		z.position.y = .62, Ae.add(z);
		let Pe = new s.OctahedronGeometry(.95, 0), Fe = new s.MeshPhysicalMaterial({
			color: 16639626,
			emissive: 16096779,
			emissiveIntensity: .45,
			roughness: .1,
			metalness: .05,
			clearcoat: 1,
			transmission: t ? 0 : .72,
			transparent: t,
			opacity: t ? .85 : 1,
			ior: 1.75,
			thickness: 1.2
		}), Ie = new s.Mesh(Pe, Fe);
		Ie.position.y = 3.1, Ie.castShadow = !0, Ae.add(Ie);
		let Le = new s.TorusGeometry(2.05, .075, 16, 64), Re = new s.TorusGeometry(2.55, .06, 16, 64), ze = new s.TorusGeometry(3.05, .05, 16, 64), Be = new s.Mesh(Le, w), Ve = new s.Mesh(Re, E), He = new s.Mesh(ze, D);
		Be.position.y = 3.1, Ve.position.y = 3.1, He.position.y = 3.1, Ae.add(Be, Ve, He);
		let Ue = new s.IcosahedronGeometry(.75, 0), We = new s.Mesh(Ue, ee);
		We.position.y = 4.95, We.castShadow = !0, Ae.add(We);
		let Ge = new s.BoxGeometry(.82, .14, .35), Ke = new s.MeshStandardMaterial({
			color: 3718648,
			emissive: 3718648,
			emissiveIntensity: 1.4,
			roughness: .2
		}), qe = new s.Mesh(Ge, Ke);
		qe.position.set(0, 4.95, .58), Ae.add(qe);
		let Je = new s.Shape();
		Je.moveTo(0, .9), Je.lineTo(.28, 0), Je.lineTo(0, -.9), Je.lineTo(-.28, 0), Je.closePath();
		let Ye = new s.ExtrudeGeometry(Je, {
			depth: .22,
			bevelEnabled: !0,
			bevelThickness: .05,
			bevelSize: .05,
			bevelSegments: 2
		});
		Ye.center();
		let Xe = [];
		for (let e = 0; e < 3; e++) {
			let t = new s.Mesh(Ye, e === 1 ? w : D);
			t.castShadow = !0, Ae.add(t), Xe.push(t);
		}
		let Ze = new s.PlaneGeometry(5.6, 5.6), Qe = new s.Mesh(Ze, Oe);
		Qe.rotation.x = -Math.PI * .5, Qe.position.y = .02, Ae.add(Qe), n.add(Ae), ce.push(je, Ne, Pe, Fe, Le, Re, ze, Ue, Ge, Ke, Ye, Ze);
		let $e = new s.OctahedronGeometry(.45, 0), et = new s.InstancedMesh($e, xe, 42);
		for (let e = 0; e < 42; e++) {
			let t = e / 42 * Math.PI * 2, n = 18 + e % 5 * 6;
			Wn.position.set(Math.cos(t) * n, Math.sin(e * 1.7) * 6 + 2, Math.sin(t) * n - 4), Wn.rotation.set(e * .6, e * .9, 0);
			let r = .65 + e % 4 * .35;
			Wn.scale.setScalar(r), Wn.updateMatrix(), et.setMatrixAt(e, Wn.matrix);
		}
		et.instanceMatrix.needsUpdate = !0, et.computeBoundingSphere(), n.add(et), ce.push($e, xe);
		let tt = new s.RingGeometry(.55, .74, 36), nt = [];
		for (let e = 0; e < 4; e++) {
			let e = new s.MeshBasicMaterial({
				color: 6809849,
				transparent: !0,
				opacity: 0,
				blending: s.AdditiveBlending,
				depthWrite: !1,
				side: s.DoubleSide
			}), t = new s.Mesh(tt, e);
			t.rotation.x = -Math.PI * .5, t.visible = !1, n.add(t), ce.push(e), nt.push({
				mesh: t,
				mat: e,
				life: 1,
				maxLife: .55,
				maxScale: 3.2
			});
		}
		ce.push(tt);
		let rt = new s.OctahedronGeometry(.11, 0), it = [];
		for (let e = 0; e < 16; e++) {
			let e = new s.MeshBasicMaterial({
				color: 3462041,
				transparent: !0,
				opacity: 0,
				blending: s.AdditiveBlending,
				depthWrite: !1
			}), t = new s.Mesh(rt, e);
			t.visible = !1, n.add(t), ce.push(e), it.push({
				mesh: t,
				mat: e,
				vx: 0,
				vy: 0,
				vz: 0,
				life: 1,
				maxLife: .55
			});
		}
		ce.push(rt);
		let ct = (e, t, n, r, i) => {
			for (let a = 0; a < 2; a++) {
				let o = nt.find((e) => !e.mesh.visible) ?? nt[a % nt.length];
				o.mesh.visible = !0, o.mesh.position.set(e, t + .04, n), o.mesh.scale.setScalar(.35), o.mat.color.setHex(a === 0 ? r : i), o.mat.opacity = .85, o.life = -a * .06, o.maxLife = .48 + a * .14, o.maxScale = 2.6 + a * 1.15;
			}
			let a = 0;
			for (let o = 0; o < it.length && a < 12; o++) {
				let s = it[o];
				if (s.mesh.visible) continue;
				let c = a / 12 * Math.PI * 2 + Math.random() * .25, l = 2 + Math.random() * 2.4;
				s.mesh.visible = !0, s.mesh.position.set(e, t + .15, n), s.mesh.scale.setScalar(1), s.mat.color.setHex(a % 2 == 0 ? r : i), s.mat.opacity = .95, s.vx = Math.cos(c) * l, s.vy = 2.6 + Math.random() * 2.8, s.vz = Math.sin(c) * l, s.life = 0, s.maxLife = .45 + Math.random() * .25, a += 1;
			}
		}, lt = new s.Group();
		lt.position.set(0, 10.2, -25);
		let ut = new s.BoxGeometry(3.8, 3.8, 3.8), dt = new s.EdgesGeometry(ut), ft = new s.BoxGeometry(1.9, 1.9, 1.9), pt = new s.EdgesGeometry(ft), V = new s.LineBasicMaterial({
			color: 15235577,
			transparent: !0,
			opacity: .72
		}), mt = new s.LineBasicMaterial({
			color: 3718648,
			transparent: !0,
			opacity: .85
		}), H = new s.LineSegments(dt, V), U = new s.LineSegments(pt, mt);
		lt.add(H, U), n.add(lt), ce.push(ut, dt, ft, pt, V, mt), t || l.compile(n, c);
		let W = {
			x: 0,
			y: 10.5,
			z: 15,
			vx: 0,
			vy: -2,
			vz: 0,
			grounded: !1,
			airJumpsRemaining: 1,
			yaw: 0
		}, ht = 0, gt = .28, _t = !1, G = 0, vt = 0, yt = /* @__PURE__ */ new Set(), bt = /* @__PURE__ */ new Set(), xt = (e) => {
			x.unlock(), [
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Space"
			].includes(e.code) && e.preventDefault(), yt.has(e.code) || bt.add(e.code), yt.add(e.code), e.code === "KeyH" && C((e) => !e);
		}, St = (e) => {
			yt.delete(e.code);
		};
		window.addEventListener("keydown", xt), window.addEventListener("keyup", St);
		let Ct = (e) => {
			x.unlock(), _t = !0, G = e.clientX, vt = e.clientY;
		}, wt = (e) => {
			if (!_t) return;
			let t = e.clientX - G, n = e.clientY - vt;
			G = e.clientX, vt = e.clientY, ht -= t * .006, gt = s.MathUtils.clamp(gt + n * .004, .05, .95);
		}, Tt = () => {
			_t = !1;
		};
		l.domElement.addEventListener("pointerdown", Ct), window.addEventListener("pointermove", wt), window.addEventListener("pointerup", Tt);
		let Et = () => {
			let t = e.clientWidth || window.innerWidth, n = e.clientHeight || window.innerHeight;
			c.aspect = t / n, c.updateProjectionMatrix(), l.setSize(t, n);
		};
		window.addEventListener("resize", Et);
		function Dt(e, t, n) {
			let r = null;
			for (let i of te) {
				let a = i.w * .5 + .42, o = i.d * .5 + .42;
				Math.abs(e - i.x) <= a && Math.abs(t - i.z) <= o && n >= i.y - 1.05 && (r === null || i.y > r) && (r = i.y);
			}
			return r;
		}
		let Ot = new s.Clock(), kt = 0, At = !1, jt = !1;
		function Mt(e) {
			let t = l.getContext(), n = t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE, 0);
			t.flush();
			let r = () => {
				At || ((n && t.getSyncParameter(n, t.SYNC_STATUS)) === t.UNSIGNALED ? kt = window.setTimeout(r, 5) : (n && t.deleteSync(n), kt = window.setTimeout(e, 80)));
			};
			kt = window.setTimeout(r, 5);
		}
		let K = -1, Nt = -1, Pt = () => {
			if (At) return;
			let e = Math.min(Ot.getDelta(), .05), r = Ot.getElapsedTime();
			Ae.position.y = 3 + Math.sin(r * 1.4) * .14, Ie.rotation.y = r * .85, Ie.rotation.x = Math.sin(r * .6) * .25, Be.rotation.set(r * .5, r * .8, 0), Ve.rotation.set(-r * .4, r * .3, r * .65), He.rotation.set(r * .25, -r * .55, r * .2), We.rotation.y = Math.sin(r * .5) * .2, Xe.forEach((e, t) => {
				let n = r * .45 + t * Math.PI * 2 / 3;
				e.position.set(Math.cos(n) * 4.1, 2.8 + Math.sin(r * 1.5 + t) * .35, Math.sin(n) * 4.1), e.rotation.y = -n;
			}), H.rotation.set(r * .35, r * .55, r * .2), U.rotation.set(-r * .65, r * .4, -r * .48);
			let i = .78 + Math.sin(r * 1.8) * .28;
			if (U.scale.setScalar(i), Te.rotation.y = r * 1.6, Te.rotation.x = Math.sin(r * 1.1) * .45, Ee.rotation.z = -r * 1.3, ie.current) W.vx *= .85, W.vz *= .85;
			else {
				let t = _.current.keyBindings, n = (e) => e.some((e) => yt.has(e)), r = (e) => e.some((e) => bt.has(e));
				if (r(t.phase)) {
					let e = re.current === "2d_slice" ? "3d" : "2d_slice";
					b(e), x.playPhaseShift(e === "2d_slice");
				}
				let i = +!!n(t.moveRight) - !!n(t.moveLeft) + j.current.x, a = (yt.has("KeyS") || yt.has("ArrowDown") ? 1 : 0) - (yt.has("KeyW") || yt.has("ArrowUp") ? 1 : 0) + j.current.z, o = Math.hypot(i, a);
				o > 1 && (i /= o, a /= o);
				let s = Math.sin(ht), c = Math.cos(ht), l = i * c + a * s, u = -i * s + a * c, d = 7.4;
				if (W.vx += (l * d - W.vx) * Math.min(1, 10 * e), W.vz += (u * d - W.vz) * Math.min(1, 10 * e), Math.hypot(l, u) > .1) {
					let t = Math.atan2(-l, -u) - W.yaw;
					for (; t > Math.PI;) t -= Math.PI * 2;
					for (; t < -Math.PI;) t += Math.PI * 2;
					W.yaw += t * Math.min(1, 10 * e);
				}
				let f = r(t.jump) || j.current.jump;
				j.current.jump = !1, f && (W.grounded ? (W.vy = 9.4, W.grounded = !1, W.airJumpsRemaining = 1, x.playJump()) : W.airJumpsRemaining > 0 && (--W.airJumpsRemaining, W.vy = 8.8, x.playDoubleJump()));
			}
			bt.clear(), W.vy -= 23 * e, W.x += W.vx * e, W.z += W.vz * e, W.y += W.vy * e;
			let a = Dt(W.x, W.z, W.y);
			if (a !== null && W.y <= a && W.vy <= 0) {
				if (!W.grounded && W.vy < -3) {
					x.playLand();
					let e = B(se.current)?.bgPalette?.premiumFx;
					e && ct(W.x, a, W.z, e.landingRingHex, e.landingSparkHex);
				}
				W.y = a, W.vy = 0, W.grounded = !0, W.airJumpsRemaining = 1;
			} else (a === null || W.y > a + .05) && (W.grounded = !1);
			for (let t of nt) {
				if (!t.mesh.visible || (t.life += e, t.life < 0)) continue;
				let n = t.life / t.maxLife;
				if (n >= 1) t.mesh.visible = !1;
				else {
					let e = 1 - (1 - n) ** 3;
					t.mesh.scale.setScalar(.35 + t.maxScale * e), t.mat.opacity = (1 - n) * .85;
				}
			}
			for (let t of it) {
				if (!t.mesh.visible) continue;
				t.life += e;
				let n = t.life / t.maxLife;
				n >= 1 ? t.mesh.visible = !1 : (t.vy -= 7.5 * e, t.mesh.position.x += t.vx * e, t.mesh.position.y += t.vy * e, t.mesh.position.z += t.vz * e, t.mesh.rotation.y += 4.5 * e, t.mesh.rotation.x += 3.2 * e, t.mesh.scale.setScalar(Math.max(.15, 1 - n * .75)), t.mat.opacity = (1 - n) * .92);
			}
			if (W.y < -8 && (W.x = 0, W.y = .5, W.z = 15, W.vx = 0, W.vy = 0, W.vz = 0, W.airJumpsRemaining = 1, x.playDeath()), M.position.set(W.x, W.y, W.z), M.rotation.y = W.yaw, ye.visible) {
				let t = ve.getAttribute("position"), n = ve.getAttribute("aLife");
				for (let t = 0; t < 44; t++) {
					let n = I[t];
					if (n.life += e / n.maxLife, n.life >= 1) {
						n.life = 0, n.maxLife = .75 + Math.random() * .65;
						let e = Math.random() * Math.PI * 2, r = .45 + Math.random() * .35;
						he[t * 3] = W.x - W.vx * .06 + Math.cos(e) * r, he[t * 3 + 1] = W.y + .55 + (Math.random() - .5) * .45, he[t * 3 + 2] = W.z - W.vz * .06 + Math.sin(e) * r, n.vx = -W.vx * .18 + (Math.random() - .5) * .9, n.vy = .7 + Math.random() * .9, n.vz = -W.vz * .18 + (Math.random() - .5) * .9;
					} else he[t * 3] += (n.vx + Math.sin(r * 3.5 + ge[t]) * .45) * e, he[t * 3 + 1] += n.vy * e, he[t * 3 + 2] += (n.vz + Math.cos(r * 3.2 + ge[t]) * .45) * e;
					_e[t] = n.life;
				}
				t.needsUpdate = !0, n.needsUpdate = !0;
			}
			if (a !== null) {
				let e = Math.max(0, W.y - a);
				ke.visible = !0, ke.position.y = a - W.y + .02;
				let t = Math.max(.35, 1 - e * .06);
				ke.scale.set(t, t, 1), Oe.opacity = Math.max(.14, .55 - e * .04);
			} else ke.visible = !1;
			let o = Math.hypot(W.x - Ae.position.x, W.z - Ae.position.z) < 7.2 && W.y >= 2.5;
			if (o !== jt && (jt = o, T(o)), ae.current) {
				let e = k.current ? 1 : Math.max(0, Math.min(1, (15 - W.z) / 27)), t = o || k.current || e >= .96, n = k.current, r = Math.round(e * 100), i = +!!t + +!!n;
				(r !== K || i !== Nt) && (K = r, Nt = i, ae.current({
					travelRatio: e,
					completedObjectives: i,
					totalObjectives: 2,
					markers: [{
						id: "3d_dais",
						ratio: .92,
						kind: "checkpoint",
						completed: t
					}, {
						id: "3d_creator",
						ratio: 1,
						kind: "portal",
						completed: n
					}]
				}));
			}
			let u = re.current, d = 48;
			if (u === "2d_slice") d = 22, Hn.set(W.x + 28, W.y + 1.8, W.z), Un.set(W.x, W.y + 1.1, W.z);
			else if (u === "orbit") d = 46, Hn.set(Math.sin(r * .25 + ht) * 18, 8.5, -6 + Math.cos(r * .25 + ht) * 18), Un.set(0, 4.2, -10);
			else {
				d = 48;
				let e = 10.5;
				Hn.set(W.x + Math.sin(ht) * Math.cos(gt) * e, W.y + 2.2 + Math.sin(gt) * e, W.z + Math.cos(ht) * Math.cos(gt) * e), Un.set(W.x, W.y + 1.15, Math.min(W.z - 2.5, W.z));
			}
			c.fov = s.MathUtils.damp(c.fov, d, 5, e), c.updateProjectionMatrix(), c.position.x = s.MathUtils.damp(c.position.x, Hn.x, 6, e), c.position.y = s.MathUtils.damp(c.position.y, Hn.y, 6, e), c.position.z = s.MathUtils.damp(c.position.z, Hn.z, 6, e), Bn.set(0, 0, -1).applyQuaternion(c.quaternion).add(c.position), Vn.lerpVectors(Bn, Un, 1 - Math.exp(-8 * e)), c.lookAt(Vn), l.render(n, c), t ? Mt(Pt) : kt = requestAnimationFrame(Pt);
		};
		return t ? Mt(Pt) : kt = requestAnimationFrame(Pt), () => {
			At = !0, cancelAnimationFrame(kt), clearTimeout(kt), window.removeEventListener("keydown", xt), window.removeEventListener("keyup", St), l.domElement.removeEventListener("pointerdown", Ct), window.removeEventListener("pointermove", wt), window.removeEventListener("pointerup", Tt), window.removeEventListener("resize", Et), l.domElement.removeEventListener("webglcontextlost", u), l.domElement.removeEventListener("webglcontextrestored", d), ce.forEach((e) => e.dispose()), l.dispose(), l.domElement.parentNode === e && e.removeChild(l.domElement);
		};
	}, []);
	let ce = () => {
		x.playDialogueBlip(), D(0);
	}, le = () => {
		E !== null && (x.playDialogueBlip(), E + 1 < zn.length ? D(E + 1) : (D(null), te(!0), ae.current?.({
			travelRatio: 1,
			completedObjectives: 2,
			totalObjectives: 2,
			markers: [{
				id: "3d_dais",
				ratio: .92,
				kind: "checkpoint",
				completed: !0
			}, {
				id: "3d_creator",
				ratio: 1,
				kind: "portal",
				completed: !0
			}]
		}), m()));
	}, M = `${Math.floor(r / 60).toString().padStart(2, "0")}:${Math.floor(r % 60).toString().padStart(2, "0")}`;
	return /* @__PURE__ */ (0, H.jsxDEV)("div", {
		className: "relative w-full h-full overflow-hidden bg-[#080C15]",
		children: [
			/* @__PURE__ */ (0, H.jsxDEV)("div", {
				ref: v,
				className: "w-full h-full"
			}, void 0, !1, {
				fileName: Y,
				lineNumber: 1405,
				columnNumber: 7
			}, void 0),
			O && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "absolute inset-0 z-30 flex items-center justify-center bg-[#080C15] text-center p-6",
				children: /* @__PURE__ */ (0, H.jsxDEV)("p", {
					className: "text-sm text-slate-300",
					children: "Restoring 3D Sanctuary graphics context..."
				}, void 0, !1, {
					fileName: Y,
					lineNumber: 1409,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: Y,
				lineNumber: 1408,
				columnNumber: 9
			}, void 0),
			/* @__PURE__ */ (0, H.jsxDEV)(gt, {
				triggerKey: "sanctuary-3d",
				eyebrow: "Interlude · The Third Axis",
				title: "Sanctuary of the Creator",
				description: "Volumetric light and rotating polyhedra drift across the open third axis.",
				accentColor: "#FBBF24"
			}, void 0, !1, {
				fileName: Y,
				lineNumber: 1415,
				columnNumber: 7
			}, void 0),
			/* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "pointer-events-none fixed top-[max(3.75rem,calc(env(safe-area-inset-top)+3.25rem))] left-3 sm:left-5 z-10 max-w-[calc(100vw-1.5rem)]",
				children: [
					/* @__PURE__ */ (0, H.jsxDEV)("p", {
						className: "text-[11px] sm:text-xs uppercase tracking-[0.2em] text-amber-300/80 font-medium",
						children: "3D Sanctuary · The Third Axis"
					}, void 0, !1, {
						fileName: Y,
						lineNumber: 1425,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("h2", {
						className: "font-display text-xl sm:text-2xl font-semibold text-white mt-0.5",
						children: "Sanctuary of the Creator"
					}, void 0, !1, {
						fileName: Y,
						lineNumber: 1428,
						columnNumber: 9
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("p", {
						className: "text-[11px] sm:text-xs text-slate-300 mt-1",
						children: ee ? "A 4D Hyper-Rift shimmers above—a new mission beyond 3D awaits." : "Walk and double-jump across the causeway to meet The Creator ahead."
					}, void 0, !1, {
						fileName: Y,
						lineNumber: 1431,
						columnNumber: 9
					}, void 0)
				]
			}, void 0, !0, {
				fileName: Y,
				lineNumber: 1424,
				columnNumber: 7
			}, void 0),
			w && E === null && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `fixed left-1/2 -translate-x-1/2 z-20 transition-all duration-300 ${S ? "bottom-44 md:bottom-28" : "bottom-56 md:bottom-28"}`,
				children: /* @__PURE__ */ (0, H.jsxDEV)("button", {
					type: "button",
					onClick: ce,
					className: "px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs sm:text-sm shadow-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer",
					children: ee ? "Speak Again with the Creator" : "Meet the 3D Creator"
				}, void 0, !1, {
					fileName: Y,
					lineNumber: 1445,
					columnNumber: 11
				}, void 0)
			}, void 0, !1, {
				fileName: Y,
				lineNumber: 1440,
				columnNumber: 9
			}, void 0),
			E !== null && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] md:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[min(640px,92vw)] rounded-2xl bg-[#0D1321]/95 border border-amber-400/30 p-4 sm:p-6 shadow-2xl",
				children: [
					/* @__PURE__ */ (0, H.jsxDEV)("div", {
						className: "flex items-center justify-between text-xs text-amber-300 font-medium mb-2",
						children: [/* @__PURE__ */ (0, H.jsxDEV)("span", { children: zn[E].speaker }, void 0, !1, {
							fileName: Y,
							lineNumber: 1459,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "font-mono tabular-nums text-slate-400",
							children: [
								E + 1,
								" / ",
								zn.length
							]
						}, void 0, !0, {
							fileName: Y,
							lineNumber: 1460,
							columnNumber: 13
						}, void 0)]
					}, void 0, !0, {
						fileName: Y,
						lineNumber: 1458,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("p", {
						className: "text-sm sm:text-base text-slate-100 leading-relaxed",
						children: zn[E].text
					}, void 0, !1, {
						fileName: Y,
						lineNumber: 1464,
						columnNumber: 11
					}, void 0),
					/* @__PURE__ */ (0, H.jsxDEV)("div", {
						className: "mt-4 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
							className: "text-[11px] sm:text-xs text-slate-400 font-mono tabular-nums",
							children: [
								"Lumens ",
								e,
								"/",
								Je,
								" · Time ",
								M,
								" · Falls",
								" ",
								t
							]
						}, void 0, !0, {
							fileName: Y,
							lineNumber: 1468,
							columnNumber: 13
						}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							onClick: le,
							className: "px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer",
							children: E + 1 < zn.length ? "Continue" : "Accept New Mission"
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1472,
							columnNumber: 13
						}, void 0)]
					}, void 0, !0, {
						fileName: Y,
						lineNumber: 1467,
						columnNumber: 11
					}, void 0)
				]
			}, void 0, !0, {
				fileName: Y,
				lineNumber: 1457,
				columnNumber: 9
			}, void 0),
			E === null && g.visibilityMode !== "hidden" && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `${g.visibilityMode === "always" ? "fixed" : "md:hidden fixed"} inset-x-3 z-20 flex items-end justify-between pointer-events-none select-none transition-all duration-300 ${S ? "bottom-[calc(2.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(7.25rem+env(safe-area-inset-bottom))]"}`,
				children: [g.icons.move.enabled ? /* @__PURE__ */ (0, H.jsxDEV)("div", {
					style: {
						opacity: g.icons.move.opacity,
						transform: `scale(${g.icons.move.scale})`,
						transformOrigin: "bottom left"
					},
					className: `grid grid-cols-3 gap-1.5 p-1.5 ${At(g.icons.move.shape)} bg-slate-950/80 border border-white/15 shadow-xl pointer-events-auto touch-none`,
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("div", {}, void 0, !1, {
							fileName: Y,
							lineNumber: 1510,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Forward",
							onPointerDown: () => {
								j.current.z = -1;
							},
							onPointerUp: () => {
								j.current.z = 0;
							},
							onPointerCancel: () => {
								j.current.z = 0;
							},
							onPointerLeave: () => {
								j.current.z = 0;
							},
							className: "w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none",
							children: "↑"
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1511,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("div", {}, void 0, !1, {
							fileName: Y,
							lineNumber: 1530,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Left",
							onPointerDown: () => {
								j.current.x = -1;
							},
							onPointerUp: () => {
								j.current.x = 0;
							},
							onPointerCancel: () => {
								j.current.x = 0;
							},
							onPointerLeave: () => {
								j.current.x = 0;
							},
							className: "w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none",
							children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: g.icons.move.glyph,
								side: "left",
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: Y,
								lineNumber: 1548,
								columnNumber: 19
							}, void 0)
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1531,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Backward",
							onPointerDown: () => {
								j.current.z = 1;
							},
							onPointerUp: () => {
								j.current.z = 0;
							},
							onPointerCancel: () => {
								j.current.z = 0;
							},
							onPointerLeave: () => {
								j.current.z = 0;
							},
							className: "w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none",
							children: "↓"
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1554,
							columnNumber: 17
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							"aria-label": "Right",
							onPointerDown: () => {
								j.current.x = 1;
							},
							onPointerUp: () => {
								j.current.x = 0;
							},
							onPointerCancel: () => {
								j.current.x = 0;
							},
							onPointerLeave: () => {
								j.current.x = 0;
							},
							className: "w-11 h-11 rounded-full bg-white/10 active:bg-amber-500 active:text-slate-950 text-white border border-white/15 text-sm font-bold flex items-center justify-center active:scale-95 transition-transform touch-none",
							children: /* @__PURE__ */ (0, H.jsxDEV)(W, {
								glyph: g.icons.move.glyph,
								side: "right",
								className: "w-4 h-4"
							}, void 0, !1, {
								fileName: Y,
								lineNumber: 1590,
								columnNumber: 19
							}, void 0)
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1573,
							columnNumber: 17
						}, void 0)
					]
				}, void 0, !0, {
					fileName: Y,
					lineNumber: 1500,
					columnNumber: 15
				}, void 0) : /* @__PURE__ */ (0, H.jsxDEV)("div", {}, void 0, !1, {
					fileName: Y,
					lineNumber: 1598,
					columnNumber: 15
				}, void 0), g.icons.jump.enabled && /* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "relative w-[72px] h-[72px] pointer-events-auto touch-none",
					children: /* @__PURE__ */ (0, H.jsxDEV)("button", {
						type: "button",
						"aria-label": "Jump or Double Jump",
						style: {
							opacity: g.icons.jump.opacity,
							transform: `scale(${g.icons.jump.scale})`,
							transformOrigin: "bottom right"
						},
						onPointerDown: () => {
							j.current.jump = !0;
						},
						className: `absolute bottom-0 right-0 w-[64px] h-[64px] ${At(g.icons.jump.shape)} ${jt(g.icons.jump.accent, "jump")} flex flex-col items-center justify-center leading-none shadow-xl active:scale-95 transition-transform touch-none`,
						children: [/* @__PURE__ */ (0, H.jsxDEV)(W, {
							glyph: g.icons.jump.glyph,
							className: "w-5 h-5"
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1621,
							columnNumber: 19
						}, void 0), g.icons.jump.showLabel && /* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "text-[9px] font-bold uppercase tracking-wider mt-0.5",
							children: g.icons.jump.label
						}, void 0, !1, {
							fileName: Y,
							lineNumber: 1626,
							columnNumber: 21
						}, void 0)]
					}, void 0, !0, {
						fileName: Y,
						lineNumber: 1603,
						columnNumber: 17
					}, void 0)
				}, void 0, !1, {
					fileName: Y,
					lineNumber: 1602,
					columnNumber: 15
				}, void 0)]
			}, void 0, !0, {
				fileName: Y,
				lineNumber: 1488,
				columnNumber: 11
			}, void 0),
			/* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-transform duration-300 ${S ? "translate-y-[calc(100%-24px)]" : "translate-y-0"}`,
				children: [/* @__PURE__ */ (0, H.jsxDEV)("button", {
					type: "button",
					onClick: () => C((e) => !e),
					className: "px-3 py-1 rounded-t-lg bg-[#0D1321]/95 border border-b-0 border-white/15 text-[11px] font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap cursor-pointer",
					children: S ? "▴ Show Controls (H)" : "▾ Hide Controls (H)"
				}, void 0, !1, {
					fileName: Y,
					lineNumber: 1642,
					columnNumber: 9
				}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: "flex flex-wrap items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-[#0D1321]/95 border border-white/15 shadow-2xl max-w-[94vw]",
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("div", {
							className: "flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-white/10",
							children: [
								/* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: () => b("3d"),
									className: `px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${y === "3d" ? "bg-amber-500 text-slate-950" : "text-slate-300 hover:text-white"}`,
									children: "3D Depth"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1653,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: () => b("2d_slice"),
									className: `px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${y === "2d_slice" ? "bg-sky-400 text-slate-950" : "text-slate-300 hover:text-white"}`,
									children: "2D Slice View"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1664,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: () => b("orbit"),
									className: `px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${y === "orbit" ? "bg-white text-slate-950" : "text-slate-300 hover:text-white"}`,
									children: "Sanctuary Orbit"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1675,
									columnNumber: 13
								}, void 0)
							]
						}, void 0, !0, {
							fileName: Y,
							lineNumber: 1652,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "hidden sm:inline text-xs text-slate-400 whitespace-nowrap",
							children: [
								"Move: ↑ / ↓ / ",
								kt(g.keyBindings.moveLeft, 1),
								" /",
								" ",
								kt(g.keyBindings.moveRight, 1),
								" · Jump / 2×:",
								" ",
								kt(g.keyBindings.jump, 1),
								" · Phase:",
								" ",
								kt(g.keyBindings.phase, 1)
							]
						}, void 0, !0, {
							fileName: Y,
							lineNumber: 1688,
							columnNumber: 11
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("div", {
							className: "flex items-center gap-2",
							children: [
								p && /* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: p,
									className: "px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
									children: "Controls"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1697,
									columnNumber: 15
								}, void 0),
								/* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: d,
									className: "px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
									children: o ? "Unmute" : "Mute"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1705,
									columnNumber: 13
								}, void 0),
								/* @__PURE__ */ (0, H.jsxDEV)("button", {
									type: "button",
									onClick: f,
									className: "px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer",
									children: "Chapters"
								}, void 0, !1, {
									fileName: Y,
									lineNumber: 1712,
									columnNumber: 13
								}, void 0)
							]
						}, void 0, !0, {
							fileName: Y,
							lineNumber: 1695,
							columnNumber: 11
						}, void 0)
					]
				}, void 0, !0, {
					fileName: Y,
					lineNumber: 1650,
					columnNumber: 9
				}, void 0)]
			}, void 0, !0, {
				fileName: Y,
				lineNumber: 1637,
				columnNumber: 7
			}, void 0)
		]
	}, void 0, !0, {
		fileName: Y,
		lineNumber: 1403,
		columnNumber: 5
	}, void 0);
}, Jn = {
	bgTop: "#0B1324",
	bgBottom: "#162544",
	gridColor: "rgba(148, 163, 184, 0.10)",
	inkPrimary: "#F8FAFC",
	inkSecondary: "#94A3B8",
	platformFill: "#1E293B",
	platformStroke: "#60A5FA",
	accent: "#F59E0B",
	dotColor: "#FFFBEB",
	dotEyeColor: "#0F172A",
	dotGlow: "rgba(251, 191, 36, 0.40)",
	hazardColor: "#F43F5E",
	depthHint: .4,
	isLightBg: !1
}, Yn = 250, X = 250, Xn = 3e4, Zn = 15e3, Qn = 240;
function $n(e) {
	return typeof e == "number" && Number.isFinite(e);
}
function Z(e, t, n, r) {
	return $n(e) ? Math.max(t, Math.min(n, e)) : r;
}
function er(e, t, n = Qn) {
	if (typeof e != "string") return t;
	let r = e.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, n);
	return r.length > 0 ? r : t;
}
function tr(e, t) {
	if (typeof e != "string") return t;
	let n = e.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, 64);
	return !n || n === "__proto__" || n === "constructor" || n === "prototype" ? t : n;
}
var nr = /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)|[a-zA-Z]{3,20})$/;
function rr(e, t) {
	if (typeof e != "string") return t;
	let n = e.trim();
	return nr.test(n) ? n : t;
}
function ir(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return { ...Jn };
	let t = e;
	return {
		bgTop: rr(t.bgTop, Jn.bgTop),
		bgBottom: rr(t.bgBottom, Jn.bgBottom),
		gridColor: rr(t.gridColor, Jn.gridColor),
		inkPrimary: rr(t.inkPrimary, Jn.inkPrimary),
		inkSecondary: rr(t.inkSecondary, Jn.inkSecondary),
		platformFill: rr(t.platformFill, Jn.platformFill),
		platformStroke: rr(t.platformStroke, Jn.platformStroke),
		accent: rr(t.accent, Jn.accent),
		dotColor: rr(t.dotColor, Jn.dotColor),
		dotEyeColor: rr(t.dotEyeColor, Jn.dotEyeColor),
		dotGlow: rr(t.dotGlow, Jn.dotGlow),
		hazardColor: rr(t.hazardColor, Jn.hazardColor),
		depthHint: Z(t.depthHint, 0, 1, Jn.depthHint),
		isLightBg: typeof t.isLightBg == "boolean" ? t.isLightBg : Jn.isLightBg
	};
}
function ar(e) {
	let t = [];
	if (!e || typeof e != "object" || Array.isArray(e)) return {
		valid: !1,
		errors: ["Stage definition must be a JSON object."]
	};
	let n = e;
	(typeof n.title != "string" || n.title.trim().length === 0) && t.push("Missing non-empty \"title\" string."), n.spawn && typeof n.spawn == "object" && !Array.isArray(n.spawn) && $n(n.spawn.x) && $n(n.spawn.y) || t.push("\"spawn\" must specify finite numeric { x, y } coordinates."), n.portal && typeof n.portal == "object" && !Array.isArray(n.portal) && $n(n.portal.x) && $n(n.portal.y) || t.push("\"portal\" must specify finite numeric { x, y } coordinates."), !Array.isArray(n.platforms) || n.platforms.length === 0 ? t.push("\"platforms\" must be a non-empty array.") : n.platforms.length > Yn ? t.push(`"platforms" cannot exceed ${Yn} entries.`) : n.platforms.forEach((e, n) => {
		(!e || typeof e != "object" || Array.isArray(e) || !$n(e.x) || !$n(e.y) || !$n(e.w) || !$n(e.h) || e.w <= 0 || e.h <= 0 || e.w > Xn || e.h > Zn) && t.push(`Platform[${n}] must have valid numeric x, y and positive w, h.`);
	});
	let r = [
		["hazards", n.hazards],
		["switches", n.switches],
		["enemies", n.enemies],
		["collectibles", n.collectibles],
		["powerUps", n.powerUps],
		["jumpCrystals", n.jumpCrystals],
		["checkpoints", n.checkpoints],
		["npcs", n.npcs],
		["loreBeacons", n.loreBeacons],
		["anomalyPortals", n.anomalyPortals]
	];
	for (let [e, n] of r) n !== void 0 && (Array.isArray(n) ? n.length > X && t.push(`"${e}" cannot exceed ${X} entries.`) : t.push(`"${e}" must be an array.`));
	return n.worldWidth !== void 0 && (!$n(n.worldWidth) || n.worldWidth < 600 || n.worldWidth > Xn) && t.push(`"worldWidth" must be between 600 and ${Xn}.`), n.worldHeight !== void 0 && (!$n(n.worldHeight) || n.worldHeight < 400 || n.worldHeight > Zn) && t.push(`"worldHeight" must be between 400 and ${Zn}.`), t.length > 0 ? {
		valid: !1,
		errors: t
	} : {
		valid: !0,
		errors: [],
		chapter: Q(n)
	};
}
function Q(e) {
	let t = (Array.isArray(e.platforms) ? e.platforms : []).slice(0, Yn).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_plat_${t}`),
		kind: e.kind || "solid",
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		w: Z(e.w, 8, Xn, 120),
		h: Z(e.h, 8, Zn, 24)
	})), n = (Array.isArray(e.hazards) ? e.hazards : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_haz_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		w: Z(e.w, 8, 4e3, 32),
		h: Z(e.h, 8, 4e3, 16)
	})), r = (Array.isArray(e.switches) ? e.switches : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_sw_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0)
	})), i = (Array.isArray(e.enemies) ? e.enemies : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_en_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		minX: Z(e.minX, -2e3, Xn, 0),
		maxX: Z(e.maxX, -2e3, Xn, 200),
		speed: Z(e.speed, 0, 800, 60)
	})), a = (Array.isArray(e.collectibles) ? e.collectibles : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_col_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		kind: e.kind || "coin",
		points: Z(e.points, 0, 1e3, e.kind === "lumen" ? 100 : 25)
	})), o = (Array.isArray(e.powerUps) ? e.powerUps : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_pu_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0)
	})), s = (Array.isArray(e.jumpCrystals) ? e.jumpCrystals : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_jc_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0)
	})), c = (Array.isArray(e.checkpoints) ? e.checkpoints : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_cp_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0)
	})), l = (Array.isArray(e.npcs) ? e.npcs : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_npc_${t}`),
		name: er(e.name, "Wanderer", 48),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0)
	})), u = (Array.isArray(e.loreBeacons) ? e.loreBeacons : []).slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_lb_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		text: er(e.text, "Hint", Qn)
	})), d = Array.isArray(e.anomalyPortals) ? e.anomalyPortals.slice(0, X).map((e, t) => ({
		...e,
		id: tr(e.id, `sdk_ap_${t}`),
		x: Z(e.x, -2e3, Xn, 0),
		y: Z(e.y, -2e3, Zn, 0),
		radius: Z(e.radius, 12, 120, 34),
		label: e.label ? er(e.label, "", 48) : void 0
	})) : void 0, f = !!(d && d.length > 0), p = e.act ?? (f ? 5 : 1), m = e.stageKind ?? (f ? "anomaly" : "level"), h = t.reduce((e, t) => Math.max(e, t.x + t.w), 1200), g = t.reduce((e, t) => Math.max(e, t.y + t.h), 720), _ = Z(e.worldWidth, 600, Xn, Math.min(Xn, Math.max(1200, h + 220))), v = Z(e.worldHeight, 400, Zn, Math.min(Zn, Math.max(680, g + 160)));
	return {
		index: -1,
		act: p,
		stageKind: m,
		stageNumber: 1,
		stageTotal: 1,
		difficultyTier: er(e.difficultyTier, "SDK Custom Stage", 48),
		visualArchetype: m === "anomaly" ? 9 : 1,
		roman: "SDK",
		title: er(e.title, "Custom SDK Stage", 80),
		subtitle: er(e.subtitle, "Custom SDK Stage", 96),
		atmosphere: er(e.atmosphere, "Built with Dot Ascension SDK custom level schema.", Qn),
		worldWidth: _,
		worldHeight: v,
		spawn: {
			x: Z(e.spawn?.x, 0, _, 100),
			y: Z(e.spawn?.y, 0, v, 400)
		},
		portal: {
			x: Z(e.portal?.x, 0, _, _ - 150),
			y: Z(e.portal?.y, 0, v, 300),
			isGreatAperture: !!e.portal?.isGreatAperture
		},
		abilities: {
			doubleJump: e.abilities?.doubleJump ?? !0,
			phaseShift: e.abilities?.phaseShift ?? !1,
			gravityFlip: e.abilities?.gravityFlip ?? !1,
			gravityRotate: e.abilities?.gravityRotate ?? f,
			echoClone: e.abilities?.echoClone ?? !1,
			inkCast: e.abilities?.inkCast ?? !1
		},
		theme: ir(e.theme),
		platforms: t,
		switches: r,
		hazards: n,
		enemies: i,
		collectibles: a,
		powerUps: o,
		jumpCrystals: s,
		checkpoints: c,
		npcs: l,
		loreBeacons: u,
		anomalyPortals: d,
		anomalyGravityRotation: !!(e.anomalyGravityRotation ?? f),
		initialGravityQuad: e.initialGravityQuad === 0 || e.initialGravityQuad === 1 || e.initialGravityQuad === 2 || e.initialGravityQuad === 3 ? e.initialGravityQuad : 0,
		portalLockedBySeals: !!e.portalLockedBySeals
	};
}
var or = [
	{
		id: "basic_ascent",
		label: "Basic Ascent",
		summary: "Classic inked stone ledges, checkpoint, Lumens, and a moving bridge.",
		spec: {
			title: "SDK Starter: Ink Promenade",
			subtitle: "Custom Platforming Sandbox",
			atmosphere: "Crisp ledges calibrated for rapid SDK integration testing.",
			worldWidth: 1900,
			worldHeight: 740,
			spawn: {
				x: 110,
				y: 530
			},
			portal: {
				x: 1730,
				y: 310
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !1
			},
			theme: {
				bgTop: "#0B1324",
				bgBottom: "#162544",
				platformFill: "#1E293B",
				platformStroke: "#60A5FA",
				accent: "#F59E0B"
			},
			platforms: [
				{
					id: "p0",
					x: 40,
					y: 580,
					w: 340,
					h: 48,
					kind: "solid"
				},
				{
					id: "p1",
					x: 440,
					y: 510,
					w: 220,
					h: 24,
					kind: "solid"
				},
				{
					id: "p2",
					x: 730,
					y: 440,
					w: 180,
					h: 24,
					kind: "moving",
					moveX: 90,
					speed: 1.4
				},
				{
					id: "p3",
					x: 1050,
					y: 420,
					w: 260,
					h: 28,
					kind: "solid"
				},
				{
					id: "p4",
					x: 1380,
					y: 360,
					w: 460,
					h: 36,
					kind: "solid"
				}
			],
			hazards: [{
				id: "h0",
				kind: "spikes",
				x: 1150,
				y: 404,
				w: 56,
				h: 16,
				direction: "up"
			}],
			checkpoints: [{
				id: "cp0",
				x: 1090,
				y: 420
			}],
			collectibles: [
				{
					id: "c0",
					x: 540,
					y: 465,
					kind: "coin",
					points: 25
				},
				{
					id: "c1",
					x: 820,
					y: 390,
					kind: "prism",
					points: 50
				},
				{
					id: "c2",
					x: 1470,
					y: 315,
					kind: "lumen",
					points: 100
				}
			],
			enemies: [{
				id: "e0",
				kind: "ink_blob",
				x: 1520,
				y: 360,
				minX: 1420,
				maxX: 1650,
				speed: 68
			}],
			loreBeacons: [{
				id: "lb0",
				x: 220,
				y: 580,
				text: "SDK Hint: Edit this stage JSON live in the Level Builder tab."
			}]
		}
	},
	{
		id: "phase_vault",
		label: "Phase-Shift Vault",
		summary: "Dual-plane Phase A/B platforms with Ctrl/E polarity toggling.",
		spec: {
			title: "SDK Starter: Phase Vault",
			subtitle: "Act III Dual-Plane Blueprint",
			atmosphere: "Toggle planes with Ctrl or E to solidify alternating bridges.",
			act: 3,
			stageKind: "trial",
			worldWidth: 2050,
			worldHeight: 760,
			spawn: {
				x: 110,
				y: 540
			},
			portal: {
				x: 1860,
				y: 290
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0
			},
			theme: {
				bgTop: "#12151F",
				bgBottom: "#1F2940",
				platformFill: "#293245",
				platformStroke: "#38BDF8",
				accent: "#F59E0B"
			},
			platforms: [
				{
					id: "pv0",
					x: 40,
					y: 590,
					w: 320,
					h: 48,
					kind: "solid"
				},
				{
					id: "pv1",
					x: 420,
					y: 520,
					w: 220,
					h: 24,
					kind: "phase_a"
				},
				{
					id: "pv2",
					x: 700,
					y: 455,
					w: 220,
					h: 24,
					kind: "phase_b"
				},
				{
					id: "pv3",
					x: 980,
					y: 390,
					w: 240,
					h: 26,
					kind: "solid"
				},
				{
					id: "pv4",
					x: 1280,
					y: 345,
					w: 200,
					h: 24,
					kind: "phase_a"
				},
				{
					id: "pv5",
					x: 1540,
					y: 335,
					w: 420,
					h: 36,
					kind: "solid"
				}
			],
			checkpoints: [{
				id: "cp_pv",
				x: 1030,
				y: 390
			}],
			collectibles: [
				{
					id: "c_pv1",
					x: 530,
					y: 475,
					kind: "coin",
					points: 25
				},
				{
					id: "c_pv2",
					x: 810,
					y: 410,
					kind: "prism",
					points: 50
				},
				{
					id: "c_pv3",
					x: 1380,
					y: 295,
					kind: "lumen",
					points: 100
				}
			]
		}
	},
	{
		id: "anomaly_spire",
		label: "Anomaly 90° Spire",
		summary: "Act V Anomaly stage where Ink-Portals rotate gravity 90 degrees.",
		spec: {
			title: "SDK Starter: Anomaly Spire",
			subtitle: "Act V 90° Gravity Rotation",
			atmosphere: "Pass through crimson Ink-Portals to rotate gravity across all four planes.",
			act: 5,
			stageKind: "anomaly",
			worldWidth: 1680,
			worldHeight: 1120,
			spawn: {
				x: 160,
				y: 900
			},
			portal: {
				x: 1340,
				y: 240
			},
			abilities: {
				doubleJump: !0,
				phaseShift: !0,
				gravityRotate: !0
			},
			anomalyGravityRotation: !0,
			initialGravityQuad: 0,
			theme: {
				bgTop: "#160711",
				bgBottom: "#2B0B24",
				platformFill: "#33112D",
				platformStroke: "#FB7185",
				accent: "#FDE047"
			},
			platforms: [
				{
					id: "an_floor",
					x: 60,
					y: 950,
					w: 680,
					h: 40,
					kind: "solid"
				},
				{
					id: "an_lwall",
					x: 60,
					y: 220,
					w: 40,
					h: 730,
					kind: "solid"
				},
				{
					id: "an_ceil",
					x: 60,
					y: 180,
					w: 1480,
					h: 40,
					kind: "solid"
				},
				{
					id: "an_rwall",
					x: 1500,
					y: 180,
					w: 40,
					h: 760,
					kind: "solid"
				},
				{
					id: "an_mid",
					x: 880,
					y: 310,
					w: 580,
					h: 32,
					kind: "solid"
				}
			],
			anomalyPortals: [
				{
					id: "ap1",
					x: 640,
					y: 895,
					rotateDir: "cw",
					radius: 34,
					label: "+90° Left Wall"
				},
				{
					id: "ap2",
					x: 160,
					y: 280,
					rotateDir: "cw",
					radius: 34,
					label: "+90° Ceiling"
				},
				{
					id: "ap3",
					x: 1410,
					y: 265,
					rotateDir: "ccw",
					radius: 34,
					label: "-90° Floor"
				}
			],
			checkpoints: [{
				id: "cp_an",
				x: 960,
				y: 310
			}],
			collectibles: [{
				id: "c_an1",
				x: 170,
				y: 600,
				kind: "prism",
				points: 50
			}, {
				id: "c_an2",
				x: 780,
				y: 255,
				kind: "lumen",
				points: 100
			}]
		}
	}
], $ = "/app/applet/src/sdk/DotAscensionEmbed.tsx";
function sr(e) {
	return typeof e.worldWidth == "number" && Array.isArray(e.switches) && typeof e.theme == "object" && !!e.abilities;
}
var cr = ({ chapterIndex: e = 0, customLevel: o = null, difficulty: s = "normal", dotSkinId: c = null, bgSkinId: l = null, themeOverrides: u = null, controlProfile: d, paused: f = !1, showHud: p = !0, hintActive: m, muted: h, replayData: g = null, className: _ = "", style: v, _restartNonce: y = 0, _pendingPowerUp: b = null, onEvent: S, onReady: C, onStageLoaded: w, onCollect: T, onCheckpoint: E, onDoubleJump: D, onPowerUpChange: ee, onEnemyDefeated: te, onDeath: O, onStageComplete: ne, onProgress: re, onStateChange: ie }) => {
	let [k, ae] = a({}), [oe, se] = a(0), [A, j] = a(0), [ce, le] = a(0), [M, ue] = a(0), [N, de] = a(0), [fe, pe] = a(void 0), [P, me] = a(!1), [F, he] = a(Ze), [ge, _e] = a(null), [I, ve] = a(() => x.isMuted()), L = r(() => {
		let t;
		return t = o ? sr(o) ? o : Q(o) : qe.find((t) => t.index === e) ?? qe[0], u ? {
			...t,
			theme: {
				...t.theme,
				...u
			}
		} : t;
	}, [
		e,
		o,
		u
	]), ye = !o && e === 12 && !g, R = m === void 0 ? P : m, be = h === void 0 ? I : h;
	n(() => {
		h !== void 0 && (x.setMuted(h), ve(h));
	}, [h]);
	let xe = t((e, t) => {
		switch (S?.(e, t), e) {
			case "ready":
				C?.(t);
				break;
			case "stageLoaded":
				w?.(t);
				break;
			case "collect":
				T?.(t);
				break;
			case "checkpoint":
				E?.(t);
				break;
			case "doubleJump":
				D?.(t);
				break;
			case "powerUpChange":
				ee?.(t);
				break;
			case "enemyDefeated":
				te?.(t);
				break;
			case "death":
				O?.(t);
				break;
			case "stageComplete":
				ne?.(t);
				break;
			case "progress":
				re?.(t);
				break;
			case "stateChange": ie?.(t);
		}
	}, [
		S,
		C,
		w,
		T,
		E,
		D,
		ee,
		te,
		O,
		ne,
		re,
		ie
	]), Se = r(() => ({
		mounted: !0,
		paused: f,
		chapterIndex: L.index,
		chapterTitle: L.title,
		act: L.act,
		difficulty: s,
		score: oe,
		deaths: A,
		lumensCollected: ce,
		elapsedSeconds: M,
		dotSkinId: c,
		bgSkinId: l,
		activePowerUps: F,
		progress: ge,
		lastCheckpointId: fe?.checkpointId ?? null,
		is3DSanctuary: ye
	}), [
		f,
		L.index,
		L.title,
		L.act,
		s,
		oe,
		A,
		ce,
		M,
		c,
		l,
		F,
		ge,
		fe?.checkpointId,
		ye
	]), Ce = i(!1);
	n(() => {
		Ce.current || (Ce.current = !0, xe("ready", {
			version: "1.0.0",
			state: Se
		}));
	}, [xe, Se]), n(() => {
		xe("stateChange", Se);
	}, [xe, Se]);
	let we = `${L.index}:${L.title}`;
	n(() => {
		pe(void 0), ue(0), j(0), me(!1), xe("stageLoaded", {
			chapterIndex: L.index,
			chapter: L
		});
	}, [
		we,
		xe,
		L
	]);
	let Te = t((e, t, n) => {
		ae((r) => {
			if (r[e]) return r;
			let i = {
				...r,
				[e]: !0
			}, a = oe + n, o = t === "lumen" ? ce + 1 : ce;
			return se(a), t === "lumen" && le(o), xe("collect", {
				id: e,
				kind: t,
				points: n,
				score: a,
				lumensCollected: o
			}), i;
		});
	}, [
		oe,
		ce,
		xe
	]), Ee = t((e, t) => {
		pe({
			checkpointId: e,
			activatedSwitchIds: t
		}), xe("checkpoint", {
			checkpointId: e,
			activatedSwitchIds: t
		});
	}, [xe]), De = t((e) => {
		he(e), xe("powerUpChange", e);
	}, [xe]), Oe = t((e) => {
		_e(e), xe("progress", e);
	}, [xe]), ke = t(() => {
		j((e) => {
			let t = e + 1;
			return xe("death", {
				chapterIndex: L.index,
				deaths: t
			}), t;
		});
	}, [xe, L.index]), Ae = t((e) => {
		ue((t) => t + e);
	}, []), je = t(() => {
		pe(void 0), ue(0), j(0), de((e) => e + 1);
	}, []), Me = r(() => ct(L.theme, c, l), [
		L.theme,
		c,
		l
	]), Ne = y + N, z = L.index >= 0 ? Ye(L) : "SDK Stage", Pe = r(() => Qe.map((e) => ({
		def: e,
		remaining: e.id === "speed" ? F.speedRemaining : e.id === "invincible" ? F.invincibleRemaining : e.id === "magnet" ? F.magnetRemaining : e.id === "beacon" ? F.beaconRemaining : e.id === "feather" ? F.featherRemaining : e.id === "shield" ? F.shieldRemaining : e.id === "time_dilation" ? F.timeDilationRemaining : 0
	})).filter((e) => e.remaining > 0), [F]);
	return /* @__PURE__ */ (0, H.jsxDEV)("div", {
		className: `relative w-full h-full overflow-hidden bg-[#080C15] ${_}`,
		style: v,
		children: [
			ye ? /* @__PURE__ */ (0, H.jsxDEV)(qn, {
				lumensCount: ce,
				deaths: A,
				elapsedSeconds: M,
				muted: be,
				equippedDotSkin: c,
				equippedBgSkin: l,
				controlProfile: d,
				onToggleMute: () => {
					let e = !be;
					x.setMuted(e), ve(e);
				},
				onOpenChapters: () => {},
				onJourneyComplete: () => xe("stageComplete", {
					chapterIndex: L.index,
					score: oe,
					deaths: A,
					elapsedSeconds: M
				}),
				onProgressChange: Oe
			}, void 0, !1, {
				fileName: $,
				lineNumber: 375,
				columnNumber: 9
			}, void 0) : /* @__PURE__ */ (0, H.jsxDEV)(In, {
				chapter: L,
				paused: f,
				difficulty: s,
				collectedIds: k,
				totalLumensCount: ce,
				equippedDotSkin: c,
				equippedBgSkin: l,
				savedCheckpoint: fe,
				resetNonce: Ne,
				hintAvailable: !ye,
				hintActive: R,
				pendingPowerUpTrigger: b,
				controlProfile: d,
				replayData: g,
				embedded: !0,
				onToggleHint: () => me((e) => !e),
				onCollectItem: Te,
				onActivateCheckpoint: Ee,
				onPowerUpChange: De,
				onProgressChange: Oe,
				onDoubleJump: () => xe("doubleJump", { chapterIndex: L.index }),
				onPowerUpCollect: () => xe("powerUpCollect", { chapterIndex: L.index }),
				onEnemyDefeated: () => xe("enemyDefeated", { chapterIndex: L.index }),
				onDeath: ke,
				onCompleteChapter: (e) => xe("stageComplete", {
					chapterIndex: L.index,
					score: oe,
					deaths: A,
					elapsedSeconds: M,
					replayDraft: e
				}),
				onElapsedTick: Ae
			}, void 0, !1, {
				fileName: $,
				lineNumber: 400,
				columnNumber: 9
			}, void 0),
			p && !ye && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: `pointer-events-none absolute top-2.5 inset-x-3 z-20 flex items-center justify-between gap-2 text-xs ${Me.isLightBg ? "text-slate-900" : "text-slate-100"}`,
				children: [/* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: `pointer-events-auto flex items-center gap-2.5 px-3 py-1.5 rounded-lg border backdrop-blur-md ${Me.isLightBg ? "bg-[#F8F4EA]/90 border-slate-900/15" : "bg-[#090F1D]/85 border-white/15"}`,
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "font-semibold whitespace-nowrap",
							children: z
						}, void 0, !1, {
							fileName: $,
							lineNumber: 458,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							"aria-hidden": "true",
							className: "opacity-40",
							children: "·"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 459,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "truncate max-w-[140px] sm:max-w-[220px] opacity-85",
							children: L.title
						}, void 0, !1, {
							fileName: $,
							lineNumber: 462,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, !0, {
					fileName: $,
					lineNumber: 451,
					columnNumber: 11
				}, void 0), /* @__PURE__ */ (0, H.jsxDEV)("div", {
					className: `pointer-events-auto flex items-center gap-3 px-3 py-1.5 rounded-lg border font-mono tabular-nums backdrop-blur-md ${Me.isLightBg ? "bg-[#F8F4EA]/90 border-slate-900/15" : "bg-[#090F1D]/85 border-white/15"}`,
					children: [
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: [
							"Lumens ",
							ce,
							"/",
							Je
						] }, void 0, !0, {
							fileName: $,
							lineNumber: 474,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", { children: ["Score ", oe] }, void 0, !0, {
							fileName: $,
							lineNumber: 477,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "hidden sm:inline",
							children: ["Deaths ", A]
						}, void 0, !0, {
							fileName: $,
							lineNumber: 478,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("span", {
							className: "hidden sm:inline",
							children: _t(M)
						}, void 0, !1, {
							fileName: $,
							lineNumber: 479,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							onClick: je,
							className: "font-sans text-[11px] font-medium px-2 py-0.5 rounded border border-current/25 hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap",
							children: "Restart"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 482,
							columnNumber: 13
						}, void 0),
						/* @__PURE__ */ (0, H.jsxDEV)("button", {
							type: "button",
							onClick: () => me((e) => !e),
							"aria-pressed": R,
							className: `font-sans text-[11px] font-medium px-2 py-0.5 rounded border transition-colors cursor-pointer whitespace-nowrap ${R ? "border-amber-400 bg-amber-500/20 text-amber-300" : "border-current/25 hover:bg-white/10"}`,
							children: "Hint"
						}, void 0, !1, {
							fileName: $,
							lineNumber: 489,
							columnNumber: 13
						}, void 0)
					]
				}, void 0, !0, {
					fileName: $,
					lineNumber: 467,
					columnNumber: 11
				}, void 0)]
			}, void 0, !0, {
				fileName: $,
				lineNumber: 446,
				columnNumber: 9
			}, void 0),
			p && Pe.length > 0 && !ye && /* @__PURE__ */ (0, H.jsxDEV)("div", {
				className: "pointer-events-none absolute top-12 left-3 z-20 flex flex-wrap gap-1.5",
				children: Pe.map(({ def: e, remaining: t }) => /* @__PURE__ */ (0, H.jsxDEV)("span", {
					className: "px-2 py-1 rounded bg-[#090F1D]/85 border border-white/15 font-mono tabular-nums text-[11px] text-slate-100",
					children: [
						e.shortLabel,
						" ",
						t.toFixed(1),
						"s"
					]
				}, e.id, !0, {
					fileName: $,
					lineNumber: 508,
					columnNumber: 13
				}, void 0))
			}, void 0, !1, {
				fileName: $,
				lineNumber: 506,
				columnNumber: 9
			}, void 0)
		]
	}, void 0, !0, {
		fileName: $,
		lineNumber: 370,
		columnNumber: 5
	}, void 0);
}, lr = "1.0.0", ur = /^(\d+(\.\d+)?(px|%|vh|vw|rem|em)|auto)$/;
function dr(e, t = "100%") {
	if (typeof e != "string") return t;
	let n = e.trim();
	return ur.test(n) ? n : t;
}
var fr = class {
	constructor(e, t = {}) {
		this.version = lr, this.containerEl = null, this.hostWrapperEl = null, this.root = null, this.restartNonce = 0, this.powerUpNonce = 0, this.pendingPowerUp = null, this.destroyed = !1, this.customChapters = /* @__PURE__ */ new Map(), this.listeners = /* @__PURE__ */ new Map(), this.handleChildEvent = (e, t) => {
			e === "stateChange" && (this.latestState = {
				...t,
				mounted: !!this.root
			}), this.emit(e, t);
		}, this.options = {
			chapterIndex: 0,
			difficulty: "normal",
			dotSkinId: null,
			bgSkinId: null,
			paused: !1,
			showHud: !0,
			muted: x.isMuted(),
			width: "100%",
			height: "100%",
			...t
		};
		let n = qe.find((e) => e.index === (this.options.chapterIndex ?? 0)) ?? qe[0];
		this.latestState = {
			mounted: !1,
			paused: !!this.options.paused,
			chapterIndex: n.index,
			chapterTitle: n.title,
			act: n.act,
			difficulty: this.options.difficulty ?? "normal",
			score: 0,
			deaths: 0,
			lumensCollected: 0,
			elapsedSeconds: 0,
			dotSkinId: this.options.dotSkinId ?? null,
			bgSkinId: this.options.bgSkinId ?? null,
			activePowerUps: {
				speedRemaining: 0,
				invincibleRemaining: 0,
				magnetRemaining: 0,
				beaconRemaining: 0,
				featherRemaining: 0,
				shieldRemaining: 0,
				timeDilationRemaining: 0
			},
			progress: null,
			lastCheckpointId: null,
			is3DSanctuary: !1
		}, e && this.mount(e);
	}
	mount(e) {
		if (this.destroyed) throw Error("Cannot mount a destroyed DotAscensionSDK instance.");
		let t = null;
		if (typeof e == "string") {
			let n = e.trim();
			if (!n) throw Error("DotAscensionSDK target selector must not be empty.");
			try {
				t = document.querySelector(n);
			} catch {
				throw Error(`Invalid DotAscensionSDK target selector: ${n}`);
			}
		} else t = e;
		if (!t) throw Error(`DotAscensionSDK target container not found: ${String(e)}`);
		if (this.containerEl === t && this.root) return this.render(), this;
		this.unmount(), this.containerEl = t;
		let n = document.createElement("div");
		return n.style.position = "relative", n.style.width = dr(this.options.width, "100%"), n.style.height = dr(this.options.height, "100%"), n.style.overflow = "hidden", this.containerEl.appendChild(n), this.hostWrapperEl = n, this.root = o(n), this.latestState = {
			...this.latestState,
			mounted: !0
		}, this.render(), this;
	}
	unmount() {
		let e = this.root, t = this.hostWrapperEl;
		return this.root = null, this.hostWrapperEl = null, this.containerEl = null, this.latestState = {
			...this.latestState,
			mounted: !1
		}, e ? window.setTimeout(() => {
			e.unmount(), t && t.parentNode && t.parentNode.removeChild(t);
		}, 0) : t && t.parentNode && t.parentNode.removeChild(t), this;
	}
	destroy() {
		this.destroyed ||= (this.emit("destroyed", { version: this.version }), this.unmount(), this.listeners.clear(), !0);
	}
	loadChapter(e) {
		return this.options = typeof e == "number" ? {
			...this.options,
			chapterIndex: e,
			customLevel: null
		} : {
			...this.options,
			customLevel: e
		}, this.render(), this;
	}
	registerCustomLevel(e, t) {
		let n = Q({
			...t,
			id: e
		});
		return this.customChapters.set(e, n), n;
	}
	loadRegisteredLevel(e) {
		let t = this.customChapters.get(e);
		if (!t) throw Error(`Custom level "${e}" is not registered.`);
		return this.loadChapter(t);
	}
	pause() {
		return this.options.paused || (this.options = {
			...this.options,
			paused: !0
		}, this.emit("paused", { paused: !0 }), this.render()), this;
	}
	resume() {
		return this.options.paused && (this.options = {
			...this.options,
			paused: !1
		}, this.emit("paused", { paused: !1 }), this.render()), this;
	}
	setPaused(e) {
		return e ? this.pause() : this.resume();
	}
	restart() {
		return this.restartNonce += 1, this.render(), this;
	}
	setDifficulty(e) {
		return this.options = {
			...this.options,
			difficulty: e
		}, this.render(), this;
	}
	setDotSkin(e) {
		return this.options = {
			...this.options,
			dotSkinId: e
		}, this.render(), this;
	}
	setBackgroundSkin(e) {
		return this.options = {
			...this.options,
			bgSkinId: e
		}, this.render(), this;
	}
	setTheme(e) {
		return this.options = {
			...this.options,
			themeOverrides: e
		}, this.render(), this;
	}
	setControlProfile(e) {
		return this.options = {
			...this.options,
			controlProfile: e
		}, this.render(), this;
	}
	setHudVisible(e) {
		return this.options = {
			...this.options,
			showHud: e
		}, this.render(), this;
	}
	setMuted(e) {
		return x.setMuted(e), this.options = {
			...this.options,
			muted: e
		}, this.render(), this;
	}
	toggleHint(e) {
		let t = e === void 0 ? !this.options.hintActive : e;
		return this.options = {
			...this.options,
			hintActive: t
		}, this.render(), this;
	}
	triggerPowerUp(e, t) {
		let n = $e(e);
		return this.powerUpNonce += 1, this.pendingPowerUp = {
			kind: e,
			duration: t ?? n?.durationSeconds ?? 10,
			nonce: this.powerUpNonce
		}, this.render(), this;
	}
	updateOptions(e) {
		return this.options = {
			...this.options,
			...e
		}, e.width && this.hostWrapperEl && (this.hostWrapperEl.style.width = dr(e.width, "100%")), e.height && this.hostWrapperEl && (this.hostWrapperEl.style.height = dr(e.height, "100%")), this.render(), this;
	}
	getState() {
		return { ...this.latestState };
	}
	getChapters() {
		return qe;
	}
	getChapter(e) {
		return qe.find((t) => t.index === e);
	}
	getSkins() {
		return it;
	}
	getPowerUps() {
		return Qe;
	}
	getDifficulties() {
		return lt;
	}
	on(e, t) {
		let n = this.listeners.get(e);
		return n || (n = /* @__PURE__ */ new Set(), this.listeners.set(e, n)), n.add(t), () => this.off(e, t);
	}
	once(e, t) {
		let n = (r) => {
			this.off(e, n), t(r);
		};
		return this.on(e, n);
	}
	off(e, t) {
		this.listeners.get(e)?.delete(t);
	}
	emit(e, t) {
		let n = this.listeners.get(e);
		if (n) for (let e of n) e(t);
	}
	render() {
		this.root && !this.destroyed && this.root.render(e.createElement(cr, {
			...this.options,
			_restartNonce: this.restartNonce,
			_pendingPowerUp: this.pendingPowerUp,
			onEvent: this.handleChildEvent
		}));
	}
};
function pr(e, t = {}) {
	return new fr(e, t);
}
// src/sdk/react.ts
function mr(e = {}, r) {
	let o = i(null), s = i(null), c = i(r);
	c.current = r;
	let [l, u] = a(null), [d, f] = a(null);
	return n(() => {
		let t = o.current;
		if (!t) return;
		let n = new fr(null, e), r = [
			"ready",
			"stageLoaded",
			"collect",
			"checkpoint",
			"doubleJump",
			"powerUpCollect",
			"powerUpChange",
			"enemyDefeated",
			"death",
			"stageComplete",
			"progress",
			"stateChange",
			"paused",
			"destroyed"
		].map((e) => n.on(e, (t) => {
			e === "stateChange" && f(t), c.current?.(e, t);
		}));
		return n.mount(t), s.current = n, u(n), f(n.getState()), () => {
			r.forEach((e) => e()), n.destroy(), s.current = null, u(null);
		};
	}, []), {
		containerRef: o,
		sdk: l,
		state: d,
		loadChapter: t((e) => {
			if (!s.current) throw Error("DotAscensionSDK is not mounted yet.");
			return s.current.loadChapter(e);
		}, []),
		pause: t(() => {
			s.current?.pause();
		}, []),
		resume: t(() => {
			s.current?.resume();
		}, []),
		restart: t(() => {
			s.current?.restart();
		}, []),
		triggerPowerUp: t((e, t) => {
			if (!s.current) throw Error("DotAscensionSDK is not mounted yet.");
			return s.current.triggerPowerUp(e, t);
		}, [])
	};
}
export { qe as CHAPTERS, Jn as DEFAULT_SDK_THEME, lt as DIFFICULTY_CONFIGS, cr as DotAscensionEmbed, fr as DotAscensionSDK, pt as MAX_STAGE_INDEX, ft as SANCTUARY_STAGE_INDEX, or as SDK_STARTER_TEMPLATES, lr as SDK_VERSION, Qe as SHOP_POWERUPS, it as SHOP_SKINS, Je as TOTAL_LUMENS, Et as createDefaultControlsStore, pr as createDotAscension, Q as defineCustomLevel, Ye as formatStageShortLabel, Dt as getActiveControlProfile, ut as getDifficultyConfig, dt as getGravityBasis, $e as getShopPowerUpById, B as getShopSkinById, ct as resolveThemeWithSkins, mr as useDotAscensionSDK, ar as validateCustomLevel };

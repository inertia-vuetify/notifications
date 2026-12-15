import { Fragment as e, Teleport as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createSlots as s, createTextVNode as c, createVNode as l, defineComponent as u, guardReactiveProps as d, mergeModels as f, mergeProps as p, nextTick as m, normalizeProps as h, normalizeStyle as g, onBeforeUnmount as _, onMounted as v, openBlock as y, reactive as b, ref as x, renderList as S, renderSlot as C, resolveDynamicComponent as w, shallowRef as T, toDisplayString as E, unref as D, useAttrs as O, useId as k, useModel as A, useSlots as j, watch as M, withCtx as N } from "vue";
import { DEFAULT_ERROR_MESSAGES as P, DEFAULT_INBOX_LABELS as F, DEFAULT_PREFERENCES_LABELS as I, groupItems as L, groupItems as R, inboxStore as z, inboxStore as B, initNotifications as ee, isSnoozed as V, isSnoozed as H, pauseEnd as U, pauseEnd as W, pauseTime as G, pauseTime as te, preferencesStore as K, relativeTime as q, relativeTime as ne, requestNotificationPermission as J, resolveIcon as re, resolveIcon as Y, setIconResolver as ie, setTranslations as ae, snoozeOptions as oe, snoozeOptions as se, toast as ce, trans as le, trans as ue, useNotifications as de, useNotifications as fe, usePreferences as pe, usePreferences as me, usePush as he, usePush as ge, useToasts as _e, useToasts as ve } from "@inertiaui/notifications-vue";
import { VAlert as ye, VAvatar as be, VBadge as xe, VBtn as X, VCard as Se, VCheckboxBtn as Ce, VChip as we, VDivider as Te, VIcon as Z, VImg as Ee, VList as De, VListItem as Oe, VListSubheader as ke, VMenu as Ae, VProgressCircular as je, VProgressLinear as Me, VSelect as Ne, VSheet as Pe, VSnackbar as Fe, VSwitch as Ie, VTab as Le, VTable as Re, VTabs as ze, VTextField as Be, VTooltip as Ve } from "vuetify/components";
import { InfiniteScroll as He, router as Ue, usePage as We } from "@inertiajs/vue3";
// src/support/text.ts
var Ge = (e, t) => Object.hasOwn(e, t) ? e[t] : void 0;
function Ke(e, t = {}) {
	return typeof e == "function" ? e(t) : e.replace(/:([a-zA-Z_]+)/g, (e, n) => n in t ? String(t[n]) : e);
}
function qe(e, t = {}) {
	let n = Ge(t, e);
	if (n !== void 0) return n;
	let r = `toast_type_${e}`, i = ue(r);
	return i === r ? "" : i;
}
function Je(e, t = {}) {
	let n = qe(e.type, t), r = n ? `${n}: ${e.title}` : e.title, i = [/[.!?…]$/.test(r) ? r : `${r}.`];
	e.description && i.push(e.description);
	for (let t of e.actions) t.altText && i.push(t.altText);
	return i.join(" ");
}
function Q(e) {
	if (typeof e != "string") return;
	let t = /^([a-z][a-z\d+.-]*):/i.exec(e.replace(/[\u0000- ]/g, ""))?.[1]?.toLowerCase();
	return t === void 0 || [
		"http",
		"https",
		"mailto",
		"tel"
	].includes(t) ? e : void 0;
}
function Ye(e) {
	return e.href && (e.method ?? "get") === "get" ? Q(e.href) : void 0;
}
var Xe = {
	altKey: "toaster_hotkey_alt",
	ctrlKey: "toaster_hotkey_ctrl",
	metaKey: "toaster_hotkey_meta",
	shiftKey: "toaster_hotkey_shift"
}, Ze = (e) => Object.hasOwn(Xe, e);
function Qe(e, t) {
	if (t.length === 0) return !1;
	let n = t.filter((e) => !Ze(e));
	return Object.keys(Xe).every((n) => e[n] === t.includes(n)) && n.length > 0 && n.every((t) => e.code === t);
}
function $e(e) {
	return e.map((e) => Ze(e) ? ue(Xe[e]) : e.replace(/^(Key|Digit)/, "")).join(ue("toaster_hotkey_separator"));
}
var et = {
	position: "absolute",
	width: "1px",
	height: "1px",
	margin: "-1px",
	padding: 0,
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
	border: 0
}, tt = {
	success: "$success",
	info: "$info",
	warning: "$warning",
	error: "$error",
	dismiss: "$close",
	bell: ["M10 21H14C14 22.1 13.1 23 12 23S10 22.1 10 21M21 19V20H3V19L5 17V11C5 7.9 7 5.2 10 4.3V4C10 2.9 10.9 2 12 2S14 2.9 14 4V4.3C17 5.2 19 7.9 19 11V17L21 19M17 11C17 8.2 14.8 6 12 6S7 8.2 7 11V18H17V11Z"],
	paused: ["M10,21H14A2,2 0 0,1 12,23A2,2 0 0,1 10,21M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M17,11A5,5 0 0,0 12,6A5,5 0 0,0 7,11V18H17V11M9,9V11H12.24L9,13.7V16H15V14H11.76L15,11.3V9H9Z"],
	notification: ["M10,21H14A2,2 0 0,1 12,23A2,2 0 0,1 10,21M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M17,11A5,5 0 0,0 12,6A5,5 0 0,0 7,11V18H17V11M19.75,3.19L18.33,4.61C20.04,6.3 21,8.6 21,11H23C23,8.07 21.84,5.25 19.75,3.19M1,11H3C3,8.6 3.96,6.3 5.67,4.61L4.25,3.19C2.16,5.25 1,8.07 1,11Z"],
	announcement: ["M12,8H4A2,2 0 0,0 2,10V14A2,2 0 0,0 4,16H5V20A1,1 0 0,0 6,21H8A1,1 0 0,0 9,20V16H12L17,20V4L12,8M15,15.6L13,14H4V10H13L15,8.4V15.6M21.5,12C21.5,13.71 20.54,15.26 19,16V8C20.53,8.75 21.5,10.3 21.5,12Z"],
	read: ["M21.03 6.29L12 .64L2.97 6.29C2.39 6.64 2 7.27 2 8V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V8C22 7.27 21.61 6.64 21.03 6.29M20 18H4V10L12 15L20 10V18M12 13L4 8L12 3L20 8L12 13Z"],
	unread: ["M22 6C22 4.9 21.1 4 20 4H4C2.9 4 2 4.9 2 6V18C2 19.1 2.9 20 4 20H20C21.1 20 22 19.1 22 18V6M20 6L12 11L4 6H20M20 18H4V8L12 13L20 8V18Z"],
	archive: ["M20 21H4V10H6V19H18V10H20V21M3 3H21V9H3V3M5 5V7H19V5M10.5 11V14H8L12 18L16 14H13.5V11"],
	unarchive: ["M20 21H4V10H6V19H18V10H20V21M3 3H21V9H3V3M5 5V7H19V5M10.5 17V14H8L12 10L16 14H13.5V17"],
	snooze: ["M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"],
	unsnooze: ["M14.47 15.08L11 13V7H12.5V12.25L15.58 14.08C15.17 14.36 14.79 14.7 14.47 15.08M13.08 19.92C12.72 19.97 12.37 20 12 20C7.58 20 4 16.42 4 12S7.58 4 12 4 20 7.58 20 12C20 12.37 19.97 12.72 19.92 13.08C20.61 13.18 21.25 13.4 21.84 13.72C21.94 13.16 22 12.59 22 12C22 6.5 17.5 2 12 2S2 6.5 2 12C2 17.5 6.47 22 12 22C12.59 22 13.16 21.94 13.72 21.84C13.4 21.25 13.18 20.61 13.08 19.92M21.12 15.46L19 17.59L16.88 15.47L15.47 16.88L17.59 19L15.47 21.12L16.88 22.54L19 20.41L21.12 22.54L22.54 21.12L20.41 19L22.54 16.88L21.12 15.46Z"],
	mute: ["M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18.04 14.83,18.46 14,18.7V20.77C15.38,20.45 16.63,19.82 17.68,18.96L19.73,21L21,19.73L12,10.73M19,12C19,12.94 18.8,13.82 18.46,14.64L19.97,16.15C20.62,14.91 21,13.5 21,12C21,7.72 18,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,10.23 15.5,8.71 14,7.97V10.18L16.45,12.63C16.5,12.43 16.5,12.21 16.5,12Z"],
	unmute: ["M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"],
	delete: ["M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z"],
	more: ["M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z"],
	pause: ["M13,16V8H15V16H13M9,16V8H11V16H9M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12A10,10 0 0,1 12,2M12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4Z"],
	result: ["M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M12 20C7.59 20 4 16.41 4 12S7.59 4 12 4 20 7.59 20 12 16.41 20 12 20M16.59 7.58L10 14.17L7.41 11.59L6 13L10 17L18 9L16.59 7.58Z"],
	empty: ["M19 3H5A2 2 0 0 0 3 5V19A2 2 0 0 0 5 21H19A2 2 0 0 0 21 19V5A2 2 0 0 0 19 3M5 19V17H8.13A4.13 4.13 0 0 0 9.4 19M19 19H14.6A4.13 4.13 0 0 0 15.87 17H19M19 15H14V16A2 2 0 0 1 10 16V15H5V5H19Z"],
	"bell-off": ["M22.11,21.46L2.39,1.73L1.11,3L5.83,7.72C5.29,8.73 5,9.86 5,11V17L3,19V20H18.11L20.84,22.73L22.11,21.46M7,18V11C7,10.39 7.11,9.79 7.34,9.23L16.11,18H7M10,21H14A2,2 0 0,1 12,23A2,2 0 0,1 10,21M8.29,5.09C8.82,4.75 9.4,4.5 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V15.8L17,13.8V11A5,5 0 0,0 12,6C11.22,6 10.45,6.2 9.76,6.56L8.29,5.09Z"]
}, nt = (e, t) => Object.hasOwn(e, t) ? e[t] : void 0;
function rt(e, t, n = {}, r) {
	return nt(n, e) ?? (r ? r(e, t) : Y(e, t)) ?? nt(tt, e);
}
// src/toaster/ToastSnackbar.vue?vue&type=script&setup=true&lang.ts
var it = { class: "v-snackbar__title" }, at = {
	key: 1,
	"data-toast-count": "",
	"aria-hidden": "true",
	style: {
		opacity: "0.7",
		"margin-inline-start": "6px",
		"font-weight": "400"
	}
}, ot = {
	key: 0,
	"data-toast-description": ""
}, st = 1e5, ct = /* @__PURE__ */ u({
	inheritAttrs: !1,
	__name: "ToastSnackbar",
	props: {
		toast: {},
		location: {},
		index: {},
		order: {},
		offset: {},
		gap: {},
		collapsed: {},
		hidden: { type: Boolean },
		countdown: { type: Boolean },
		color: {},
		icons: {},
		iconResolver: { type: [Function, null] },
		typeLabels: {},
		dismissLabel: { type: [String, Function] },
		component: { type: [Object, Function] },
		timer: { type: Function }
	},
	emits: [
		"resize",
		"dismiss",
		"action",
		"enter",
		"leave",
		"focusin",
		"focusout"
	],
	setup(t, { expose: l, emit: u }) {
		let d = t, f = u, m = j(), h = x(), v = n(() => h.value?.contentEl);
		l({ focus: () => v.value?.focus() });
		let b;
		M(v, (e) => {
			if (b?.disconnect(), !e) return;
			let t = e.querySelector(".v-snackbar__content");
			t?.removeAttribute("role"), t?.removeAttribute("aria-live");
			let n = () => f("resize", {
				width: e.offsetWidth,
				height: e.offsetHeight
			});
			n(), typeof ResizeObserver < "u" && (b = new ResizeObserver(n), b.observe(e));
		}, { flush: "post" }), _(() => b?.disconnect());
		let k = n(() => qe(d.toast.type, d.typeLabels)), A = n(() => {
			let { icon: e, type: t } = d.toast;
			if (e === !1) return;
			if (typeof e == "object" || typeof e == "function") return e;
			let n = (e) => ({
				component: "Toaster",
				part: e,
				toast: d.toast
			});
			return typeof e == "string" ? rt(e, n("icon"), d.icons, d.iconResolver) ?? e : rt(t, n("type"), d.icons, d.iconResolver);
		}), P = n(() => rt("dismiss", {
			component: "Toaster",
			part: "dismiss",
			toast: d.toast
		}, d.icons, d.iconResolver)), F = n(() => d.dismissLabel === void 0 ? ue("toast_dismiss", { title: d.toast.title }) : Ke(d.dismissLabel, { title: d.toast.title })), I = n(() => d.toast.icon !== !1 && (!!m.icon || d.toast.image !== void 0 || d.toast.type === "loading" || A.value !== void 0)), L = !1;
		function R(e) {
			e.key === "Escape" && (e.stopPropagation(), d.toast.dismissible && (e.preventDefault(), L = !0, f("dismiss", "escape")));
		}
		function z(e) {
			e.key === "Tab" && e.stopPropagation();
		}
		function B(e) {
			!e && d.toast.dismissible && !L && f("dismiss", "swipe");
		}
		M(() => d.toast.state, (e) => {
			e === "visible" && (L = !1);
		});
		let ee = T(100), V;
		function H() {
			let e = d.timer(d.toast.id);
			ee.value = e && e.duration > 0 ? Math.max(0, Math.min(100, e.remaining / e.duration * 100)) : 100, V = requestAnimationFrame(H);
		}
		let U = typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches, W = n(() => d.countdown && !U && d.toast.duration !== null && d.toast.state === "visible");
		M(W, (e) => {
			V !== void 0 && cancelAnimationFrame(V), V = void 0, e && typeof requestAnimationFrame < "u" && H();
		}, { immediate: !0 }), _(() => {
			V !== void 0 && cancelAnimationFrame(V);
		});
		let G = () => f("dismiss", "user"), te = (e, t) => f("action", e, t), K = n(() => ({
			tabindex: 0,
			role: "group",
			"aria-busy": d.toast.type === "loading" || void 0,
			"data-toast-id": d.toast.id,
			"data-toast-type": d.toast.type,
			style: d.hidden ? {
				opacity: 0,
				pointerEvents: "none"
			} : void 0,
			onKeydown: z,
			onKeydownCapture: R,
			onPointerenter: () => f("enter"),
			onPointerleave: () => f("leave"),
			onFocusin: () => f("focusin"),
			onFocusout: (e) => f("focusout", e)
		})), q = n(() => d.component ?? null), ne = O(), J = n(() => Number(ne["z-index"] ?? ne.zIndex) || st);
		return (n, l) => (y(), r(D(Fe), p({
			ref_key: "snackbar",
			ref: h
		}, n.$attrs, {
			"z-index": J.value,
			"model-value": t.toast.state === "visible",
			timeout: -1,
			location: t.location,
			color: t.color,
			vertical: t.toast.actions.length > 1,
			collapsed: t.collapsed,
			"queue-index": t.index,
			"queue-gap": t.gap,
			style: {
				"--v-snackbar-offset": `${t.offset}px`,
				zIndex: J.value - t.order
			},
			"content-props": K.value,
			"onUpdate:modelValue": B
		}), s({
			default: N(() => [q.value ? (y(), r(w(q.value), {
				key: 0,
				toast: t.toast,
				dismiss: G,
				"run-action": te
			}, null, 8, ["toast"])) : n.$slots.toast ? C(n.$slots, "toast", {
				toast: t.toast,
				dismiss: G,
				runAction: te
			}, void 0, void 0, 1) : i("", !0), W.value ? (y(), r(D(Me), {
				key: 2,
				"model-value": ee.value,
				"aria-hidden": "true",
				height: "3",
				absolute: "",
				location: "bottom",
				"data-toast-countdown": ""
			}, null, 8, ["model-value"])) : i("", !0)]),
			_: 2
		}, [
			!q.value && !n.$slots.toast && I.value ? {
				name: "prepend",
				fn: N(() => [C(n.$slots, "icon", { toast: t.toast }, () => [t.toast.image ? (y(), r(D(be), {
					key: 0,
					image: t.toast.image,
					size: "32"
				}, null, 8, ["image"])) : t.toast.type === "loading" && A.value === void 0 ? (y(), r(D(je), {
					key: 1,
					indeterminate: "",
					size: "24",
					width: "3"
				})) : (y(), r(D(Z), {
					key: 2,
					icon: A.value
				}, null, 8, ["icon"]))])]),
				key: "0"
			} : void 0,
			!q.value && !n.$slots.toast ? {
				name: "title",
				fn: N(() => [o("div", it, [
					k.value ? (y(), a("span", {
						key: 0,
						style: g(D(et))
					}, E(k.value) + ": ", 5)) : i("", !0),
					c(E(t.toast.title), 1),
					t.toast.count > 1 ? (y(), a("span", at, E(D(ue)("toast_count", { count: t.toast.count })), 1)) : i("", !0)
				])]),
				key: "1"
			} : void 0,
			!q.value && !n.$slots.toast ? {
				name: "text",
				fn: N(() => [t.toast.description ? (y(), a("div", ot, E(t.toast.description), 1)) : i("", !0), t.toast.progress === void 0 ? i("", !0) : (y(), r(D(Me), {
					key: 1,
					"model-value": t.toast.progress * 100,
					"aria-label": t.toast.title,
					rounded: "",
					height: "4",
					style: { "margin-top": "8px" },
					"data-toast-progressbar": ""
				}, null, 8, ["model-value", "aria-label"]))]),
				key: "2"
			} : void 0,
			!q.value && !n.$slots.toast && (t.toast.actions.length > 0 || t.toast.dismissible) ? {
				name: "actions",
				fn: N(() => [(y(!0), a(e, null, S(t.toast.actions, (e, n) => (y(), r(D(X), {
					key: n,
					href: D(Ye)(e),
					target: e.newTab ? "_blank" : void 0,
					rel: e.newTab ? "noopener noreferrer" : void 0,
					loading: t.toast.pendingAction === n,
					readonly: t.toast.pendingAction !== void 0,
					"aria-disabled": t.toast.pendingAction !== void 0 || void 0,
					"data-toast-action": "",
					onClick: (e) => te(n, e)
				}, {
					default: N(() => [c(E(e.label), 1)]),
					_: 2
				}, 1032, [
					"href",
					"target",
					"rel",
					"loading",
					"readonly",
					"aria-disabled",
					"onClick"
				]))), 128)), t.toast.dismissible ? (y(), r(D(X), {
					key: 0,
					icon: P.value,
					"aria-label": F.value,
					size: "small",
					density: "comfortable",
					"data-toast-dismiss": "",
					onClick: G
				}, null, 8, ["icon", "aria-label"])) : i("", !0)]),
				key: "3"
			} : void 0
		]), 1040, [
			"z-index",
			"model-value",
			"location",
			"color",
			"vertical",
			"collapsed",
			"queue-index",
			"queue-gap",
			"style",
			"content-props"
		]));
	}
}), lt = ["aria-label", "data-toaster"], ut = {
	role: "status",
	"aria-live": "polite",
	"aria-atomic": "true"
}, dt = {
	"aria-live": "assertive",
	"aria-atomic": "true"
}, ft = /* @__PURE__ */ u({
	inheritAttrs: !1,
	__name: "Toaster",
	props: {
		position: { default: "bottom-right" },
		name: { default: void 0 },
		label: { default: void 0 },
		dismissLabel: {
			type: [String, Function],
			default: void 0
		},
		hotkey: { default: () => ["F8"] },
		typeLabels: { default: () => ({}) },
		visibleToasts: { default: 3 },
		expand: {
			type: Boolean,
			default: !1
		},
		progress: {
			type: Boolean,
			default: !1
		},
		icons: { default: () => ({}) },
		iconResolver: {
			type: [Function, null],
			default: void 0
		},
		components: { default: () => ({}) },
		colors: { default: () => ({}) },
		gap: { default: 8 }
	},
	setup(c) {
		let l = c, u = {
			success: "success",
			info: "info",
			warning: "warning",
			error: "error"
		}, d = [
			"top-left",
			"top-center",
			"top-right",
			"bottom-left",
			"bottom-center",
			"bottom-right"
		], { toasts: f, dismiss: h, pause: w, resume: O, timer: k, runAction: A } = ve(() => l.name), j = T(!1), P = n(() => {
			let e = /* @__PURE__ */ new Map();
			for (let t of [...f.value].reverse()) {
				if (t.state === "queued") continue;
				let n = t.position ?? l.position;
				e.set(n, [...e.get(n) ?? [], t]);
			}
			return d.filter((t) => e.has(t)).map((t) => ({
				position: t,
				toasts: e.get(t)
			}));
		}), F = (e) => Ge(l.colors, e.type) ?? Ge(u, e.type), I = (e) => e.replace("-", " "), L = b(/* @__PURE__ */ new Map());
		M(f, (e) => {
			let t = new Set(e.map((e) => e.id));
			for (let e of L.keys()) t.has(e) || L.delete(e);
		});
		let R = b(/* @__PURE__ */ new Set()), z = T(!1), B = /* @__PURE__ */ new Map();
		function ee(e) {
			clearTimeout(B.get(e)), R.add(e), w("hover");
		}
		function V(e) {
			clearTimeout(B.get(e)), B.set(e, setTimeout(() => {
				R.delete(e), R.size === 0 && O("hover");
			}, 300));
		}
		let H, U = (e) => {
			let t = e?.closest("[data-toast-id]")?.dataset.toastId;
			return t !== void 0 && f.value.some((e) => e.id === t) ? t : void 0;
		};
		function W(e) {
			H = e.id, z.value = !0, w("focus");
		}
		function G(e) {
			e.relatedTarget instanceof Element && U(e.relatedTarget) !== void 0 || (H = void 0, z.value = !1, O("focus"));
		}
		M(() => P.value.length, (e) => {
			e > 0 || (B.forEach(clearTimeout), R.clear(), H = void 0, z.value = !1, O("hover"), O("focus"));
		});
		let te = (e) => l.expand || z.value || R.has(e), K = n(() => P.value.map((e) => {
			let t = te(e.position), n = e.toasts.filter((e) => e.state === "visible"), r = n[0] ? L.get(n[0].id) : void 0, i = 0, a = e.toasts.map((e, a) => {
				let o = Math.max(0, n.indexOf(e)), s = {
					toast: e,
					index: o,
					order: a,
					offset: i,
					collapsed: !t && o > 0 && r?.height ? r : void 0,
					hidden: !t && o >= l.visibleToasts
				};
				return e.state === "visible" && (i += (L.get(e.id)?.height ?? 0) + l.gap), s;
			});
			return {
				position: e.position,
				items: a.reverse()
			};
		})), q = x(/* @__PURE__ */ new Map());
		function ne(e, t) {
			t ? q.value.set(e, t) : q.value.delete(e);
		}
		let J = null, re = () => [...f.value].reverse().find((e) => e.state === "visible");
		M(f, (e) => {
			if (H === void 0 || e.some((e) => e.id === H && e.state === "visible")) return;
			let t = H;
			if (H = void 0, document.activeElement !== document.body && U(document.activeElement) !== t) return;
			let n = re();
			n ? q.value.get(n.id)?.focus() : J?.focus();
		}, { flush: "post" });
		function Y(e) {
			if (!Qe(e, l.hotkey)) return;
			let t = re();
			t && (e.preventDefault(), document.activeElement instanceof HTMLElement && !document.activeElement.closest("[data-toast-id]") && (J = document.activeElement), q.value.get(t.id)?.focus());
		}
		let ie = T(""), ae = T(""), oe = /* @__PURE__ */ new Map();
		M(f, async (e) => {
			let t = {
				polite: [],
				assertive: []
			};
			for (let n of e) n.state === "visible" && oe.get(n.id) !== n.revision && (oe.set(n.id, n.revision), t[n.politeness ?? (n.type === "error" ? "assertive" : "polite")].push(Je(n, l.typeLabels)));
			let n = new Set(e.map((e) => e.id));
			for (let e of oe.keys()) n.has(e) || oe.delete(e);
			for (let [e, n] of [[ie, t.polite], [ae, t.assertive]]) n.length !== 0 && (e.value = "", await m(), e.value = n.join(" "));
		}, { immediate: !0 });
		let se = n(() => {
			let e = l.label ?? ue("toaster_label");
			return l.hotkey.length > 0 ? ue("toaster_label_with_hotkey", {
				label: e,
				hotkey: $e(l.hotkey)
			}) : e;
		});
		return v(() => {
			j.value = !0, window.addEventListener("keydown", Y);
		}), _(() => {
			window.removeEventListener("keydown", Y), B.forEach(clearTimeout);
		}), (n, c) => (y(), a(e, null, [(y(!0), a(e, null, S(K.value, (t) => (y(), a(e, { key: t.position }, [(y(!0), a(e, null, S(t.items, (e) => (y(), r(ct, p({
			key: e.toast.id,
			ref_for: !0,
			ref: (t) => ne(e.toast.id, t)
		}, { ref_for: !0 }, n.$attrs, {
			toast: e.toast,
			location: I(t.position),
			index: e.index,
			order: e.order,
			offset: e.offset,
			gap: l.gap,
			collapsed: e.collapsed,
			hidden: e.hidden,
			countdown: l.progress,
			color: F(e.toast),
			icons: l.icons,
			"icon-resolver": l.iconResolver,
			"type-labels": l.typeLabels,
			"dismiss-label": l.dismissLabel,
			component: D(Ge)(l.components, e.toast.type),
			timer: D(k),
			onResize: (t) => L.set(e.toast.id, t),
			onDismiss: (t) => D(h)(e.toast.id, t),
			onAction: (t, n) => D(A)(e.toast.id, t, n),
			onEnter: (e) => ee(t.position),
			onLeave: (e) => V(t.position),
			onFocusin: (t) => W(e.toast),
			onFocusout: G
		}), s({ _: 2 }, [n.$slots.toast ? {
			name: "toast",
			fn: N((e) => [C(n.$slots, "toast", p({ ref_for: !0 }, e))]),
			key: "0"
		} : void 0, n.$slots.icon ? {
			name: "icon",
			fn: N((e) => [C(n.$slots, "icon", p({ ref_for: !0 }, e))]),
			key: "1"
		} : void 0]), 1040, [
			"toast",
			"location",
			"index",
			"order",
			"offset",
			"gap",
			"collapsed",
			"hidden",
			"countdown",
			"color",
			"icons",
			"icon-resolver",
			"type-labels",
			"dismiss-label",
			"component",
			"timer",
			"onResize",
			"onDismiss",
			"onAction",
			"onEnter",
			"onLeave",
			"onFocusin"
		]))), 128))], 64))), 128)), j.value ? (y(), r(t, {
			key: 0,
			to: "body"
		}, [o("div", {
			role: "region",
			"aria-label": se.value,
			"data-toaster": l.name ?? "",
			style: g(D(et))
		}, [o("div", ut, E(ie.value), 1), o("div", dt, E(ae.value), 1)], 12, lt)])) : i("", !0)], 64));
	}
});
// src/inbox/behavior.ts
function pt(e = () => !0) {
	let t = T(Date.now()), n, r = () => {
		clearInterval(n), n = void 0;
	};
	return typeof window < "u" && (M(e, (e) => {
		r(), e && (t.value = Date.now(), n = setInterval(() => t.value = Date.now(), 6e4));
	}, { immediate: !0 }), _(r)), t;
}
function mt(e, t) {
	let n;
	M(e, (e) => {
		n?.(), n = e ? t(e) : void 0;
	}, {
		flush: "post",
		immediate: !0
	}), _(() => n?.());
}
var ht = {
	j: "next",
	arrowdown: "next",
	k: "previous",
	arrowup: "previous",
	u: "read",
	e: "archive",
	h: "snooze",
	x: "select",
	enter: "open"
}, gt = {
	read: "[data-inbox-toggle-read]",
	archive: "[data-inbox-toggle-archive]",
	snooze: "[data-inbox-snooze]",
	select: "[data-inbox-select] input, input[data-inbox-select]",
	open: "[data-inbox-link]"
};
function _t(e, t) {
	let n = ht[e.key.toLowerCase()], r = e.target instanceof HTMLElement ? e.target : null;
	if (!n || !r || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || r.closest("input:not([type=\"checkbox\"]), textarea, select, [contenteditable]:not([contenteditable=\"false\"]), [role=\"tab\"], [role=\"menu\"]")) return;
	let i = [...t.querySelectorAll("[data-inbox-item]")], a = r.closest("[data-inbox-item]"), o = a ? i.indexOf(a) : -1;
	if ((n === "open" || e.key.startsWith("Arrow")) && r !== a && r !== t) return;
	if (n === "next" || n === "previous") {
		let t = i[n === "next" ? o + 1 : o - 1];
		t && (e.preventDefault(), e.stopPropagation(), t.focus());
		return;
	}
	let s = a?.querySelector(gt[n]);
	a && s && (e.preventDefault(), s.click());
}
function vt(e) {
	let t, n = (t) => e.querySelector(`[data-inbox-item][data-inbox-id="${CSS.escape(t)}"]`), r = () => Array.from(e.querySelectorAll("[data-inbox-item]"), (e) => e.dataset.inboxId ?? ""), i = () => {
		let n = document.activeElement, i = n instanceof HTMLElement && e.contains(n) ? n.closest("[data-inbox-item]")?.dataset.inboxId : void 0;
		t = i === void 0 ? void 0 : {
			id: i,
			order: r()
		};
	}, a = (n) => {
		let r = n.target;
		n.relatedTarget instanceof Node && e.contains(n.relatedTarget) || queueMicrotask(() => {
			r.isConnected && !e.contains(document.activeElement) && (t = void 0);
		});
	}, o = typeof MutationObserver == "function" ? new MutationObserver(() => {
		let r = document.activeElement;
		if (t && (r === null || r === document.body)) {
			let { id: r, order: i } = t, a = i.indexOf(r), o = [
				r,
				...i.slice(a + 1),
				...i.slice(0, a).reverse()
			].map(n).find((e) => e !== null);
			(o ?? e).focus({ preventScroll: o === void 0 });
		}
		i();
	}) : void 0;
	return e.addEventListener("focusin", i), e.addEventListener("focusout", a), o?.observe(e, {
		childList: !0,
		subtree: !0
	}), () => {
		e.removeEventListener("focusin", i), e.removeEventListener("focusout", a), o?.disconnect();
	};
}
function yt(e, t) {
	let n = (e.target instanceof Element ? e.target : null)?.closest("[data-inbox-link], [data-inbox-action]"), r = n?.closest("[data-inbox-item]")?.dataset.inboxId, i = r === void 0 ? void 0 : t.find((e) => e.id === r);
	if (!n || !i) return;
	if (!n.hasAttribute("data-inbox-action")) return { item: i };
	let a = n.getAttribute("data-inbox-action"), o = a ? i.actions[Number(a)] : void 0;
	return o ? {
		item: i,
		action: o
	} : void 0;
}
function bt(e, t, { scroller: n, listed: r }) {
	let i = [], a = (e) => {
		i = e, t(e);
	}, o = n ?? window, s = () => n ? n.scrollTop > 0 : e.getBoundingClientRect().top < 0, c = B.onArrival((t) => {
		let n = e.querySelector(`[data-inbox-id="${CSS.escape(t.id)}"]`) !== null;
		s() && r(t.id) && !n && !i.includes(t.id) && a([...i, t.id]);
	}), l = B.subscribe(() => {
		let e = i.filter(r);
		e.length < i.length && a(e);
	}), u = () => {
		!s() && i.length > 0 && a([]);
	};
	return o.addEventListener("scroll", u, { passive: !0 }), {
		reveal() {
			n ? n.scrollTop = 0 : window.scrollBy({ top: e.getBoundingClientRect().top }), a([]), requestAnimationFrame(() => e.querySelector("[data-inbox-item]")?.focus({ preventScroll: !0 }));
		},
		release() {
			n && (n.scrollTop = 0), i.length > 0 && a([]);
		},
		destroy() {
			c(), l(), o.removeEventListener("scroll", u);
		}
	};
}
var xt = 1e3, St = 250;
function Ct(e, t, n = e) {
	if (typeof IntersectionObserver != "function" || typeof MutationObserver != "function") return () => {};
	let r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = [], o, s = () => {
		o = void 0;
		let e = a, n = t().filter((t) => e.includes(t.id));
		a = [], n.length > 0 && B.batch("seen", n);
	}, c = (e) => {
		clearTimeout(r.get(e)), r.delete(e);
	}, l = (e) => {
		r.delete(e);
		let t = e.dataset.inboxId;
		t !== void 0 && e.dataset.seen === "false" && e.isConnected && (u.unobserve(e), i.delete(e), a.push(t), o ??= setTimeout(s, St));
	}, u = new IntersectionObserver((e) => {
		for (let t of e) {
			let e = t.target, n = t.rootBounds !== null && t.intersectionRect.height >= t.rootBounds.height / 2;
			t.isIntersecting && (t.intersectionRatio >= .5 || n) ? r.set(e, r.get(e) ?? setTimeout(() => l(e), xt)) : c(e);
		}
	}, {
		root: n,
		threshold: [
			0,
			.5,
			1
		]
	}), d = () => {
		for (let e of i) e.isConnected && e.dataset.seen === "false" || (u.unobserve(e), i.delete(e), c(e));
		for (let t of e.querySelectorAll("[data-inbox-item][data-seen=\"false\"]")) i.has(t) || (i.add(t), u.observe(t));
	}, f = new MutationObserver(d);
	return f.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["data-seen"]
	}), d(), () => {
		f.disconnect(), u.disconnect(), r.forEach((e) => clearTimeout(e)), o !== void 0 && (clearTimeout(o), s());
	};
}
function wt(e, t, n) {
	if (typeof IntersectionObserver != "function") return () => {};
	let r = new IntersectionObserver((e) => {
		e.some((e) => e.isIntersecting) && n();
	}, {
		root: t,
		rootMargin: "0px 0px 160px 0px"
	});
	return r.observe(e), () => r.disconnect();
}
// src/inbox/helpers.ts
var Tt = (e) => `inbox_${e.replace(/[A-Z]/g, (e) => `_${e.toLowerCase()}`)}`;
function Et(e, t, n = {}) {
	let r = Ge(e, t);
	return r === void 0 ? ue(Tt(t), n) : Ke(r, n);
}
function Dt(e, t, n) {
	let r = new Intl.NumberFormat(n);
	return e > t ? `${r.format(t)}+` : r.format(e);
}
function Ot(e, t, n, r, i = !1) {
	let a = t > 0 ? e("bellNew", {
		count: Dt(t, n, r),
		number: t
	}) : e("bell");
	return i ? e("bellPaused", { label: a }) : a;
}
function kt(e) {
	return e.trim().split(/\s+/).slice(0, 2).map((e) => Array.from(e)[0]?.toLocaleUpperCase() ?? "").join("");
}
function At(e, t) {
	let [n, r] = t.actors;
	if (!(t.actorCount < 2 || !n?.name)) return t.actorCount > 2 ? e("actorsAndOthers", {
		name: n.name,
		count: t.actorCount - 1
	}) : r?.name ? e("actorsAndOther", {
		name: n.name,
		other: r.name
	}) : void 0;
}
function jt(e, t, n) {
	let r = new Date(e), i = new Date(t).toDateString() === r.toDateString();
	return r.toLocaleString(n, i ? {
		hour: "numeric",
		minute: "2-digit"
	} : {
		weekday: "short",
		hour: "numeric",
		minute: "2-digit"
	});
}
var Mt = {
	all: "empty",
	unread: "emptyUnread",
	snoozed: "emptySnoozed",
	archived: "emptyArchived"
}, Nt = (e) => Object.hasOwn(Mt, e);
function Pt(e) {
	return [...Object.keys(Mt), ...Object.keys(e.tabs)].filter((t) => (t !== "snoozed" || e.allowedActions.includes("snooze")) && (t !== "archived" || e.allowedActions.includes("archive")));
}
function Ft(e, t, n) {
	return Nt(e) ? t(e) : Ge(n, e)?.label ?? e;
}
var It = (e, t) => t(Nt(e) ? Mt[e] : "empty");
function Lt(e, t) {
	return e === "idle" || e === "loading" && t === 0 ? "loading" : e === "error" ? "error" : t === 0 ? "empty" : "items";
}
var Rt = (e, t) => t === null ? e.counts.unread : Ge(e.categoryCounts, t) ?? 0;
function zt(e, t, n, r) {
	let i = (e) => {
		let t = e % 60 == 0 ? "hour" : "minute";
		return new Intl.NumberFormat(r, {
			style: "unit",
			unit: t,
			unitDisplay: "long"
		}).format(t === "hour" ? e / 60 : e);
	};
	return e.filter((e) => e === "tomorrow" || Number.isFinite(e) && e > 0).map((e) => ({
		preset: e,
		label: e === "tomorrow" ? t("pauseTomorrow") : t("pauseFor", {
			duration: i(e),
			minutes: e
		}),
		time: te(W(e, new Date(n)), n, r)
	}));
}
function Bt(e, t) {
	let n = [{
		action: "read",
		icon: "read",
		label: "readSelected"
	}, {
		action: "unread",
		icon: "unread",
		label: "unreadSelected"
	}];
	return t.includes("snooze") && e !== "archived" && n.push(e === "snoozed" ? {
		action: "unsnooze",
		icon: "unsnooze",
		label: "unsnoozeSelected"
	} : {
		action: "snooze",
		icon: "snooze",
		label: "snoozeSelected"
	}), t.includes("archive") && n.push(e === "archived" ? {
		action: "unarchive",
		icon: "unarchive",
		label: "unarchiveSelected"
	} : {
		action: "archive",
		icon: "archive",
		label: "archiveSelected"
	}), t.includes("delete") && n.push({
		action: "delete",
		icon: "delete",
		label: "deleteSelected"
	}), n;
}
function Vt(e, t, n, r) {
	let i = new URL(e, "http://localhost"), a = i.searchParams;
	return a.delete("filter"), a.delete("category"), r !== void 0 && a.delete(r), t !== "all" && a.set("filter", t), n !== null && a.set("category", n), `${i.pathname}${i.search}`;
}
function Ht(e, t, n, r) {
	let i = new URL(e, "http://localhost").searchParams, a = i.get("filter");
	return {
		filter: n ?? (a !== null && Pt(t).includes(a) ? a : "all"),
		category: r === void 0 ? i.get("category") || null : r
	};
}
var Ut = (e) => typeof e == "object" && !!e && !Array.isArray(e), $ = (e) => typeof e == "string" ? e : null, Wt = [
	"get",
	"post",
	"put",
	"patch",
	"delete"
];
function Gt(e) {
	return Array.isArray(e) ? e.flatMap((e) => {
		if (!Ut(e) || typeof e.label != "string") return [];
		let t = Q(e.href);
		return t === void 0 && typeof e.event != "string" ? [] : [{
			label: e.label,
			href: t,
			method: Wt.includes(e.method) ? e.method : void 0,
			data: Ut(e.data) ? e.data : void 0,
			visit: Ut(e.visit) ? e.visit : void 0,
			external: e.external === !0 || void 0,
			newTab: e.newTab === !0 || void 0,
			event: typeof e.event == "string" ? e.event : void 0,
			payload: e.payload,
			keepOpen: e.keepOpen === !0 || void 0,
			altText: typeof e.altText == "string" ? e.altText : void 0,
			result: typeof e.result == "string" ? e.result : void 0
		}];
	}) : [];
}
var Kt = (e) => Ut(e) ? {
	name: $(e.name) ?? void 0,
	avatar: Q(e.avatar)
} : null;
function qt(e) {
	if (!Ut(e) || typeof e.id != "string" || typeof e.title != "string" || typeof e.createdAt != "string") return;
	let t = Kt(e.actor), n = (Array.isArray(e.actors) ? e.actors.map(Kt) : [t]).filter((e) => e !== null);
	return {
		id: e.id,
		type: $(e.type) ?? "",
		title: e.title,
		body: $(e.body),
		icon: $(e.icon),
		image: Q(e.image) ?? null,
		url: Q(e.url) ?? null,
		actions: Gt(e.actions),
		actor: t,
		actors: n,
		actorCount: typeof e.actorCount == "number" ? e.actorCount : n.length,
		total: typeof e.total == "number" ? e.total : 1,
		category: $(e.category),
		group: $(e.group),
		toast: typeof e.toast == "string" ? e.toast : null,
		data: Ut(e.data) ? e.data : {},
		readAt: $(e.readAt),
		seenAt: $(e.seenAt),
		archivedAt: $(e.archivedAt),
		snoozedUntil: $(e.snoozedUntil),
		result: $(e.result),
		muted: e.muted === !0,
		...e.quiet === !0 ? { quiet: !0 } : {},
		createdAt: e.createdAt,
		revision: typeof e.revision == "number" ? e.revision : null,
		announcement: e.announcement === !0,
		expiresAt: $(e.expiresAt)
	};
}
var Jt = (e) => Date.parse(e);
function Yt(e, t) {
	return Jt(e.createdAt) === Jt(t.createdAt) ? e.total === t.total ? (e.revision ?? 0) > (t.revision ?? 0) : e.total > t.total : Jt(e.createdAt) > Jt(t.createdAt);
}
function Xt(e, t, n) {
	let r = new Map(e.map((e) => [e.id, e])), i = B.getSnapshot().arrived.filter((e) => {
		let t = r.get(e.id);
		return t === void 0 || Yt(e, t);
	}), a = new Set(i.map((e) => e.id));
	return [...i, ...e.filter((e) => !a.has(e.id))].map((e) => B.apply(e)).filter((e) => B.belongs(e, t, n));
}
function Zt(e) {
	return e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
// src/inbox/InboxHeader.vue?vue&type=script&setup=true&lang.ts
var Qt = {
	key: 0,
	style: {
		display: "flex",
		"align-items": "center",
		gap: "4px",
		padding: "8px 8px 4px 16px",
		"min-height": "48px"
	}
}, $t = ["id"], en = {
	key: 1,
	style: { flex: "1" }
}, tn = { style: {
	"font-size": "0.8125rem",
	"margin-inline-start": "16px",
	opacity: "var(--v-medium-emphasis-opacity)"
} }, nn = { "aria-live": "polite" }, rn = ["aria-label"], an = {
	key: 0,
	style: {
		"margin-inline-start": "6px",
		opacity: "0.8"
	}
}, on = /* @__PURE__ */ u({
	__name: "InboxHeader",
	props: {
		component: {},
		state: {},
		filter: {},
		category: {},
		items: {},
		labels: {},
		icons: {},
		iconResolver: {
			type: [Function, null],
			default: void 0
		},
		locale: { default: void 0 },
		maxCount: { default: 99 },
		now: {},
		panel: { default: void 0 },
		href: {
			type: Function,
			default: void 0
		}
	},
	setup(t) {
		let s = t, u = (e, t) => Et(s.labels, e, t), f = (e, t) => rt(e, {
			component: s.component,
			part: t
		}, s.icons, s.iconResolver), m = n(() => Pt(s.state)), g = n(() => m.value.map((e) => ({
			filter: e,
			label: Ft(e, u, s.state.tabs),
			selected: s.filter === e,
			count: e === "unread" ? s.state.counts.unread : null
		}))), _ = n(() => Object.entries(s.state.categoryFilter)), v = n(() => Rt(s.state, s.category)), b = n(() => s.filter === "all" && s.state.allowedActions.includes("archive")), x = n(() => s.filter === "all" || s.filter === "unread"), w = n(() => b.value || s.state.canPause), O = n(() => zt(s.state.pausePresets, u, s.now, s.locale));
		function k() {
			v.value > 0 && B.markAllAsRead({ category: s.category });
		}
		function A() {
			s.items.length > 0 && B.archiveAll({ category: s.category });
		}
		let j = (e) => void B.pause(W(e.preset)), M = T(!1);
		function P(e) {
			M.value = !1, e();
		}
		let F = () => void B.resume();
		function I(e, t, n) {
			s.href ? n instanceof MouseEvent && Zt(n) || (n?.preventDefault(), Ue.visit(s.href(e, t))) : B.load(e, t);
		}
		let L = n(() => ({
			...s.panel && {
				titleId: s.panel.titleId,
				title: s.panel.title,
				close: s.panel.close
			},
			filter: s.filter,
			category: s.category,
			unread: v.value,
			markAllAsRead: k,
			canArchiveAll: b.value,
			archiveAll: A,
			allowedActions: s.state.allowedActions,
			canPause: s.state.canPause,
			pausedUntil: s.state.pausedUntil,
			pauseOptions: O.value,
			pause: j,
			resume: F
		}));
		return (n, s) => (y(), a(e, null, [
			C(n.$slots, "header", h(d(L.value)), () => [t.panel || x.value || w.value ? (y(), a("div", Qt, [
				t.panel ? (y(), a("h2", {
					key: 0,
					id: t.panel.titleId,
					style: {
						flex: "1",
						margin: "0",
						"font-size": "1.125rem",
						"font-weight": "500",
						"line-height": "1.5"
					}
				}, E(t.panel.title), 9, $t)) : (y(), a("span", en)),
				x.value ? (y(), r(D(X), {
					key: 2,
					variant: "text",
					size: "small",
					disabled: v.value === 0,
					"data-inbox-read-all": "",
					onClick: k
				}, {
					default: N(() => [c(E(u("markAllAsRead")), 1)]),
					_: 1
				}, 8, ["disabled"])) : i("", !0),
				w.value ? (y(), r(D(Ae), {
					key: 3,
					modelValue: M.value,
					"onUpdate:modelValue": s[1] ||= (e) => M.value = e,
					"close-on-content-click": !1,
					location: "bottom end"
				}, {
					activator: N(({ props: e }) => [l(D(X), p(e, {
						"aria-label": u("moreActions"),
						icon: "",
						variant: "text",
						size: "small",
						"data-inbox-menu-button": ""
					}), {
						default: N(() => [l(D(Z), { icon: f("more", "more-actions") }, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: u("moreActions")
						}, null, 8, ["text"])]),
						_: 1
					}, 16, ["aria-label"])]),
					default: N(() => [l(D(De), {
						density: "compact",
						"aria-label": u("moreActions"),
						"data-inbox-menu": ""
					}, {
						default: N(() => [
							b.value ? (y(), r(D(Oe), {
								key: 0,
								title: u("archiveAll"),
								"prepend-icon": f("archive", "archive-all"),
								disabled: t.items.length === 0,
								"data-inbox-archive-all": "",
								onClick: s[0] ||= (e) => P(A)
							}, null, 8, [
								"title",
								"prepend-icon",
								"disabled"
							])) : i("", !0),
							b.value && t.state.canPause ? (y(), r(D(Te), { key: 1 })) : i("", !0),
							t.state.canPause ? (y(), a(e, { key: 2 }, [l(D(ke), null, {
								default: N(() => [l(D(Z), {
									icon: f("pause", "pause"),
									size: "18",
									start: ""
								}, null, 8, ["icon"]), c(" " + E(u("pause")), 1)]),
								_: 1
							}), (y(!0), a(e, null, S(O.value, (e) => (y(), r(D(Oe), {
								key: e.label,
								title: e.label,
								"data-inbox-pause-option": "",
								onClick: (t) => P(() => j(e))
							}, {
								append: N(() => [o("span", tn, E(e.time), 1)]),
								_: 2
							}, 1032, ["title", "onClick"]))), 128))], 64)) : i("", !0)
						]),
						_: 1
					}, 8, ["aria-label"])]),
					_: 1
				}, 8, ["modelValue"])) : i("", !0)
			])) : i("", !0)]),
			o("div", nn, [t.state.pausedUntil === null ? i("", !0) : (y(), r(D(ye), {
				key: 0,
				icon: f("paused", "paused"),
				text: u("pausedUntil", { time: D(te)(t.state.pausedUntil, t.now, t.locale) }),
				variant: "tonal",
				density: "compact",
				rounded: "0",
				"data-inbox-paused": ""
			}, {
				append: N(() => [l(D(X), {
					variant: "text",
					size: "small",
					"data-inbox-resume": "",
					onClick: F
				}, {
					default: N(() => [c(E(u("resume")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["icon", "text"]))]),
			m.value.length > 1 ? (y(), r(D(ze), {
				key: 0,
				"model-value": t.filter,
				"aria-labelledby": t.panel?.titleId,
				density: "compact",
				color: "primary",
				"show-arrows": "",
				style: { flex: "none" }
			}, {
				default: N(() => [(y(!0), a(e, null, S(g.value, (e) => (y(), r(D(Le), {
					key: e.filter,
					value: e.filter,
					href: t.href?.(e.filter, t.category),
					"aria-controls": t.panel?.listId,
					"aria-current": t.href && e.selected ? "page" : void 0,
					"data-inbox-tab": e.filter,
					size: "small",
					"min-width": "0",
					onClick: (n) => I(e.filter, t.category, n)
				}, {
					default: N(() => [C(n.$slots, "tab", p({ ref_for: !0 }, e), () => [c(E(e.label) + " ", 1), e.count !== null && e.count > 0 ? (y(), r(D(xe), {
						key: 0,
						content: D(Dt)(e.count, t.maxCount, t.locale),
						color: "primary",
						inline: ""
					}, null, 8, ["content"])) : i("", !0)])]),
					_: 2
				}, 1032, [
					"value",
					"href",
					"aria-controls",
					"aria-current",
					"data-inbox-tab",
					"onClick"
				]))), 128))]),
				_: 3
			}, 8, ["model-value", "aria-labelledby"])) : i("", !0),
			m.value.length > 1 ? (y(), r(D(Te), { key: 1 })) : i("", !0),
			_.value.length > 0 ? (y(), a("div", {
				key: 2,
				role: "group",
				"aria-label": u("categories"),
				style: {
					display: "flex",
					"flex-wrap": "wrap",
					gap: "6px",
					padding: "8px 16px",
					flex: "none"
				}
			}, [(y(!0), a(e, null, S([[null, u("allCategories")], ..._.value], ([e, n]) => (y(), r(D(we), {
				key: e ?? "",
				href: t.href?.(t.filter, e),
				variant: t.category === e ? "flat" : "tonal",
				color: t.category === e ? "primary" : void 0,
				role: t.href ? void 0 : "button",
				"aria-pressed": t.href ? void 0 : t.category === e ? "true" : "false",
				"aria-current": t.href && t.category === e ? "page" : void 0,
				"data-inbox-category": e ?? "",
				size: "small",
				link: "",
				onClick: (n) => I(t.filter, e, n)
			}, {
				default: N(() => [c(E(n) + " ", 1), e !== null && t.state.categoryCounts[e] ? (y(), a("span", an, E(D(Dt)(t.state.categoryCounts[e], t.maxCount, t.locale)), 1)) : i("", !0)]),
				_: 2
			}, 1032, [
				"href",
				"variant",
				"color",
				"role",
				"aria-pressed",
				"aria-current",
				"data-inbox-category",
				"onClick"
			]))), 128))], 8, rn)) : i("", !0)
		], 64));
	}
}), sn = [
	"data-read",
	"data-archived",
	"data-selected"
], cn = {
	key: 2,
	style: {
		"font-size": "0.8125rem",
		"font-weight": "500"
	}
}, ln = { style: {
	flex: "1",
	"min-width": "0"
} }, un = ["href"], dn = {
	"aria-hidden": "true",
	style: { display: "inline-flex" }
}, fn = {
	key: 5,
	style: {
		display: "flex",
		"flex-wrap": "wrap",
		gap: "8px",
		"margin-top": "8px"
	}
}, pn = { style: {
	display: "flex",
	"align-items": "center",
	gap: "2px",
	"margin-top": "2px",
	"min-height": "28px"
} }, mn = ["datetime", "title"], hn = /* @__PURE__ */ u({
	__name: "NotificationItem",
	props: {
		item: {},
		now: {},
		labels: { default: () => ({}) },
		icons: { default: () => ({}) },
		iconResolver: {
			type: [Function, null],
			default: void 0
		},
		locale: { default: void 0 },
		pendingAction: { default: void 0 },
		snooze: {
			type: Function,
			default: void 0
		},
		allowedActions: { default: () => [
			"snooze",
			"archive",
			"mute"
		] },
		selected: {
			type: Boolean,
			default: !1
		},
		onSelectedChange: {
			type: Function,
			default: void 0
		}
	},
	setup(t) {
		let s = t, u = (e, t) => Et(s.labels, e, t), d = (e) => ({
			component: "NotificationItem",
			part: e,
			item: s.item
		}), f = (e, t) => rt(e, d(t), s.icons, s.iconResolver), m = n(() => s.item.readAt === null), h = n(() => s.item.archivedAt !== null), _ = n(() => H(s.item, s.now)), v = (e) => s.allowedActions.includes(e), b = n(() => s.item.icon ? f(s.item.icon, "media") ?? s.item.icon : void 0), C = n(() => new Date(s.item.createdAt).toLocaleString(s.locale, {
			dateStyle: "medium",
			timeStyle: "short"
		})), w = n(() => At(u, s.item)), O = n(() => s.item.actors.slice(0, 3)), k = n(() => Q(s.item.url)), A = () => m.value ? B.markAsRead(s.item) : B.markAsUnread(s.item), j = () => h.value ? B.unarchive(s.item) : B.archive(s.item), P = () => s.item.muted ? B.unmute(s.item) : B.mute(s.item), F = (e) => u("itemControl", {
			action: u(e),
			title: s.item.title
		}), I = T(!1), L = T([]), R = x();
		function z(e) {
			if (e) {
				let e = /* @__PURE__ */ new Date();
				L.value = s.snooze ? s.snooze(e) : se(s.labels, e);
			}
			I.value = e;
		}
		function ee() {
			(R.value?.$el)?.querySelector("[data-inbox-snooze-option]")?.focus();
		}
		M(() => v("snooze") && !h.value && !_.value, (e) => {
			e || (I.value = !1);
		});
		function V(e) {
			I.value = !1, B.snooze(s.item, e);
		}
		let U = { opacity: "var(--v-medium-emphasis-opacity)" }, W = {
			display: "flex",
			alignItems: "center",
			gap: "4px",
			fontSize: "0.8125rem",
			marginTop: "4px",
			...U
		};
		return (n, s) => (y(), a("div", {
			"data-read": String(!m.value),
			"data-archived": String(h.value),
			"data-selected": t.onSelectedChange ? String(t.selected) : void 0,
			style: {
				display: "flex",
				"align-items": "flex-start",
				gap: "12px",
				width: "100%"
			}
		}, [
			t.onSelectedChange ? (y(), r(D(Ce), {
				key: 0,
				"model-value": t.selected,
				"aria-label": u("select", { title: t.item.title }),
				density: "compact",
				"aria-keyshortcuts": "X",
				"data-inbox-select": "",
				style: {
					flex: "none",
					"margin-inline-start": "-4px"
				},
				"onUpdate:modelValue": s[0] ||= (e) => t.onSelectedChange(!!e)
			}, null, 8, ["model-value", "aria-label"])) : i("", !0),
			l(D(xe), {
				"model-value": m.value,
				dot: "",
				color: "primary",
				location: "top start",
				"aria-hidden": "true",
				style: { flex: "none" }
			}, {
				default: N(() => [l(D(be), {
					size: "36",
					color: "surface-variant",
					variant: "tonal",
					"aria-hidden": "true"
				}, {
					default: N(() => [D(Q)(t.item.actor?.avatar) ? (y(), r(D(Ee), {
						key: 0,
						src: D(Q)(t.item.actor?.avatar),
						alt: ""
					}, null, 8, ["src"])) : b.value ? (y(), r(D(Z), {
						key: 1,
						icon: b.value,
						size: "20"
					}, null, 8, ["icon"])) : t.item.actor?.name ? (y(), a("span", cn, E(D(kt)(t.item.actor.name)), 1)) : (y(), r(D(Z), {
						key: 3,
						icon: f(t.item.announcement ? "announcement" : "notification", "media"),
						size: "20"
					}, null, 8, ["icon"]))]),
					_: 1
				})]),
				_: 1
			}, 8, ["model-value"]),
			o("div", ln, [
				o("div", { style: g({
					fontSize: "0.875rem",
					lineHeight: 1.4,
					fontWeight: m.value ? 600 : 400,
					overflowWrap: "anywhere"
				}) }, [
					m.value ? (y(), a("span", {
						key: 0,
						style: g(D(et))
					}, E(u("unreadState")) + ": ", 5)) : i("", !0),
					t.item.announcement ? (y(), a("span", {
						key: 1,
						style: g(D(et))
					}, E(u("announcement")) + ": ", 5)) : i("", !0),
					k.value ? (y(), a("a", {
						key: 2,
						href: k.value,
						"data-inbox-link": "",
						style: {
							color: "inherit",
							"text-decoration": "none"
						},
						onClick: s[1] ||= (e) => D(B).open(t.item, e)
					}, E(t.item.title), 9, un)) : (y(), a(e, { key: 3 }, [c(E(t.item.title), 1)], 64))
				], 4),
				t.item.body ? (y(), a("div", {
					key: 0,
					"data-inbox-body": "",
					style: g({
						fontSize: "0.8125rem",
						lineHeight: 1.4,
						marginTop: "2px",
						overflowWrap: "anywhere",
						...U
					})
				}, E(t.item.body), 5)) : i("", !0),
				D(Q)(t.item.image) ? (y(), r(D(Ee), {
					key: 1,
					src: D(Q)(t.item.image),
					alt: "",
					"max-height": "160",
					rounded: "",
					style: { "margin-top": "8px" }
				}, null, 8, ["src"])) : i("", !0),
				w.value ? (y(), a("div", {
					key: 2,
					"data-inbox-actors": "",
					style: W
				}, [o("span", dn, [(y(!0), a(e, null, S(O.value, (t, n) => (y(), r(D(be), {
					key: n,
					size: "20",
					color: "surface-variant",
					style: g({
						zIndex: O.value.length - n,
						marginInlineStart: n > 0 ? "-6px" : 0,
						fontSize: "0.625rem"
					})
				}, {
					default: N(() => [D(Q)(t.avatar) ? (y(), r(D(Ee), {
						key: 0,
						src: D(Q)(t.avatar),
						alt: ""
					}, null, 8, ["src"])) : t.name ? (y(), a(e, { key: 1 }, [c(E(D(kt)(t.name)), 1)], 64)) : i("", !0)]),
					_: 2
				}, 1032, ["style"]))), 128))]), c(" " + E(w.value), 1)])) : i("", !0),
				t.item.muted ? (y(), a("div", {
					key: 3,
					"data-inbox-muted": "",
					style: W
				}, [l(D(Z), {
					icon: f("mute", "muted"),
					size: "14"
				}, null, 8, ["icon"]), c(" " + E(u("muted")), 1)])) : i("", !0),
				t.item.result === null ? t.item.actions.length > 0 ? (y(), a("div", fn, [(y(!0), a(e, null, S(t.item.actions, (e, n) => (y(), r(D(X), {
					key: n,
					href: D(Ye)(e),
					target: e.newTab ? "_blank" : void 0,
					rel: e.newTab ? "noopener noreferrer" : void 0,
					loading: t.pendingAction === n,
					readonly: t.pendingAction !== void 0,
					"aria-disabled": t.pendingAction !== void 0 || void 0,
					variant: n === 0 ? "tonal" : "text",
					size: "small",
					"data-inbox-action": n,
					onClick: (e) => D(B).runAction(t.item, n, e)
				}, {
					default: N(() => [c(E(e.label), 1)]),
					_: 2
				}, 1032, [
					"href",
					"target",
					"rel",
					"loading",
					"readonly",
					"aria-disabled",
					"variant",
					"data-inbox-action",
					"onClick"
				]))), 128))])) : i("", !0) : (y(), a("div", {
					key: 4,
					"data-inbox-result": "",
					style: g({
						...W,
						opacity: 1
					})
				}, [l(D(Z), {
					icon: f("result", "result"),
					size: "16",
					color: "success"
				}, null, 8, ["icon"]), c(" " + E(t.item.result), 1)], 4)),
				o("div", pn, [
					_.value && t.item.snoozedUntil ? (y(), a("span", {
						key: 0,
						"data-inbox-snoozed-until": "",
						"data-allow-mismatch": "",
						style: g({
							...W,
							marginTop: 0,
							flex: 1
						})
					}, [l(D(Z), {
						icon: f("snooze", "snoozed-until"),
						size: "14"
					}, null, 8, ["icon"]), c(" " + E(u("snoozedUntil", { time: D(jt)(t.item.snoozedUntil, t.now, t.locale) })), 1)], 4)) : (y(), a("time", {
						key: 1,
						datetime: t.item.createdAt,
						title: C.value,
						"data-allow-mismatch": "",
						style: g({
							...W,
							marginTop: 0,
							flex: 1
						})
					}, E(D(ne)(t.item.createdAt, t.now, t.locale)), 13, mn)),
					l(D(X), {
						icon: "",
						"aria-label": F(m.value ? "markAsRead" : "markAsUnread"),
						"aria-keyshortcuts": "U",
						variant: "text",
						size: "x-small",
						"data-inbox-toggle-read": "",
						onClick: A
					}, {
						default: N(() => [l(D(Z), {
							icon: f(m.value ? "read" : "unread", "toggle-read"),
							size: "18"
						}, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: `${u(m.value ? "markAsRead" : "markAsUnread")} (U)`
						}, null, 8, ["text"])]),
						_: 1
					}, 8, ["aria-label"]),
					v("snooze") && !h.value ? (y(), a(e, { key: 2 }, [_.value ? (y(), r(D(X), {
						key: 0,
						"aria-label": F("unsnooze"),
						"aria-keyshortcuts": "H",
						icon: "",
						variant: "text",
						size: "x-small",
						"data-inbox-snooze": "",
						onClick: s[2] ||= (e) => D(B).unsnooze(t.item)
					}, {
						default: N(() => [l(D(Z), {
							icon: f("unsnooze", "snooze"),
							size: "18"
						}, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: `${u("unsnooze")} (H)`
						}, null, 8, ["text"])]),
						_: 1
					}, 8, ["aria-label"])) : (y(), r(D(Ae), {
						key: 1,
						"model-value": I.value,
						"close-on-content-click": !1,
						location: "bottom end",
						"onUpdate:modelValue": z,
						onAfterEnter: ee
					}, {
						activator: N(({ props: e }) => [l(D(X), p(e, {
							"aria-label": F("snooze"),
							"aria-keyshortcuts": "H",
							icon: "",
							variant: "text",
							size: "x-small",
							"data-inbox-snooze": ""
						}), {
							default: N(() => [l(D(Z), {
								icon: f("snooze", "snooze"),
								size: "18"
							}, null, 8, ["icon"]), l(D(Ve), {
								activator: "parent",
								location: "top",
								text: `${u("snooze")} (H)`
							}, null, 8, ["text"])]),
							_: 1
						}, 16, ["aria-label"])]),
						default: N(() => [l(D(De), {
							ref_key: "optionList",
							ref: R,
							density: "compact",
							"aria-label": u("snoozeUntil"),
							"data-inbox-snooze-options": ""
						}, {
							default: N(() => [(y(!0), a(e, null, S(L.value, (e) => (y(), r(D(Oe), {
								key: e.label,
								title: e.label,
								"data-inbox-snooze-option": "",
								onClick: (t) => V(e.until)
							}, {
								append: N(() => [o("span", { style: g({
									fontSize: "0.8125rem",
									marginInlineStart: "16px",
									...U
								}) }, E(D(jt)(e.until, t.now, t.locale)), 5)]),
								_: 2
							}, 1032, ["title", "onClick"]))), 128))]),
							_: 1
						}, 8, ["aria-label"])]),
						_: 1
					}, 8, ["model-value"]))], 64)) : i("", !0),
					t.item.group !== null && v("mute") ? (y(), r(D(X), {
						key: 3,
						"aria-label": F(t.item.muted ? "unmute" : "mute"),
						icon: "",
						variant: "text",
						size: "x-small",
						"data-inbox-mute": "",
						onClick: P
					}, {
						default: N(() => [l(D(Z), {
							icon: f(t.item.muted ? "unmute" : "mute", "mute"),
							size: "18"
						}, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: u(t.item.muted ? "unmute" : "mute")
						}, null, 8, ["text"])]),
						_: 1
					}, 8, ["aria-label"])) : i("", !0),
					v("archive") ? (y(), r(D(X), {
						key: 4,
						"aria-label": F(h.value ? "unarchive" : "archive"),
						"aria-keyshortcuts": "E",
						icon: "",
						variant: "text",
						size: "x-small",
						"data-inbox-toggle-archive": "",
						onClick: j
					}, {
						default: N(() => [l(D(Z), {
							icon: f(h.value ? "unarchive" : "archive", "archive"),
							size: "18"
						}, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: `${u(h.value ? "unarchive" : "archive")} (E)`
						}, null, 8, ["text"])]),
						_: 1
					}, 8, ["aria-label"])) : i("", !0),
					v("delete") ? (y(), r(D(X), {
						key: 5,
						"aria-label": F("delete"),
						icon: "",
						variant: "text",
						size: "x-small",
						"data-inbox-delete": "",
						onClick: s[3] ||= (e) => D(B).delete(t.item)
					}, {
						default: N(() => [l(D(Z), {
							icon: f("delete", "delete"),
							size: "18"
						}, null, 8, ["icon"]), l(D(Ve), {
							activator: "parent",
							location: "top",
							text: u("delete")
						}, null, 8, ["text"])]),
						_: 1
					}, 8, ["aria-label"])) : i("", !0)
				])
			])
		], 8, sn));
	}
}), gn = { style: { "padding-inline-start": "48px" } }, _n = ["id"], vn = /* @__PURE__ */ u({
	__name: "ItemGroup",
	props: {
		group: {},
		now: {},
		labels: {},
		icons: {},
		iconResolver: { type: [Function, null] },
		locale: {},
		pendingActions: {},
		snooze: { type: Function },
		allowedActions: {},
		selected: {},
		select: { type: Function }
	},
	setup(t) {
		let n = t, r = (e) => ({
			item: e,
			now: n.now,
			labels: n.labels,
			icons: n.icons,
			iconResolver: n.iconResolver,
			locale: n.locale,
			pendingAction: Object.hasOwn(n.pendingActions, e.id) ? n.pendingActions[e.id] : void 0,
			snooze: n.snooze,
			allowedActions: n.allowedActions,
			selected: n.selected?.includes(e.id) ?? !1,
			onSelectedChange: n.select ? (t) => n.select(e.id, t) : void 0
		}), s = (e, t = !1) => ({
			role: "listitem",
			tabindex: -1,
			"data-inbox-item": "",
			"data-inbox-id": e.id,
			"data-read": String(e.readAt !== null),
			"data-seen": String(e.seenAt !== null),
			"data-archived": String(e.archivedAt !== null),
			"data-announcement": e.announcement ? "true" : void 0,
			style: {
				padding: t ? "12px 0 0" : "12px 16px",
				marginTop: t ? "8px" : void 0,
				[t ? "borderTop" : "borderBottom"]: "thin solid rgba(var(--v-border-color), var(--v-border-opacity))",
				outlineOffset: "-2px",
				background: n.selected?.includes(e.id) ? "rgba(var(--v-theme-primary), var(--v-selected-opacity))" : void 0
			}
		}), u = T(!1), f = k();
		return M(() => n.group.others.length === 0, (e) => {
			e && (u.value = !1);
		}), (n, m) => (y(), a("div", p({ key: t.group.item.id }, s(t.group.item)), [C(n.$slots, "item", h(d(r(t.group.item))), () => [l(hn, h(d(r(t.group.item))), null, 16)]), t.group.others.length > 0 ? (y(), a(e, { key: 0 }, [o("div", gn, [l(D(X), {
			variant: "text",
			size: "small",
			"aria-expanded": u.value ? "true" : "false",
			"aria-controls": u.value ? D(f) : void 0,
			"data-inbox-group-toggle": "",
			onClick: m[0] ||= (e) => u.value = !u.value
		}, {
			default: N(() => [c(E(u.value ? D(Et)(t.labels, "showLess") : D(Et)(t.labels, "showMore", { count: t.group.others.length })), 1)]),
			_: 1
		}, 8, ["aria-expanded", "aria-controls"])]), u.value ? (y(), a("div", {
			key: 0,
			id: D(f),
			role: "list",
			style: { "padding-inline-start": "24px" }
		}, [(y(!0), a(e, null, S(t.group.others, (e) => (y(), a("div", p({ key: e.id }, { ref_for: !0 }, s(e, !0)), [C(n.$slots, "item", p({ ref_for: !0 }, r(e)), () => [l(hn, p({ ref_for: !0 }, r(e)), null, 16)])], 16))), 128))], 8, _n)) : i("", !0)], 64)) : i("", !0)], 16));
	}
}), yn = ["aria-label"], bn = {
	"aria-live": "polite",
	style: {
		flex: "1",
		"font-size": "0.875rem"
	}
}, xn = { style: {
	"font-size": "0.8125rem",
	"margin-inline-start": "16px",
	opacity: "var(--v-medium-emphasis-opacity)"
} }, Sn = /* @__PURE__ */ u({
	__name: "SelectionBar",
	props: /*@__PURE__*/ f({
		component: {},
		items: {},
		filter: {},
		allowedActions: {},
		now: {},
		labels: {},
		icons: {},
		iconResolver: { type: [Function, null] },
		locale: {},
		snooze: { type: Function }
	}, {
		selected: { required: !0 },
		selectedModifiers: {}
	}),
	emits: ["update:selected"],
	setup(t) {
		let s = t, c = A(t, "selected"), u = (e, t) => Et(s.labels, e, t), d = n(() => s.items.filter((e) => c.value.includes(e.id))), f = n(() => d.value.length === s.items.length), m = n(() => Bt(s.filter, s.allowedActions)), h = (e, t) => rt(e, {
			component: s.component,
			part: t ? "selection" : "clear-selection",
			action: t
		}, s.icons, s.iconResolver), g = T(!1), _ = T([]);
		function v(e) {
			if (e) {
				let e = /* @__PURE__ */ new Date();
				_.value = s.snooze ? s.snooze(e) : se(s.labels, e);
			}
			g.value = e;
		}
		M(() => d.value.length === 0, (e) => {
			e && (g.value = !1);
		});
		function b(e) {
			g.value = !1, x("snooze", e);
		}
		function x(e, t) {
			let n = d.value;
			c.value = [], B.batch(e, n, t);
		}
		return (n, s) => d.value.length > 0 ? (y(), a(e, { key: 0 }, [l(D(Te)), o("div", {
			role: "group",
			"aria-label": u("selection"),
			"data-inbox-selection": "",
			style: {
				display: "flex",
				"align-items": "center",
				gap: "4px",
				padding: "4px 12px"
			}
		}, [
			l(D(Ce), {
				"model-value": f.value,
				indeterminate: !f.value,
				"aria-label": u("selectAll"),
				density: "compact",
				"data-inbox-select-all": "",
				style: { flex: "none" },
				"onUpdate:modelValue": s[0] ||= (e) => c.value = f.value ? [] : t.items.map((e) => e.id)
			}, null, 8, [
				"model-value",
				"indeterminate",
				"aria-label"
			]),
			o("span", bn, E(u("selected", { count: d.value.length })), 1),
			(y(!0), a(e, null, S(m.value, (n) => (y(), a(e, { key: n.action }, [n.action === "snooze" ? (y(), r(D(Ae), {
				key: 0,
				"model-value": g.value,
				"close-on-content-click": !1,
				location: "top end",
				"onUpdate:modelValue": v
			}, {
				activator: N(({ props: e }) => [l(D(X), p({ ref_for: !0 }, e, {
					"aria-label": u(n.label),
					icon: "",
					variant: "text",
					size: "small",
					"data-inbox-batch": n.action
				}), {
					default: N(() => [l(D(Z), {
						icon: h(n.icon, n.action),
						size: "20"
					}, null, 8, ["icon"]), l(D(Ve), {
						activator: "parent",
						location: "top",
						text: u(n.label)
					}, null, 8, ["text"])]),
					_: 2
				}, 1040, ["aria-label", "data-inbox-batch"])]),
				default: N(() => [l(D(De), {
					density: "compact",
					"aria-label": u("snoozeUntil"),
					"data-inbox-batch-snooze-options": ""
				}, {
					default: N(() => [(y(!0), a(e, null, S(_.value, (e) => (y(), r(D(Oe), {
						key: e.label,
						title: e.label,
						"data-inbox-batch-snooze-option": "",
						onClick: (t) => b(e.until)
					}, {
						append: N(() => [o("span", xn, E(D(jt)(e.until, t.now, t.locale)), 1)]),
						_: 2
					}, 1032, ["title", "onClick"]))), 128))]),
					_: 1
				}, 8, ["aria-label"])]),
				_: 2
			}, 1032, ["model-value"])) : (y(), r(D(X), {
				key: 1,
				"aria-label": u(n.label),
				icon: "",
				variant: "text",
				size: "small",
				"data-inbox-batch": n.action,
				onClick: (e) => x(n.action)
			}, {
				default: N(() => [l(D(Z), {
					icon: h(n.icon, n.action),
					size: "20"
				}, null, 8, ["icon"]), l(D(Ve), {
					activator: "parent",
					location: "top",
					text: u(n.label)
				}, null, 8, ["text"])]),
				_: 2
			}, 1032, [
				"aria-label",
				"data-inbox-batch",
				"onClick"
			]))], 64))), 128)),
			l(D(X), {
				"aria-label": u("clearSelection"),
				icon: "",
				variant: "text",
				size: "small",
				"data-inbox-clear-selection": "",
				onClick: s[1] ||= (e) => c.value = []
			}, {
				default: N(() => [l(D(Z), {
					icon: h("dismiss"),
					size: "20"
				}, null, 8, ["icon"]), l(D(Ve), {
					activator: "parent",
					location: "top",
					text: u("clearSelection")
				}, null, 8, ["text"])]),
				_: 1
			}, 8, ["aria-label"])
		], 8, yn)], 64)) : i("", !0);
	}
});
// src/inbox/useInboxState.ts
function Cn() {
	fe();
	let e = T(B.getServerSnapshot()), t;
	return v(() => {
		t = B.subscribe(() => e.value = B.getSnapshot()), e.value = B.getSnapshot();
	}), _(() => t?.()), e;
}
// src/components/NotificationCenter.vue?vue&type=script&setup=true&lang.ts
var wn = [
	"id",
	"role",
	"aria-labelledby",
	"aria-busy"
], Tn = {
	"aria-live": "polite",
	style: {
		position: "sticky",
		top: "8px",
		"z-index": "1",
		height: "0",
		display: "flex",
		"justify-content": "center"
	}
}, En = {
	role: "alert",
	style: { margin: "0" }
}, Dn = { style: {
	margin: "0",
	opacity: "var(--v-medium-emphasis-opacity)"
} }, On = ["data-inbox-selecting"], kn = {
	role: "alert",
	style: { margin: "0" }
}, An = /* @__PURE__ */ u({
	inheritAttrs: !1,
	__name: "NotificationCenter",
	props: /*@__PURE__*/ f({
		labels: { default: () => ({}) },
		badge: { default: "count" },
		count: { default: "unseen" },
		maxCount: { default: 99 },
		href: { default: void 0 },
		icons: { default: () => ({}) },
		iconResolver: {
			type: [Function, null],
			default: void 0
		},
		locale: { default: void 0 },
		group: {
			type: Boolean,
			default: !0
		},
		snooze: {
			type: Function,
			default: void 0
		},
		location: { default: "bottom end" },
		width: { default: 420 },
		badgeColor: { default: "error" }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ f(["itemClick", "action"], ["update:open"]),
	setup(t, { emit: u }) {
		let f = t, m = A(t, "open"), b = u, w = k(), O = {
			panel: `${w}-panel`,
			title: `${w}-title`,
			list: `${w}-list`
		}, j = Cn(), P = pt(() => m.value), F = (e, t) => Et(f.labels, e, t), I = (e, t, n = {}) => rt(e, {
			component: "NotificationCenter",
			part: t,
			...n
		}, f.icons, f.iconResolver), L = n(() => j.value.pausedUntil !== null), z = n(() => j.value.counts[f.count]), ee = n(() => Dt(z.value, f.maxCount, f.locale)), V = n(() => Pt(j.value)), H = T([]), U = n(() => H.value.length > 0 ? j.value.items.filter((e) => !H.value.includes(e.id)) : j.value.items), W = n(() => {
			let e = Lt(j.value.status, U.value.length);
			return e === "empty" && j.value.hasMore ? "items" : e;
		}), G = n(() => R(U.value, f.group)), te = x(), K = n(() => te.value?.$el), q = x(), ne = x(), J, re, Y = { markAllAsSeen: !1 };
		function ie(e) {
			e ? (re = window.location.href, B.opened(V.value, {
				...Y,
				categories: Object.keys(j.value.categoryFilter)
			})) : B.closed(Y);
		}
		M(m, ie);
		let ae;
		v(() => {
			m.value && ie(!0), ae = Ue.on("navigate", () => {
				window.location.href !== re && (m.value = !1);
			});
		}), _(() => {
			ae?.(), m.value && B.closed(Y);
		}), mt(q, (e) => {
			let t = vt(K.value ?? e), n = Ct(e, () => B.getSnapshot().items);
			return J = bt(e, (e) => H.value = e, {
				scroller: e,
				listed: (e) => B.getSnapshot().items.some((t) => t.id === e)
			}), () => {
				t(), n(), J?.destroy(), J = void 0, H.value = [];
			};
		}), mt(ne, (e) => wt(e, q.value ?? null, () => void B.loadMore())), M(() => V.value.join(), () => {
			let e = V.value[0];
			m.value && e !== void 0 && !V.value.includes(j.value.filter) && B.load(e, j.value.category);
		});
		function oe() {
			K.value && !K.value.contains(document.activeElement) && K.value.focus({ preventScroll: !0 });
		}
		let se = () => void (m.value = !1), ce = T([]), le = n(() => U.value.some((e) => ce.value.includes(e.id)));
		M(() => `${j.value.filter}|${j.value.category}|${m.value}|${j.value.selectable}`, () => {
			ce.value = [], J?.release();
		});
		function ue(e, t) {
			let n = ce.value.filter((t) => t !== e);
			ce.value = t ? [...n, e] : n;
		}
		function de(e) {
			let t = yt(e, j.value.items);
			t?.action ? b("action", t.item, t.action, e) : t && b("itemClick", t.item, e);
		}
		function fe(e) {
			K.value && _t(e, K.value);
		}
		function pe(e) {
			f.href && !Zt(e) && (e.preventDefault(), Ue.visit(f.href));
		}
		let me = {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			gap: "12px",
			padding: "40px 16px",
			textAlign: "center"
		};
		return (t, n) => (y(), r(D(Ae), {
			modelValue: m.value,
			"onUpdate:modelValue": n[4] ||= (e) => m.value = e,
			"close-on-content-click": !1,
			location: f.location,
			offset: 8,
			"content-props": {
				id: O.panel,
				role: "dialog",
				"aria-labelledby": O.title,
				"data-inbox-panel": ""
			},
			onAfterEnter: oe
		}, {
			activator: N(({ props: n }) => [l(D(X), p({ icon: "" }, p(n, t.$attrs), {
				"aria-haspopup": "dialog",
				"aria-label": D(Ot)(F, z.value, f.maxCount, f.locale, L.value),
				"data-paused": L.value ? "true" : void 0,
				"data-inbox-bell": ""
			}), {
				default: N(() => [C(t.$slots, "trigger", {
					open: m.value,
					count: z.value,
					counts: D(j).counts
				}, () => [t.$slots.badge ? (y(), a(e, { key: 0 }, [l(D(Z), { icon: I(L.value ? "paused" : "bell", "bell") }, null, 8, ["icon"]), f.badge !== "none" && z.value > 0 ? C(t.$slots, "badge", {
					count: z.value,
					text: ee.value
				}, void 0, void 0, 0) : i("", !0)], 64)) : (y(), r(D(xe), {
					key: 1,
					"model-value": f.badge !== "none" && z.value > 0,
					content: f.badge === "count" ? ee.value : void 0,
					dot: f.badge === "dot",
					color: f.badgeColor,
					"aria-hidden": "true",
					"data-inbox-badge": ""
				}, {
					default: N(() => [l(D(Z), { icon: I(L.value ? "paused" : "bell", "bell") }, null, 8, ["icon"])]),
					_: 1
				}, 8, [
					"model-value",
					"content",
					"dot",
					"color"
				]))])]),
				_: 3
			}, 16, ["aria-label", "data-paused"])]),
			default: N(() => [l(D(Se), {
				ref_key: "card",
				ref: te,
				width: f.width,
				"max-width": "calc(100vw - 24px)",
				tabindex: "-1",
				link: !1,
				style: {
					display: "flex",
					"flex-direction": "column",
					"max-height": "min(640px, calc(100vh - 88px))",
					outline: "none"
				},
				onKeydown: fe,
				onClickCapture: de
			}, {
				default: N(() => [
					l(on, {
						component: "NotificationCenter",
						state: D(j),
						filter: D(j).filter,
						category: D(j).category,
						items: D(j).items,
						labels: f.labels,
						icons: f.icons,
						"icon-resolver": f.iconResolver,
						locale: f.locale,
						"max-count": f.maxCount,
						now: D(P),
						panel: {
							titleId: O.title,
							title: F("title"),
							close: se,
							listId: O.list
						}
					}, s({ _: 2 }, [t.$slots.header ? {
						name: "header",
						fn: N((e) => [C(t.$slots, "header", h(d(e)))]),
						key: "0"
					} : void 0, t.$slots.tab ? {
						name: "tab",
						fn: N((e) => [C(t.$slots, "tab", h(d(e)))]),
						key: "1"
					} : void 0]), 1032, [
						"state",
						"filter",
						"category",
						"items",
						"labels",
						"icons",
						"icon-resolver",
						"locale",
						"max-count",
						"now",
						"panel"
					]),
					o("div", {
						id: O.list,
						ref_key: "scroller",
						ref: q,
						role: V.value.length > 1 ? "tabpanel" : void 0,
						"aria-labelledby": V.value.length > 1 ? O.title : void 0,
						"aria-busy": D(j).status === "loading" || D(j).loadingMore || void 0,
						"data-inbox-scroller": "",
						style: {
							flex: "1 1 auto",
							"min-height": "160px",
							"overflow-y": "auto",
							"overscroll-behavior": "contain",
							position: "relative"
						}
					}, [o("div", Tn, [H.value.length > 0 ? (y(), r(D(X), {
						key: 0,
						color: "primary",
						size: "small",
						rounded: "pill",
						elevation: "4",
						"data-inbox-show-new": "",
						onClick: n[0] ||= (e) => D(J)?.reveal()
					}, {
						default: N(() => [c(E(F("showNew", { count: H.value.length })), 1)]),
						_: 1
					})) : i("", !0)]), W.value === "loading" ? (y(), a("div", {
						key: 0,
						role: "status",
						style: me
					}, [C(t.$slots, "loading", {}, () => [l(D(je), {
						indeterminate: "",
						size: "28",
						width: "3",
						"aria-hidden": "true"
					}), o("span", { style: g(D(et)) }, E(F("loading")), 5)])])) : W.value === "error" ? (y(), a("div", {
						key: 1,
						"data-inbox-error": "",
						style: me
					}, [C(t.$slots, "error", {
						more: !1,
						retry: () => void D(B).load()
					}, () => [o("p", En, E(F("error")), 1), l(D(X), {
						variant: "tonal",
						size: "small",
						"data-inbox-retry": "",
						onClick: n[1] ||= (e) => D(B).load()
					}, {
						default: N(() => [c(E(F("retry")), 1)]),
						_: 1
					})])])) : W.value === "empty" ? (y(), a("div", {
						key: 2,
						"data-inbox-empty": "",
						style: me
					}, [C(t.$slots, "empty", { filter: D(j).filter }, () => [l(D(Z), {
						icon: I("empty", "empty", { filter: D(j).filter }),
						size: "40",
						style: { opacity: "var(--v-disabled-opacity)" }
					}, null, 8, ["icon"]), o("p", Dn, E(D(It)(D(j).filter, F)), 1)])])) : (y(), a(e, { key: 3 }, [o("div", {
						role: "list",
						"data-inbox-selecting": le.value || void 0
					}, [(y(!0), a(e, null, S(G.value, (e) => (y(), r(vn, {
						key: e.key,
						group: e,
						now: D(P),
						labels: f.labels,
						icons: f.icons,
						"icon-resolver": f.iconResolver,
						locale: f.locale,
						"pending-actions": D(j).pendingActions,
						snooze: f.snooze,
						"allowed-actions": D(j).allowedActions,
						selected: D(j).selectable ? ce.value : void 0,
						select: D(j).selectable ? ue : void 0
					}, s({ _: 2 }, [t.$slots.item ? {
						name: "item",
						fn: N((e) => [C(t.$slots, "item", p({ ref_for: !0 }, e))]),
						key: "0"
					} : void 0]), 1032, [
						"group",
						"now",
						"labels",
						"icons",
						"icon-resolver",
						"locale",
						"pending-actions",
						"snooze",
						"allowed-actions",
						"selected",
						"select"
					]))), 128))], 8, On), D(j).hasMore && D(j).moreFailed ? (y(), a("div", {
						key: 0,
						"data-inbox-more-failed": "",
						style: g({
							...me,
							padding: "16px"
						})
					}, [C(t.$slots, "error", {
						more: !0,
						retry: () => void D(B).loadMore({ retry: !0 })
					}, () => [o("p", kn, E(F("error")), 1), l(D(X), {
						variant: "tonal",
						size: "small",
						"data-inbox-retry": "",
						onClick: n[2] ||= (e) => D(B).loadMore({ retry: !0 })
					}, {
						default: N(() => [c(E(F("retry")), 1)]),
						_: 1
					})])], 4)) : D(j).hasMore ? (y(), a("div", {
						ref_key: "sentinel",
						ref: ne,
						key: D(j).items.length,
						"aria-hidden": "true",
						style: {
							display: "flex",
							"justify-content": "center",
							"min-height": "1px",
							padding: "8px"
						}
					}, [D(j).loadingMore ? (y(), r(D(je), {
						key: 0,
						indeterminate: "",
						size: "20",
						width: "2"
					})) : i("", !0)])) : i("", !0)], 64))], 8, wn),
					l(Sn, {
						selected: ce.value,
						"onUpdate:selected": n[3] ||= (e) => ce.value = e,
						component: "NotificationCenter",
						items: U.value,
						filter: D(j).filter,
						"allowed-actions": D(j).allowedActions,
						now: D(P),
						labels: f.labels,
						icons: f.icons,
						"icon-resolver": f.iconResolver,
						locale: f.locale,
						snooze: f.snooze
					}, null, 8, [
						"selected",
						"items",
						"filter",
						"allowed-actions",
						"now",
						"labels",
						"icons",
						"icon-resolver",
						"locale",
						"snooze"
					]),
					t.$slots.footer || f.href ? (y(), a(e, { key: 0 }, [l(D(Te)), C(t.$slots, "footer", {
						href: f.href,
						close: se
					}, () => [l(D(X), {
						href: f.href,
						variant: "text",
						block: "",
						rounded: "0",
						"data-inbox-view-all": "",
						onClick: pe
					}, {
						default: N(() => [c(E(F("viewAll")), 1)]),
						_: 1
					}, 8, ["href"])])], 64)) : i("", !0)
				]),
				_: 3
			}, 8, ["width"])]),
			_: 3
		}, 8, [
			"modelValue",
			"location",
			"content-props"
		]));
	}
}), jn = {
	"aria-live": "polite",
	style: {
		position: "sticky",
		top: "72px",
		"z-index": "1",
		height: "0",
		display: "flex",
		"justify-content": "center"
	}
}, Mn = { style: {
	margin: "0",
	opacity: "var(--v-medium-emphasis-opacity)"
} }, Nn = {
	key: 1,
	style: {
		position: "sticky",
		bottom: "0",
		background: "rgb(var(--v-theme-surface))",
		"z-index": "1"
	}
}, Pn = /* @__PURE__ */ u({
	__name: "NotificationList",
	props: {
		data: {},
		filter: { default: void 0 },
		labels: { default: () => ({}) },
		icons: { default: () => ({}) },
		iconResolver: {
			type: [Function, null],
			default: void 0
		},
		locale: { default: void 0 },
		buffer: { default: 250 },
		manual: {
			type: Boolean,
			default: !1
		},
		preserveUrl: {
			type: Boolean,
			default: !1
		},
		category: { default: void 0 },
		group: {
			type: Boolean,
			default: !0
		},
		snooze: {
			type: Function,
			default: void 0
		},
		maxCount: { default: 99 }
	},
	emits: ["itemClick", "action"],
	setup(t, { emit: u }) {
		let f = t, m = u, _ = We(), b = Cn(), w = pt(), O = (e, t) => Et(f.labels, e, t), k = n(() => Ht(_.url, b.value, f.filter, f.category)), A = n(() => _.scrollProps?.[f.data]), j = n(() => {
			let e = _.props[f.data];
			return Array.isArray(e?.data) ? e.data.map(qt).filter((e) => e !== void 0) : [];
		}), P = () => Xt(j.value, k.value.filter, k.value.category), F = T([]), I = n(() => {
			b.value;
			let e = P();
			return F.value.length > 0 ? e.filter((e) => !F.value.includes(e.id)) : e;
		}), L = n(() => R(I.value, f.group)), z = n(() => !!A.value?.nextPage), ee = (e, t) => Vt(_.url, e, t, A.value?.pageName), V = T([]), H = n(() => I.value.some((e) => V.value.includes(e.id)));
		function U(e, t) {
			let n = V.value.filter((t) => t !== e);
			V.value = t ? [...n, e] : n;
		}
		let W = x(), G;
		M(() => `${k.value.filter}|${k.value.category}|${b.value.selectable}`, () => {
			V.value = [], G?.release();
		});
		function te(e) {
			let t = yt(e, I.value);
			t?.action ? m("action", t.item, t.action, e) : t && m("itemClick", t.item, e);
		}
		v(() => {
			B.remember(j.value), M(j, (e) => B.remember(e));
		}), mt(W, (e) => {
			let t = vt(e), n = Ct(e, () => I.value, null);
			return G = bt(e, (e) => F.value = e, { listed: (e) => P().some((t) => t.id === e) }), () => {
				t(), n(), G?.destroy(), G = void 0;
			};
		});
		let K = {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			gap: "12px",
			padding: "40px 16px",
			textAlign: "center"
		};
		return (t, n) => (y(), a("div", {
			ref_key: "root",
			ref: W,
			"data-inbox-list": "",
			tabindex: "-1",
			style: { outline: "none" },
			onKeydown: n[2] ||= (e) => D(_t)(e, W.value),
			onClickCapture: te
		}, [
			l(on, {
				component: "NotificationList",
				state: D(b),
				filter: k.value.filter,
				category: k.value.category,
				items: I.value,
				labels: f.labels,
				icons: f.icons,
				"icon-resolver": f.iconResolver,
				locale: f.locale,
				"max-count": f.maxCount,
				now: D(w),
				href: ee
			}, s({ _: 2 }, [t.$slots.header ? {
				name: "header",
				fn: N((e) => [C(t.$slots, "header", h(d(e)))]),
				key: "0"
			} : void 0, t.$slots.tab ? {
				name: "tab",
				fn: N((e) => [C(t.$slots, "tab", h(d(e)))]),
				key: "1"
			} : void 0]), 1032, [
				"state",
				"filter",
				"category",
				"items",
				"labels",
				"icons",
				"icon-resolver",
				"locale",
				"max-count",
				"now"
			]),
			o("div", jn, [F.value.length > 0 ? (y(), r(D(X), {
				key: 0,
				color: "primary",
				size: "small",
				rounded: "pill",
				elevation: "4",
				"data-inbox-show-new": "",
				onClick: n[0] ||= (e) => D(G)?.reveal()
			}, {
				default: N(() => [c(E(O("showNew", { count: F.value.length })), 1)]),
				_: 1
			})) : i("", !0)]),
			l(D(He), {
				data: f.data,
				buffer: f.buffer,
				manual: f.manual,
				"preserve-url": f.preserveUrl,
				as: "div",
				role: "list",
				hidden: I.value.length === 0 || void 0,
				"data-inbox-selecting": H.value || void 0
			}, s({
				loading: N(() => [o("div", {
					role: "status",
					style: g({
						...K,
						padding: "16px"
					})
				}, [l(D(je), {
					indeterminate: "",
					size: "24",
					width: "3",
					"aria-hidden": "true"
				}), o("span", { style: g(D(et)) }, E(O("loading")), 5)], 4)]),
				default: N(() => [(y(!0), a(e, null, S(L.value, (e) => (y(), r(vn, {
					key: e.key,
					group: e,
					now: D(w),
					labels: f.labels,
					icons: f.icons,
					"icon-resolver": f.iconResolver,
					locale: f.locale,
					"pending-actions": D(b).pendingActions,
					snooze: f.snooze,
					"allowed-actions": D(b).allowedActions,
					selected: D(b).selectable ? V.value : void 0,
					select: D(b).selectable ? U : void 0
				}, s({ _: 2 }, [t.$slots.item ? {
					name: "item",
					fn: N((e) => [C(t.$slots, "item", p({ ref_for: !0 }, e))]),
					key: "0"
				} : void 0]), 1032, [
					"group",
					"now",
					"labels",
					"icons",
					"icon-resolver",
					"locale",
					"pending-actions",
					"snooze",
					"allowed-actions",
					"selected",
					"select"
				]))), 128))]),
				_: 2
			}, [f.manual ? {
				name: "next",
				fn: N(({ fetch: e, hasMore: t, loading: n }) => [t ? (y(), a("div", {
					key: 0,
					style: g({
						...K,
						padding: "16px"
					})
				}, [l(D(X), {
					variant: "tonal",
					loading: n,
					"data-inbox-load-more": "",
					onClick: e
				}, {
					default: N(() => [c(E(O("loadMore")), 1)]),
					_: 1
				}, 8, ["loading", "onClick"])], 4)) : i("", !0)]),
				key: "0"
			} : void 0]), 1032, [
				"data",
				"buffer",
				"manual",
				"preserve-url",
				"hidden",
				"data-inbox-selecting"
			]),
			I.value.length === 0 && !z.value ? (y(), a("div", {
				key: 0,
				"data-inbox-empty": "",
				style: K
			}, [C(t.$slots, "empty", { filter: k.value.filter }, () => [l(D(Z), {
				icon: D(rt)("empty", {
					component: "NotificationList",
					part: "empty",
					filter: k.value.filter
				}, f.icons, f.iconResolver),
				size: "40",
				style: { opacity: "var(--v-disabled-opacity)" }
			}, null, 8, ["icon"]), o("p", Mn, E(D(It)(k.value.filter, O)), 1)])])) : i("", !0),
			H.value ? (y(), a("div", Nn, [l(Sn, {
				selected: V.value,
				"onUpdate:selected": n[1] ||= (e) => V.value = e,
				component: "NotificationList",
				items: I.value,
				filter: k.value.filter,
				"allowed-actions": D(b).allowedActions,
				now: D(w),
				labels: f.labels,
				icons: f.icons,
				"icon-resolver": f.iconResolver,
				locale: f.locale,
				snooze: f.snooze
			}, null, 8, [
				"selected",
				"items",
				"filter",
				"allowed-actions",
				"now",
				"labels",
				"icons",
				"icon-resolver",
				"locale",
				"snooze"
			])])) : i("", !0)
		], 544));
	}
}), Fn = (e) => `preferences_${e.replace(/[A-Z]/g, (e) => `_${e.toLowerCase()}`)}`;
function In(e, t, n = {}) {
	let r = Ge(e, t);
	return r === void 0 ? ue(Fn(t), n) : Ke(r, n);
}
var Ln = [
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday"
], Rn = (e, t) => new Intl.DateTimeFormat(t, {
	weekday: "long",
	timeZone: "UTC"
}).format(Date.UTC(2024, 0, 1 + Ln.indexOf(e))), zn = (e) => {
	let [t = "", n = ""] = e.split("-");
	return [t, n];
}, Bn = (e, t) => e.days[t].length > 0 && Ln.every((n) => n === t || e.days[n].length === 0);
function Vn(e, t) {
	let n = Ln.indexOf(t);
	for (let t = 1; t < Ln.length; t++) {
		let [r] = e.days[Ln[(n + Ln.length - t) % Ln.length]];
		if (r !== void 0) return r;
	}
	return "09:00-17:00";
}
var Hn = 1440, Un = (e) => Number(e.slice(0, 2)) * 60 + Number(e.slice(3)), Wn = (e) => [Math.floor(e / 60) % 24, e % 60].map((e) => String(e).padStart(2, "0")).join(":");
function Gn(e) {
	let t = e.map((e) => zn(e).map(Un));
	if (t.length === 0 || t.some(([e, t]) => t <= e)) return;
	let n = Math.max(...t.map(([, e]) => e));
	return n + 120 <= Hn ? `${Wn(n + 60)}-${Wn(n + 120)}` : void 0;
}
var Kn = (e, t, n) => t?.day === n ? t.ranges : e?.days[n] ?? [];
function qn(e, t, n) {
	return e === null ? [] : Ln.map((r) => ({
		day: r,
		name: Rn(r, n),
		ranges: Kn(e, t, r).map(zn),
		locked: !e.enabled || Bn(e, r),
		canAdd: e.enabled && Gn(e.days[r]) !== void 0
	}));
}
function Jn(e, t, n) {
	let { day: r } = n, i = Kn(e, t, r), a;
	switch (n.kind) {
		case "toggle":
			if (!e?.enabled || Bn(e, r)) return;
			a = e.days[r].length > 0 ? [] : [Vn(e, r)];
			break;
		case "time": {
			let [e, t] = zn(i[n.index] ?? ""), o = n.field === "start" ? `${n.time}-${t}` : `${e}-${n.time}`;
			return a = i.map((e, t) => t === n.index ? o : e), {
				ranges: a,
				editing: {
					day: r,
					ranges: a
				}
			};
		}
		case "remove":
			a = i.filter((e, t) => t !== n.index);
			break;
		case "add": {
			let t = Gn(i);
			if (!e?.enabled || t === void 0) return;
			a = [...i, t];
		}
	}
	return {
		ranges: a,
		editing: t?.day === r ? {
			day: r,
			ranges: a
		} : t
	};
}
function Yn(e, t) {
	let n = t?.action ?? "subscribe", r = n === "unsubscribe";
	switch (e) {
		case null: return null;
		case "off": return {
			state: e,
			text: "pushOff",
			hint: !1,
			button: {
				label: "pushTurnOn",
				action: "subscribe",
				primary: !0
			}
		};
		case "on": return {
			state: e,
			text: "pushOn",
			hint: !1,
			button: {
				label: "pushTurnOff",
				action: "unsubscribe",
				primary: !1
			}
		};
		case "busy": return {
			state: e,
			text: r ? "pushTurningOff" : "pushTurningOn",
			hint: !1,
			button: {
				label: r ? "pushTurnOff" : "pushTurnOn",
				action: n,
				primary: !r
			}
		};
		case "blocked": return {
			state: e,
			text: "pushBlocked",
			hint: !0,
			button: null
		};
		case "home-screen": return {
			state: e,
			text: "pushHomeScreen",
			hint: !0,
			button: null
		};
		case "insecure": return {
			state: e,
			text: "pushInsecure",
			hint: !0,
			button: null
		};
		case "brave": return {
			state: e,
			text: "pushBrave",
			hint: !0,
			button: {
				label: "pushRetry",
				action: n,
				primary: !1
			}
		};
		case "failed": return {
			state: e,
			text: r ? "pushFailedOff" : "pushFailed",
			hint: !0,
			button: {
				label: "pushRetry",
				action: n,
				primary: !1
			}
		};
	}
}
function Xn(e, t, n, r) {
	return (e ?? []).filter((e) => !e.current).map((e) => {
		let i = e.browser ?? t("pushDeviceUnknown"), a = e.platform === null ? i : t("pushDeviceName", {
			browser: i,
			platform: e.platform
		});
		return {
			id: e.id,
			name: a,
			active: t("pushDeviceActive", { time: ne(e.activeAt, n, r) }),
			removeLabel: t("pushDeviceRemoveLabel", { device: a })
		};
	});
}
// src/components/NotificationPreferences.vue?vue&type=script&setup=true&lang.ts
var Zn = { "data-inbox-preferences": "" }, Qn = {
	role: "alert",
	style: { margin: "0" }
}, $n = { style: {
	margin: "0",
	opacity: "var(--v-medium-emphasis-opacity)"
} }, er = { scope: "col" }, tr = {
	key: 0,
	scope: "col"
}, nr = {
	key: 0,
	"data-inbox-preferences-global": ""
}, rr = {
	scope: "row",
	style: { "padding-block": "12px" }
}, ir = { style: { "font-weight": "500" } }, ar = { key: 0 }, or = ["data-inbox-preference-group"], sr = { key: 0 }, cr = ["colspan"], lr = { style: { "font-weight": "600" } }, ur = ["data-inbox-preference-category"], dr = {
	scope: "row",
	style: { "padding-block": "12px" }
}, fr = { style: { "font-weight": "500" } }, pr = { key: 0 }, mr = { style: {
	display: "flex",
	"flex-wrap": "wrap",
	"align-items": "center",
	gap: "12px"
} }, hr = { style: {
	flex: "1",
	"min-width": "240px"
} }, gr = { style: { "font-weight": "500" } }, _r = {
	"aria-live": "polite",
	"data-inbox-push-device-status": ""
}, vr = {
	key: 0,
	"data-inbox-push-other-devices": "",
	style: { "margin-top": "16px" }
}, yr = ["id"], br = { style: {
	display: "flex",
	"align-items": "flex-start",
	gap: "16px"
} }, xr = { style: { "font-weight": "500" } }, Sr = { style: { "margin-top": "12px" } }, Cr = ["aria-label", "data-inbox-notification-hours-day"], wr = { style: {
	display: "flex",
	"align-items": "center",
	gap: "12px",
	width: "180px",
	"min-height": "40px"
} }, Tr = {
	key: 0,
	style: {
		display: "flex",
		"flex-direction": "column",
		gap: "8px"
	}
}, Er = /* @__PURE__ */ u({
	__name: "NotificationPreferences",
	props: {
		labels: { default: () => ({}) },
		locale: { default: void 0 },
		color: { default: "primary" }
	},
	setup(t) {
		let s = t, { status: u, channels: d, categories: f, sections: p, notificationHours: m, frequencies: h, load: _, set: v, setChannel: b, setFrequency: x, setNotificationHours: w, receives: O, frequencyApplies: A, isDisabled: j } = me(), P = ge(), F = (e, t) => In(s.labels, e, t), I = {
			instant: "frequencyInstant",
			hourly: "frequencyHourly",
			daily: "frequencyDaily",
			weekly: "frequencyWeekly"
		}, L = n(() => d.value.some((e) => e.globalSwitch)), R = n(() => f.value.some((e) => e.frequency !== null)), z = n(() => d.value.length + (R.value ? 2 : 1)), B = n(() => h.value.map((e) => ({
			value: e,
			title: F(I[e])
		}))), ee = n(() => u.value !== "error" && f.value.length > 0);
		function V(e, t) {
			j(e, t) || v(e.key, t.key, !e.channels[t.key]);
		}
		let H = n(() => d.value.some((e) => e.push) ? Yn(P.deviceState.value, P.request.value) : null);
		function U() {
			let e = H.value?.button;
			e && H.value?.state !== "busy" && (e.action === "subscribe" ? P.subscribe() : P.unsubscribe());
		}
		let W = pt(), G = n(() => Xn(P.devices.value, F, W.value, s.locale)), te = k();
		M(() => H.value !== null, (e) => {
			e && P.loadDevices();
		}, { immediate: !0 });
		let K = T(null), q = n(() => qn(m.value, K.value, s.locale));
		function ne(e) {
			e.currentTarget.contains(e.relatedTarget) || (K.value = null);
		}
		function J(e) {
			let t = Jn(m.value, K.value, e);
			if (!t) return;
			K.value = t.editing;
			let n = t.ranges, r = () => {
				let t = m.value?.days[e.day] ?? [], r = K.value;
				r?.day === e.day && r.ranges.join() === n.join() && [...t].sort().join() !== [...n].sort().join() && (K.value = null);
			};
			w({ days: { [e.day]: n } }).then(r, r);
		}
		function re(e, t, n, r, i) {
			let a = r.target;
			a.value ? J({
				kind: "time",
				day: e,
				index: t,
				field: n,
				time: a.value
			}) : a.value = i;
		}
		let Y = {
			display: "block",
			fontSize: "0.8125rem",
			fontWeight: 400,
			opacity: "var(--v-medium-emphasis-opacity)"
		}, ie = {
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			gap: "12px",
			padding: "40px 16px",
			textAlign: "center"
		};
		return (t, n) => (y(), a("div", Zn, [
			D(u) === "error" ? (y(), a("div", {
				key: 0,
				"data-inbox-preferences-error": "",
				style: ie
			}, [o("p", Qn, E(F("error")), 1), l(D(X), {
				variant: "tonal",
				onClick: D(_)
			}, {
				default: N(() => [c(E(F("retry")), 1)]),
				_: 1
			}, 8, ["onClick"])])) : D(u) !== "ready" && D(f).length === 0 ? (y(), a("div", {
				key: 1,
				role: "status",
				style: ie
			}, [l(D(je), {
				indeterminate: "",
				size: "28",
				width: "3",
				"aria-hidden": "true"
			}), o("span", { style: g(D(et)) }, E(F("loading")), 5)])) : D(f).length === 0 ? (y(), a("div", {
				key: 2,
				"data-inbox-preferences-empty": "",
				style: ie
			}, [C(t.$slots, "empty", {}, () => [o("p", $n, E(F("empty")), 1)])])) : (y(), r(D(Re), { key: 3 }, {
				default: N(() => [
					o("caption", { style: g(D(et)) }, E(F("title")), 5),
					o("thead", null, [o("tr", null, [
						o("th", er, E(F("category")), 1),
						(y(!0), a(e, null, S(D(d), (e) => (y(), a("th", {
							key: e.key,
							scope: "col",
							style: { "text-align": "center" }
						}, [C(t.$slots, "channel", { channel: e }, () => [c(E(e.label), 1)])]))), 128)),
						R.value ? (y(), a("th", tr, E(F("frequency")), 1)) : i("", !0)
					])]),
					L.value ? (y(), a("tbody", nr, [o("tr", null, [
						o("th", rr, [o("span", ir, E(F("global")), 1), o("span", { style: Y }, E(F("globalDescription")), 1)]),
						(y(!0), a(e, null, S(D(d), (e) => (y(), a("td", { key: e.key }, [e.globalSwitch ? (y(), r(D(Ie), {
							key: 0,
							"model-value": e.enabled,
							"aria-label": F("toggle", {
								category: F("global"),
								channel: e.label
							}),
							color: s.color,
							density: "compact",
							"hide-details": "",
							inset: "",
							"data-inbox-preference-channel": e.key,
							style: {
								display: "flex",
								"justify-content": "center"
							},
							"onUpdate:modelValue": (t) => D(b)(e.key, !e.enabled)
						}, null, 8, [
							"model-value",
							"aria-label",
							"color",
							"data-inbox-preference-channel",
							"onUpdate:modelValue"
						])) : i("", !0)]))), 128)),
						R.value ? (y(), a("td", ar)) : i("", !0)
					])])) : i("", !0),
					(y(!0), a(e, null, S(D(p), (n) => (y(), a("tbody", {
						key: n.group?.key ?? "",
						"data-inbox-preference-group": n.group?.key
					}, [n.group ? (y(), a("tr", sr, [o("th", {
						scope: "rowgroup",
						colspan: z.value,
						style: {
							"padding-block": "12px",
							background: "rgba(var(--v-theme-on-surface), 0.04)"
						}
					}, [C(t.$slots, "group", { group: n.group }, () => [o("span", lr, E(n.group.label), 1), n.group.description ? (y(), a("span", {
						key: 0,
						style: Y
					}, E(n.group.description), 1)) : i("", !0)])], 8, cr)])) : i("", !0), (y(!0), a(e, null, S(n.categories, (n) => (y(), a("tr", {
						key: n.key,
						"data-inbox-preference-category": n.key
					}, [
						o("th", dr, [C(t.$slots, "category", { category: n }, () => [
							o("span", fr, E(n.label), 1),
							n.locked ? (y(), r(D(we), {
								key: 0,
								size: "x-small",
								variant: "tonal",
								style: { "margin-inline-start": "8px" }
							}, {
								default: N(() => [c(E(F("locked")), 1)]),
								_: 1
							})) : i("", !0),
							n.description ? (y(), a("span", {
								key: 1,
								style: Y
							}, E(n.description), 1)) : i("", !0)
						])]),
						(y(!0), a(e, null, S(D(d), (e) => (y(), a("td", { key: e.key }, [n.channels[e.key] === void 0 ? i("", !0) : (y(), r(D(Ie), {
							key: 0,
							"model-value": D(O)(n, e),
							disabled: D(j)(n, e),
							"aria-label": F("toggle", {
								category: n.label,
								channel: e.label
							}),
							color: s.color,
							density: "compact",
							"hide-details": "",
							inset: "",
							"data-inbox-preference": `${n.key}.${e.key}`,
							style: {
								display: "flex",
								"justify-content": "center"
							},
							"onUpdate:modelValue": (t) => V(n, e)
						}, null, 8, [
							"model-value",
							"disabled",
							"aria-label",
							"color",
							"data-inbox-preference",
							"onUpdate:modelValue"
						]))]))), 128)),
						R.value ? (y(), a("td", pr, [n.frequency === null ? i("", !0) : (y(), r(D(Ne), {
							key: 0,
							"model-value": n.frequency,
							items: B.value,
							disabled: !D(A)(n, D(d)),
							"aria-label": F("frequencyLabel", { category: n.label }),
							density: "compact",
							variant: "outlined",
							"hide-details": "",
							"data-inbox-preference-frequency": n.key,
							style: { "min-width": "170px" },
							"onUpdate:modelValue": (e) => D(x)(n.key, e)
						}, null, 8, [
							"model-value",
							"items",
							"disabled",
							"aria-label",
							"data-inbox-preference-frequency",
							"onUpdate:modelValue"
						]))])) : i("", !0)
					], 8, ur))), 128))], 8, or))), 128))
				]),
				_: 3
			})),
			H.value !== null && ee.value ? (y(), r(D(Pe), {
				key: 4,
				border: "",
				rounded: "",
				"data-inbox-push-device": "",
				"data-state": H.value.state,
				"aria-busy": H.value.state === "busy" ? "true" : void 0,
				style: {
					margin: "16px",
					padding: "16px"
				}
			}, {
				default: N(() => [o("div", mr, [o("div", hr, [o("span", gr, E(F("pushDevice")), 1), o("div", _r, [H.value.hint ? (y(), r(D(ye), {
					key: 0,
					text: F(H.value.text),
					type: "warning",
					variant: "tonal",
					density: "compact",
					style: { "margin-top": "8px" }
				}, null, 8, ["text"])) : (y(), a("span", {
					key: 1,
					style: Y
				}, E(F(H.value.text)), 1))])]), H.value.button ? (y(), r(D(X), {
					key: 0,
					color: H.value.button.primary ? s.color : void 0,
					variant: H.value.button.primary ? "flat" : "tonal",
					loading: H.value.state === "busy",
					"data-inbox-push-device-button": "",
					onClick: U
				}, {
					default: N(() => [c(E(F(H.value.button.label)), 1)]),
					_: 1
				}, 8, [
					"color",
					"variant",
					"loading"
				])) : i("", !0)]), G.value.length > 0 ? (y(), a("div", vr, [o("p", {
					id: D(te),
					style: {
						margin: "0",
						"font-size": "0.875rem",
						"font-weight": "500"
					}
				}, E(F("pushDevices")), 9, yr), l(D(De), {
					"aria-labelledby": D(te),
					density: "compact",
					style: {
						padding: "0",
						background: "transparent"
					}
				}, {
					default: N(() => [(y(!0), a(e, null, S(G.value, (e) => (y(), r(D(Oe), {
						key: e.id,
						title: e.name,
						subtitle: e.active,
						"data-inbox-push-other-device": "",
						style: { "padding-inline": "0" }
					}, {
						append: N(() => [l(D(X), {
							variant: "text",
							size: "small",
							"aria-label": e.removeLabel,
							"data-inbox-push-other-device-remove": "",
							onClick: (t) => D(P).removeDevice(e.id)
						}, {
							default: N(() => [c(E(F("pushDeviceRemove")), 1)]),
							_: 1
						}, 8, ["aria-label", "onClick"])]),
						_: 2
					}, 1032, ["title", "subtitle"]))), 128))]),
					_: 1
				}, 8, ["aria-labelledby"])])) : i("", !0)]),
				_: 1
			}, 8, ["data-state", "aria-busy"])) : i("", !0),
			D(m) !== null && ee.value ? (y(), r(D(Pe), {
				key: 5,
				border: "",
				rounded: "",
				"data-inbox-preferences-notification-hours": "",
				style: {
					margin: "16px",
					padding: "16px"
				}
			}, {
				default: N(() => [o("div", br, [l(D(Ie), {
					"model-value": D(m).enabled,
					"aria-label": F("notificationHours"),
					color: s.color,
					density: "compact",
					"hide-details": "",
					inset: "",
					"data-inbox-notification-hours": "",
					style: { flex: "none" },
					"onUpdate:modelValue": n[0] ||= (e) => D(w)({ enabled: !D(m).enabled })
				}, null, 8, [
					"model-value",
					"aria-label",
					"color"
				]), o("div", null, [o("span", xr, E(F("notificationHours")), 1), o("span", { style: Y }, E(F("notificationHoursDescription")), 1)])]), o("div", Sr, [(y(!0), a(e, null, S(q.value, (t) => (y(), a("div", {
					key: t.day,
					role: "group",
					"aria-label": t.name,
					"data-inbox-notification-hours-day": t.day,
					style: {
						display: "flex",
						"flex-wrap": "wrap",
						"align-items": "flex-start",
						gap: "8px 16px",
						"padding-block": "6px"
					},
					onFocusout: ne
				}, [o("div", wr, [l(D(Ie), {
					"model-value": t.ranges.length > 0,
					disabled: t.locked,
					"aria-label": F("notificationHoursDay", { day: t.name }),
					color: s.color,
					density: "compact",
					"hide-details": "",
					inset: "",
					"data-inbox-notification-hours-day-switch": "",
					style: { flex: "none" },
					"onUpdate:modelValue": (e) => J({
						kind: "toggle",
						day: t.day
					})
				}, null, 8, [
					"model-value",
					"disabled",
					"aria-label",
					"color",
					"onUpdate:modelValue"
				]), o("span", null, E(t.name), 1)]), t.ranges.length > 0 ? (y(), a("div", Tr, [(y(!0), a(e, null, S(t.ranges, ([e, s], u) => (y(), a("div", {
					key: u,
					style: {
						display: "flex",
						"align-items": "center",
						gap: "8px"
					}
				}, [
					l(D(Be), {
						type: "time",
						required: "",
						"model-value": e,
						disabled: !D(m).enabled,
						"aria-label": F("notificationHoursStart"),
						density: "compact",
						variant: "outlined",
						"hide-details": "",
						"data-inbox-notification-hours-start": "",
						style: { width: "130px" },
						onChange: (n) => re(t.day, u, "start", n, e)
					}, null, 8, [
						"model-value",
						"disabled",
						"aria-label",
						"onChange"
					]),
					n[1] ||= o("span", { "aria-hidden": "true" }, "–", -1),
					l(D(Be), {
						type: "time",
						required: "",
						"model-value": s,
						disabled: !D(m).enabled,
						"aria-label": F("notificationHoursEnd"),
						density: "compact",
						variant: "outlined",
						"hide-details": "",
						"data-inbox-notification-hours-end": "",
						style: { width: "130px" },
						onChange: (e) => re(t.day, u, "end", e, s)
					}, null, 8, [
						"model-value",
						"disabled",
						"aria-label",
						"onChange"
					]),
					t.ranges.length > 1 ? (y(), r(D(X), {
						key: 0,
						variant: "text",
						size: "small",
						disabled: !D(m).enabled,
						"aria-label": F("notificationHoursRemoveLabel", {
							start: e,
							end: s,
							day: t.name
						}),
						"data-inbox-notification-hours-remove": "",
						onClick: (e) => J({
							kind: "remove",
							day: t.day,
							index: u
						})
					}, {
						default: N(() => [c(E(F("notificationHoursRemove")), 1)]),
						_: 1
					}, 8, [
						"disabled",
						"aria-label",
						"onClick"
					])) : i("", !0),
					u === t.ranges.length - 1 ? (y(), r(D(X), {
						key: 1,
						variant: "text",
						size: "small",
						disabled: !t.canAdd,
						"aria-label": F("notificationHoursAddLabel", { day: t.name }),
						"data-inbox-notification-hours-add": "",
						onClick: (e) => J({
							kind: "add",
							day: t.day
						})
					}, {
						default: N(() => [c(E(F("notificationHoursAdd")), 1)]),
						_: 1
					}, 8, [
						"disabled",
						"aria-label",
						"onClick"
					])) : i("", !0)
				]))), 128))])) : (y(), a("p", {
					key: 1,
					style: g({
						...Y,
						margin: 0,
						alignSelf: "center"
					})
				}, E(F("notificationHoursOff")), 5))], 40, Cr))), 128))])]),
				_: 1
			})) : i("", !0)
		]));
	}
});
export { P as DEFAULT_ERROR_MESSAGES, F as DEFAULT_INBOX_LABELS, I as DEFAULT_PREFERENCES_LABELS, An as NotificationCenter, hn as NotificationItem, Pn as NotificationList, Er as NotificationPreferences, ft as Toaster, tt as defaultIcons, L as groupItems, z as inboxStore, ee as initNotifications, V as isSnoozed, U as pauseEnd, G as pauseTime, K as preferencesStore, q as relativeTime, J as requestNotificationPermission, re as resolveIcon, ie as setIconResolver, ae as setTranslations, oe as snoozeOptions, ce as toast, le as trans, de as useNotifications, pe as usePreferences, he as usePush, _e as useToasts };

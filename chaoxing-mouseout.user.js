// ==UserScript==
// @name         学习通视频移出鼠标时继续播放
// @namespace    local.chaoxing.video
// @version      1.0.0
// @description  在学习通播放器中，仅拦截会触发暂停的鼠标移出事件。
// @match        https://*.chaoxing.com/ananas/modules/video/index.html*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const lifetime = new AbortController();
    const listenerOptions = { signal: lifetime.signal };

    function keepPlayingOnMouseOut(event) {
        if (event.relatedTarget || event.toElement) return;

        const video = document.querySelector('video');
        if (!video || video.paused || video.ended) return;

        event.stopImmediatePropagation();
    }

    function attachWindowListeners() {
        // The player can listen in an enclosing frame instead of its own window.
        const frameWindows = new Set([
            window,
            window.parent,
            window.top,
            window.sameOriginParentWindow,
        ]);

        for (const frameWindow of frameWindows) {
            if (!frameWindow) continue;
            try {
                frameWindow.addEventListener('mouseout', keepPlayingOnMouseOut, listenerOptions);
            } catch (error) {
                if (error.name !== 'SecurityError') throw error;
            }
        }
    }

    attachWindowListeners();
    document.addEventListener('mouseout', keepPlayingOnMouseOut, listenerOptions);
    document.addEventListener('DOMContentLoaded', attachWindowListeners, { once: true });

    window.addEventListener('pagehide', event => {
        if (!event.persisted) lifetime.abort();
    });
})();

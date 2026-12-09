/**
 * Video Auto-Pause/Resume on Scroll
 * Automatically pauses videos when they scroll out of view
 * and resumes them when they come back into view.
 * Supports both regular HTML5 videos and YouTube iframes.
 */

var tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

const youtubePlayers = {};
const youtubePlayerStates = {};
const visibleYouTubeIframes = new Set();

function disableCaptions(player) {
    if (!player) return;
    try {
        if (typeof player.setOption === 'function') {
            player.setOption('captions', 'track', {});
            player.setOption('cc', 'track', {});
        }
    } catch (e) {}
    try {
        if (typeof player.unloadModule === 'function') {
            player.unloadModule('captions');
            player.unloadModule('cc');
        }
    } catch (e) {}
}

function createYouTubePlayer(iframe) {
    if (youtubePlayers[iframe.id]) return;

    // Ensure lazy-loaded iframes start loading before attaching YT.Player handshake
    if (iframe.hasAttribute('loading')) {
        iframe.removeAttribute('loading');
    }

    const src = iframe.src || '';
    const hasControlsDisabled = src.includes('controls=0');
    const state = {
        ready: false,
        firstPlayAt: 0,
        clearedInitialPlay: false
    };
    youtubePlayerStates[iframe.id] = state;

    const player = new YT.Player(iframe.id, {
        events: {
            'onReady': function (event) {
                state.ready = true;
                if (src.includes('mute=1') && typeof event.target.mute === 'function') {
                    event.target.mute();
                }
                disableCaptions(event.target);
                if (typeof event.target.setLoop === 'function') {
                    event.target.setLoop(true);
                }
                if (visibleYouTubeIframes.has(iframe.id) && typeof event.target.playVideo === 'function') {
                    event.target.playVideo();
                }
            },
            'onApiChange': function (event) {
                // Keep captions off at all times on non-interactive videos, and during startup on interactive ones
                if (hasControlsDisabled || !state.firstPlayAt || (Date.now() - state.firstPlayAt) < 3000) {
                    disableCaptions(event.target);
                }
            },
            'onStateChange': function (event) {
                if (event.data === YT.PlayerState.BUFFERING) {
                    if (hasControlsDisabled || !state.clearedInitialPlay) {
                        disableCaptions(event.target);
                    }
                } else if (event.data === YT.PlayerState.PLAYING) {
                    if (!state.firstPlayAt) {
                        state.firstPlayAt = Date.now();
                    }
                    if (hasControlsDisabled || !state.clearedInitialPlay) {
                        state.clearedInitialPlay = true;
                        disableCaptions(event.target);
                    }
                } else if (event.data === YT.PlayerState.ENDED) {
                    event.target.playVideo();
                }
            }
        }
    });

    youtubePlayers[iframe.id] = player;
}

window.onYouTubeIframeAPIReady = function () {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeYouTubePlayers, { once: true });
    } else {
        initializeYouTubePlayers();
    }
};

function initializeYouTubePlayers() {
    const youtubeIframes = document.querySelectorAll('iframe[src*="youtube.com"]');

    const preloadObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                createYouTubePlayer(entry.target);
                preloadObserver.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '600px 0px',
        threshold: 0
    });

    const visibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const iframe = entry.target;
            const player = youtubePlayers[iframe.id];
            const state = youtubePlayerStates[iframe.id];

            if (entry.isIntersecting) {
                visibleYouTubeIframes.add(iframe.id);
                if (!player) {
                    createYouTubePlayer(iframe);
                } else if (state && state.ready && typeof player.playVideo === 'function') {
                    player.playVideo();
                }
            } else {
                visibleYouTubeIframes.delete(iframe.id);
                if (player && state && state.ready && typeof player.pauseVideo === 'function') {
                    player.pauseVideo();
                }
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.45
    });

    youtubeIframes.forEach((iframe, index) => {
        if (!iframe.id) {
            iframe.id = `youtube-player-${index}`;
        }

        if (!iframe.hasAttribute('loading')) {
            createYouTubePlayer(iframe);
        } else {
            preloadObserver.observe(iframe);
        }

        visibilityObserver.observe(iframe);
    });
}

// Handle regular HTML5 videos
document.addEventListener('DOMContentLoaded', function () {
    const videos = document.querySelectorAll('video[autoplay]');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.5
    };

    const handleIntersection = (entries) => {
        entries.forEach(entry => {
            const video = entry.target;

            if (entry.isIntersecting) {
                video.play().catch(error => {
                    console.log('Autoplay prevented:', error);
                });
            } else {
                video.pause();
            }
        });
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    videos.forEach(video => {
        observer.observe(video);
    });
});

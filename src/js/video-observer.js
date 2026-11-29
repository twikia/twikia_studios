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

window.onYouTubeIframeAPIReady = function () {
    initializeYouTubePlayers();
};

function initializeYouTubePlayers() {
    const youtubeIframes = document.querySelectorAll('iframe[src*="youtube.com"]');

    youtubeIframes.forEach((iframe, index) => {
        if (!iframe.id) {
            iframe.id = `youtube-player-${index}`;
        }

        const src = iframe.src;
        const player = new YT.Player(iframe.id, {
            events: {
                'onReady': function (event) {
                    if (src.includes('mute=1') && typeof event.target.mute === 'function') {
                        event.target.mute();
                    }
                    if (src.includes('cc_load_policy=0') && typeof event.target.unloadModule === 'function') {
                        try {
                            event.target.unloadModule('captions');
                            event.target.unloadModule('cc');
                        } catch (e) {}
                    }
                    event.target.setLoop(true);
                },
                'onApiChange': function (event) {
                    if (src.includes('cc_load_policy=0') && typeof event.target.unloadModule === 'function') {
                        try {
                            event.target.unloadModule('captions');
                            event.target.unloadModule('cc');
                        } catch (e) {}
                    }
                },
                'onStateChange': function (event) {
                    if (event.data === YT.PlayerState.ENDED) {
                        event.target.playVideo();
                    }
                }
            }
        });

        youtubePlayers[iframe.id] = player;
    });

    observeYouTubePlayers();
}

function observeYouTubePlayers() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.45
    };

    const handleYouTubeIntersection = (entries) => {
        entries.forEach(entry => {
            const iframe = entry.target;
            const player = youtubePlayers[iframe.id];

            if (player && player.pauseVideo && player.playVideo) {
                if (entry.isIntersecting) {
                    player.playVideo();
                } else {
                    player.pauseVideo();
                }
            }
        });
    };

    const youtubeObserver = new IntersectionObserver(handleYouTubeIntersection, observerOptions);

    Object.keys(youtubePlayers).forEach(playerId => {
        const iframe = document.getElementById(playerId);
        if (iframe) {
            youtubeObserver.observe(iframe);
        }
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

// Main JavaScript file for TerraBlitz 3D Website

// Global variables
let currentModel = 'cube';
let isLoading = true;
let isScrolling = false;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function () {
    console.log('TerraBlitz 3D Website loaded');

    // Initialize the website
    initWebsite();

    // Initialize navigation
    initNavigation();
});

// Initialize website
function initWebsite() {
    console.log('Initializing TerraBlitz website...');

    // Add resize event listener
    window.addEventListener('resize', handleWindowResize);

    // add smooth scrolling
    initSmoothScrolling();

    // Initialize video autoplay functionality
    initVideoAutoplay();

    // Initialize copy-email buttons
    initCopyEmailButtons();
}

/**
 * Wires up direct copy-email buttons with inline feedback.
 */
function initCopyEmailButtons() {
    const buttons = document.querySelectorAll('[data-copy-email]');
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const email = btn.getAttribute('data-copy-email') || 'twikiastudios@gmail.com';
            const feedback = btn.closest('.social-link, .videos-contact-panel, .social-email-direct')?.querySelector('.email-feedback') || btn.querySelector('.email-feedback');
            const label = btn.querySelector('.copy-email-label');
            const done = () => {
                if (label) label.textContent = 'Copied!';
                if (feedback) feedback.textContent = 'Copied to clipboard!';
                setTimeout(() => {
                    if (label) label.textContent = 'Copy Email';
                    if (feedback) feedback.textContent = '';
                }, 1800);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(done).catch(() => {
                    window.prompt('Copy email address:', email);
                });
            } else {
                window.prompt('Copy email address:', email);
            }
        });
    });
}

// Initialize navigation
function initNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (hamburger && navMenu && !hamburger.hasAttribute('aria-controls')) {
        if (window.innerWidth > 768) {
            hamburger.classList.add('active');
            navMenu.classList.add('active');
        }
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }
}

// Initialize smooth scrolling
function initSmoothScrolling() {
    // Smooth scroll for anchor links pointing to elements on the current page
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                smoothScrollTo(target, 1000);
            }
        });
    });
}

// Smooth scroll function
function smoothScrollTo(element, duration = 1000) {
    // Prevent multiple scroll animations from running simultaneously
    if (isScrolling) {
        return;
    }

    isScrolling = true;

    const targetPosition = element.offsetTop;
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
        if (startTime === null) startTime = currentTime;
        const timeElapsed = currentTime - startTime;
        const run = ease(timeElapsed, startPosition, distance, duration);
        window.scrollTo(0, run);
        if (timeElapsed < duration) {
            requestAnimationFrame(animation);
        } else {
            isScrolling = false; // Reset flag when animation completes
        }
    }

    // Easing function for smooth animation
    function ease(t, b, c, d) {
        t /= d / 2;
        if (t < 1) return c / 2 * t * t + b;
        t--;
        return -c / 2 * (t * (t - 2) - 1) + b;
    }

    requestAnimationFrame(animation);
}

// Scroll to section function (for CTA button)
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        smoothScrollTo(section, 1000);
    }
}

// Handle window resize
function handleWindowResize() {
    // Call Three.js background resize function if available
    if (typeof resizeThreeBackground === 'function') {
        resizeThreeBackground();
    }
}

// Initialize video autoplay functionality (handled via YouTube IFrame API in video-observer.js)
function initVideoAutoplay() {
    // Intentionally delegated to video-observer.js so iframe src is not reloaded
}

// Export functions for use in other modules
window.TerraBlitz = {
    scrollToSection,
    currentModel
};

console.log('Studios main.js loaded successfully'); 
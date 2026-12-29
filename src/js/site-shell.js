(() => {
  const navigation = document.querySelector("[data-site-navigation]");
  const footer = document.querySelector("[data-site-footer]");
  const year = new Date().getFullYear();

  if (navigation) {
    navigation.outerHTML = `<nav class="navbar" aria-label="Primary">
        <div class="nav-container">
            <div class="nav-logo">
                <a href="/" class="logo-link" aria-label="Twikia Studios Home">
                    <img src="/src/icons/stuidos logo reuce size.webp" alt="Twikia Studios Logo" class="logo-image">
                </a>
            </div>
            <ul id="site-menu" class="nav-menu">
                <li><a href="/tech-feed/" class="nav-link">Tech Feed</a></li>
                <li><a href="/videos/" class="nav-link">Videography</a></li>
                <li><a href="/products/" class="nav-link">Plugins</a></li>
            </ul>
            <button type="button" class="hamburger" aria-label="Toggle navigation" aria-controls="site-menu" aria-expanded="false">
                <span class="bar"></span>
                <span class="bar"></span>
                <span class="bar"></span>
            </button>
        </div>
    </nav>`;
  }

  if (footer) {
    footer.outerHTML = `<footer id="footer" class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-links-row footer-grid-4">
                    <div class="footer-section">
                        <h4>Explore</h4>
                        <ul>
                            <li><a href="/">Home</a></li>
                            <li><a href="/#projects">Projects</a></li>
                            <li><a href="/tech-feed/archive/">Past Editions</a></li>
                            <li><a href="/#about">About</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h4>Games &amp; Apps</h4>
                        <ul>
                            <li><a href="https://store.steampowered.com/app/4298070/Dying_for_Parts/" target="_blank" rel="noopener noreferrer">Dying for Parts (Steam)</a></li>
                            <li><a href="https://play.google.com/store/apps/details?id=com.twikiastudios.TerraBlitz" target="_blank" rel="noopener noreferrer">TerraBlitz (Android)</a></li>
                            <li><a href="https://apps.apple.com/us/app/terrablitz/id6748803271" target="_blank" rel="noopener noreferrer">TerraBlitz (iOS)</a></li>
                            <li><a href="/curious-commuter/">Curious Commuter</a></li>
                            <li><a href="/curious-commuter/delete-account.html">Delete App Account</a></li>
                            <li><a href="/model-router/">Model Router</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h4>Dev &amp; Work</h4>
                        <ul>
                            <li><a href="/products/">Plugins</a></li>
                            <li><a href="/videos/">Videography</a></li>
                            <li><a href="https://github.com/twikia" target="_blank" rel="noopener noreferrer">GitHub</a></li>
                            <li><a href="https://drive.google.com/file/d/1r5RqI-H6Y-gTCT_XFo1NpUTQvu6Kasj0/view" target="_blank" rel="noopener noreferrer">Resume</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h4>Connect</h4>
                        <ul>
                            <li><a href="https://discord.com/channels/1404270114395914301/1576331468744036492" target="_blank" rel="noopener noreferrer">Plugin Discord Support</a></li>
                            <li><a href="https://discord.gg/vQdEHdub3A" target="_blank" rel="noopener noreferrer">Discord</a></li>
                            <li><a href="https://www.instagram.com/twikia_studios/" target="_blank" rel="noopener noreferrer">Studios Instagram</a></li>
                            <li><a href="https://www.tiktok.com/@twikia_studios" target="_blank" rel="noopener noreferrer">Studios TikTok</a></li>
                            <li><a href="https://www.youtube.com/@twikia_studios" target="_blank" rel="noopener noreferrer">Studios YouTube</a></li>
                            <li><a href="mailto:twikiastudios@gmail.com">twikiastudios@gmail.com</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p class="footer-legal">&copy; ${year} Twikia Studios. All rights reserved. &middot; <a href="/privacy_policy.html">Privacy Policy</a> &middot; <a href="/disclaimer.html">Disclaimer</a> &middot; <a href="/curious-commuter/privacy.html">Curious Commuter Privacy</a></p>
                <div class="footer-social-icons" aria-label="Social links">
                    <a class="footer-icon-tile" href="https://discord.gg/vQdEHdub3A" target="_blank" rel="noopener noreferrer" aria-label="Discord"><img src="/src/icons/social_icons/discord.webp" alt=""></a>
                    <a class="footer-icon-tile" href="https://www.instagram.com/twikia_studios/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><img src="/src/icons/social_icons/ig_logo180x180.webp" alt=""></a>
                    <a class="footer-icon-tile" href="https://www.tiktok.com/@twikia_studios" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><img src="/src/icons/social_icons/tiktok_logo_icon_189233.webp" alt=""></a>
                    <a class="footer-icon-tile" href="https://www.youtube.com/@twikia_studios" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><img src="/src/icons/social_icons/youtube_logo_icon_168737.webp" alt=""></a>
                    <a class="footer-icon-tile" href="mailto:twikiastudios@gmail.com" aria-label="Email"><img src="/src/icons/social_icons/EmailBlue.webp" alt=""></a>
                </div>
            </div>
        </div>
    </footer>`;
  }

  const normalize = (path) => {
    let p = path.replace(/index\.html$/, "");
    if (!p.endsWith("/")) p += "/";
    return p;
  };
  const currentPath = normalize(location.pathname);

  for (const anchor of document.querySelectorAll(".navbar a.nav-link, .footer a")) {
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#")) continue;
    try {
      const target = new URL(href, location.origin + "/");
      const targetPath = normalize(target.pathname);
      if (target.origin === location.origin && !target.hash && targetPath !== "/") {
        if (currentPath === targetPath || currentPath.startsWith(targetPath)) {
          if (anchor.classList.contains("nav-link")) {
            anchor.setAttribute("aria-current", "page");
            anchor.classList.add("active");
          }
        }
      }
    } catch (_) {}
  }

  const button = document.querySelector(".navbar .hamburger");
  const menu = document.querySelector(".navbar .nav-menu");
  if (button && menu) {
    const setOpen = (open) => {
      button.classList.toggle("active", open);
      menu.classList.toggle("active", open);
      button.setAttribute("aria-expanded", String(open));
    };
    const desktop = matchMedia("(min-width: 769px)");
    setOpen(desktop.matches);
    desktop.addEventListener("change", (event) => setOpen(event.matches));
    button.addEventListener("click", () => setOpen(!menu.classList.contains("active")));
    menu.addEventListener("click", (event) => {
      if (window.innerWidth <= 768 && event.target.closest("a")) setOpen(false);
    });
  }
})();

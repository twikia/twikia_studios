(() => {
  const navigation = document.querySelector("[data-site-navigation]");
  const footer = document.querySelector("[data-site-footer]");
  if (!navigation || !footer) return;
  navigation.outerHTML = `<nav class="navbar">
        <div class="nav-container">
            <div class="nav-logo">
                <a href="#home" class="logo-link">
                    <img src="src/icons/stuidos logo reuce size.webp" alt="TerraBlitz Logo" class="logo-image">
                </a>
            </div>
            <ul id="site-menu" class="nav-menu">
                <li><a href="tech-feed/" class="nav-link">Tech Feed</a></li>
                <li><a href="#about" class="nav-link">About</a></li>
                <li><a href="#contact" class="nav-link">Community</a></li>
                <li><a href="#projects" class="nav-link">Projects</a></li>
                <li><a href="#videos" class="nav-link">Videos</a></li>
                <li><a href="products/" class="nav-link">Products</a></li>
            </ul>
            <button type="button" class="hamburger" aria-label="Toggle navigation" aria-controls="site-menu" aria-expanded="false">
                <span class="bar"></span>
                <span class="bar"></span>
                <span class="bar"></span>
            </button>
        </div>
    </nav>`;
  footer.outerHTML = `<footer id="footer" class="footer">
        <div class="container">
            <div class="footer-content">
                <div class="footer-links-row">
                    <div class="footer-section">
                        <h4>Quick Links</h4>
                        <ul>
                            <li><a href="https://www.instagram.com/twikia_studios/" target="_blank"
                                    rel="noopener noreferrer">Studios IG</a></li>
                            <li><a href="https://www.tiktok.com/@twikia_studios" target="_blank"
                                    rel="noopener noreferrer">TikTok</a></li>
                            <li><a href="https://github.com/twikia" target="_blank" rel="noopener noreferrer">GitHub</a>
                            </li>
                            <li><a href="https://www.instagram.com/twikia_drones_on?igsh=MXRkcWowN3p0Ym1pdQ=="
                                    target="_blank" rel="noopener noreferrer">Videography IG</a></li>
                            <li><a href="https://drive.google.com/file/d/1r5RqI-H6Y-gTCT_XFo1NpUTQvu6Kasj0/view"
                                    target="_blank" rel="noopener noreferrer">Download
                                    Resume</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h4>Support</h4>
                        <ul>
                            <li><a href="https://discord.gg/vQdEHdub3A" target="_blank"
                                    rel="noopener noreferrer">Discord</a></li>
                            <li><a href="https://discord.com/channels/1404270114395914301/1576331468744036492"
                                    target="_blank" rel="noopener noreferrer">Fab Support Channel</a></li>
                            <li><a href="mailto:twikiastudios@gmail.com">twikiastudios@gmail.com</a></li>
                        </ul>
                    </div>
                    <div class="footer-section">
                        <h4>Get Involved!</h4>
                        <ul>
                            <li><a href="https://www.instagram.com/twikia_studios/" target="_blank"
                                    rel="noopener noreferrer">Contact</a></li>
                            <li><a href="https://discord.gg/vQdEHdub3A" target="_blank"
                                    rel="noopener noreferrer">Discord Community</a></li>
                            <li><a href="#games">Play Free Games</a></li>
                            <li><a href="#contact">Join the Community</a></li>
                        </ul>
                    </div>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2025 Twikia Studios. All rights reserved. | <a href="privacy_policy.html">Privacy Policy</a> |
                    <a href="disclaimer.html">Disclaimer</a> | <a href="/tech-feed/archive/">Past editions</a>
                </p>
            </div>
        </div>
    </footer>`;

  for (const anchor of document.querySelectorAll(".navbar a, .footer a")) {
    const href = anchor.getAttribute("href");
    if (href.startsWith("#") && location.pathname !== "/") anchor.href = "/" + href;
    else if (!href.startsWith("#")) anchor.href = new URL(href, location.origin + "/").href;
    if (anchor.pathname === location.pathname && !anchor.hash) anchor.setAttribute("aria-current", "page");
  }
  const logo = document.querySelector(".navbar .logo-image");
  logo.src = "/" + logo.getAttribute("src");

  const button = document.querySelector(".navbar .hamburger");
  const menu = document.querySelector(".navbar .nav-menu");
  const setOpen = (open) => {
    button.classList.toggle("active", open);
    menu.classList.toggle("active", open);
    button.setAttribute("aria-expanded", String(open));
  };
  const desktop = matchMedia("(min-width: 769px)");
  setOpen(desktop.matches);
  desktop.addEventListener("change", event => setOpen(event.matches));
  button.addEventListener("click", () => setOpen(!menu.classList.contains("active")));
  menu.addEventListener("click", (event) => {
    if (window.innerWidth <= 768 && event.target.closest("a")) setOpen(false);
  });
})();
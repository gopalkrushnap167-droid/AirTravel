(() => {
        const secNav = document.getElementById("secNav");
        if (!secNav) return;

        let lastScrollY = window.scrollY;
        let ticking = false;

        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            const delta = currentScrollY - lastScrollY;

            if (currentScrollY <= 40) {
                secNav.classList.remove("is-hidden");
            } else if (delta > 6) {
                secNav.classList.add("is-hidden");
            } else if (delta < -6) {
                secNav.classList.remove("is-hidden");
            }

            lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
            ticking = false;
        };

        window.addEventListener("scroll", () => {
            if (!ticking) {
                window.requestAnimationFrame(handleScroll);
                ticking = true;
            }
        }, { passive: true });
    })();
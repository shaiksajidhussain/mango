// GSAP & Plugins
gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById('juice-canvas');
const context = canvas.getContext('2d');
const loader = document.getElementById('loader');
const loaderPct = document.querySelector('.loader-pct');
const loaderProgress = document.querySelector('.loader-progress');

const frameCount = 40;
const currentFrame = index => (
    `./assets/frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

const images = [];
const airbnb = { frame: 0 };

// Preload images
let loadedCount = 0;
for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    img.onload = () => {
        loadedCount++;
        const pct = Math.floor((loadedCount / frameCount) * 100);
        loaderPct.textContent = `${pct}%`;
        loaderProgress.style.width = `${pct}%`;
        if (loadedCount === frameCount) init();
    };
    images.push(img);
}

function init() {
    // Hide loader
    setTimeout(() => {
        gsap.to(loader, { opacity: 0, duration: 0.8, onComplete: () => loader.style.display = 'none' });
    }, 500);

    // Resize canvas
    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        render();
    }

    function render() {
        context.clearRect(0, 0, canvas.width, canvas.height);
        const img = images[airbnb.frame];
        if (!img) return;

        const canvasAspect = canvas.width / canvas.height;
        const imgAspect = img.width / img.height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (canvasAspect > imgAspect) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgAspect;
            offsetX = 0;
            offsetY = (canvas.height - drawHeight) / 2;
        } else {
            drawWidth = canvas.height * imgAspect;
            drawHeight = canvas.height;
            offsetX = (canvas.width - drawWidth) / 2;
            offsetY = 0;
        }
        context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }

    window.addEventListener('resize', resize);
    resize();

    // SECTION 1: HERO SCROLL
    gsap.to(airbnb, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#hero",
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5
        },
        onUpdate: render
    });

    // Hero Text Overlays
    const steps = gsap.utils.toArray('.step');
    steps.forEach((step, i) => {
        ScrollTrigger.create({
            trigger: "#hero",
            start: `${(i / steps.length) * 100}% top`,
            end: `${((i + 1) / steps.length) * 100}% top`,
            onToggle: self => gsap.to(step, { opacity: self.isActive ? 1 : 0, y: self.isActive ? 0 : 20, duration: 0.5 })
        });
    });

    // Hide prompter
    gsap.to(".scroll-prompter", {
        opacity: 0,
        scrollTrigger: {
            trigger: "#hero",
            start: "100px top",
            scrub: true
        }
    });

    // SECTION 2: ORIGIN PARALLAX
    gsap.to(".p-1", {
        y: -100,
        rotate: 10,
        scrollTrigger: {
            trigger: "#origin",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
    gsap.to(".p-2", {
        y: -200,
        rotate: -10,
        scrollTrigger: {
            trigger: "#origin",
            start: "top bottom",
            end: "bottom top",
            scrub: true
        }
    });
    gsap.from(".reveal-text", {
        y: 100, opacity: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: "#origin", start: "top 80%" }
    });

    // SECTION 3: CRAFT PROCESS (HORIZONTAL)
    const horizontalWrapper = document.querySelector('.horizontal-wrapper');
    const sections = gsap.utils.toArray('.panel');
    const processTL = gsap.timeline({
        scrollTrigger: {
            trigger: "#process",
            pin: true,
            scrub: 1,
            end: () => `+=${horizontalWrapper.offsetWidth}`
        }
    });

    processTL.to(sections, {
        xPercent: -100 * (sections.length - 1),
        ease: "none"
    });

    // Image Parallax within Horizontal Scroll
    sections.forEach((panel, i) => {
        const img = panel.querySelector('img');
        if (img) {
            gsap.fromTo(img,
                { scale: 1.2, x: "5%" },
                {
                    scale: 1.1,
                    x: "-5%",
                    ease: "none",
                    scrollTrigger: {
                        trigger: panel,
                        containerAnimation: processTL,
                        start: "left right",
                        end: "right left",
                        scrub: true
                    }
                }
            );
        }
    });

    // SECTION 4: ADVANTAGES STAGGER & BG
    gsap.to(".adv-floating-img", {
        y: "20%",
        rotate: 5,
        scrollTrigger: {
            trigger: "#advantages",
            start: "top bottom",
            end: "bottom top",
            scrub: 2
        }
    });

    gsap.to(".adv-card", {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 1,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
            trigger: "#advantages",
            start: "top 70%",
        },
        onStart: () => {
            document.querySelectorAll('.adv-card').forEach((card, i) => {
                setTimeout(() => {
                    card.classList.add('is-visible');
                }, i * 150); // Match stagger
            });
        }
    });

    // SECTION 5: PRICING
    gsap.from(".price-card", {
        scale: 0.95,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        scrollTrigger: {
            trigger: "#pricing",
            start: "top 70%"
        }
    });

    // SECTION 6: SUSTAINABILITY REVEAL
    gsap.from(".reveal-content", {
        y: 50,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: "#sustainability",
            start: "top 70%"
        }
    });

    // SECTION 7: FAQs
    const accordionItems = document.querySelectorAll('.accordion-item');
    accordionItems.forEach(item => {
        const header = item.querySelector('.accordion-header');
        header.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            accordionItems.forEach(i => i.classList.remove('active'));
            if (!isActive) item.classList.add('active');
            ScrollTrigger.refresh();
        });
    });

    // SECTION 8: FINAL CTA & MAGNETIC
    gsap.from(".final-text", {
        scale: 0.8,
        opacity: 0,
        duration: 1.5,
        ease: "power4.out",
        scrollTrigger: {
            trigger: "#cta",
            start: "top 80%"
        }
    });

    const magnetic = document.querySelector('.magnetic');
    if (magnetic) {
        magnetic.addEventListener('mousemove', (e) => {
            const bound = magnetic.getBoundingClientRect();
            const x = e.clientX - bound.left - bound.width / 2;
            const y = e.clientY - bound.top - bound.height / 2;
            gsap.to(magnetic, { x: x * 0.3, y: y * 0.3, duration: 0.3 });
        });
        magnetic.addEventListener('mouseleave', () => {
            gsap.to(magnetic, { x: 0, y: 0, duration: 0.3 });
        });
    }
}

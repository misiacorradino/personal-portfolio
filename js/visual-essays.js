(() => {
    const layout = document.getElementById("essay-layout");

    if (!layout) return;

    const buttons = layout.querySelectorAll("[data-metaphor]");
    const quote = document.getElementById("metaphor-quote");
    const quotation = layout.querySelector(".essay-quotation");
    const status = document.getElementById("essay-status");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const essays = {
        sovereign: {
            title: "The Sovereign",

            quote: "“The sovereign is one of the modes in Bostrom’s caste system of potential AIs: genies, oracles and sovereigns. The sovereign is ‘a system that has an open-ended mandate to operate in the world in pursuit of broad and possibly very long-range objectives’. Sovereign is also a gorgeous word, magisterial, suggesting a self-sustaining, autonomous, cold judge, surveying the people of a valley. The ASI as sovereign is a living set of scales, immune to influence; it loads competing values to decide what is most equitable, most fair.”"
        },

        swarm: {
            title: "The Swarm",

            quote: "“The swarm is organised by elegant rules, with each individual mental event an expression of the mind’s overall mission. Conversely, to understand the swarm mind is to understand all the component wills, working in unison to create a burgeoning intelligence. A swarm approaches something close to consciousness. Individual modules of the collective architecture line up with each function: learning, language and decision-making.”"
        },

        hurricane: {
            title: "The Hurricane",

            quote: "“A hurricane is nature endowed with a specific purpose. It has a maximal goal of efficiency: to find a thermal balance and stabilise, correcting a glut of trapped heat. This event has a coded goal, a motivation towards a final end state that must be achieved at any cost to the material environment. Everything bends before a hurricane; every contract has a quiet, two-sentence allowance for an act of God.”"
        }
    };

    let currentEssay = null;
    let activeAnimations = [];

    function showEssay(key, animate = true) {
        if (!essays[key] || key === currentEssay) return;

        currentEssay = key;
        const essay = essays[key];

        activeAnimations.forEach(animation => animation.cancel());
        activeAnimations = [];

        buttons.forEach(button => {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.metaphor === key)
            );
        });

        quote.textContent = essay.quote;

        layout.querySelectorAll(".essay-image").forEach(image => {
            image.remove();
        });

        const fragment = document.createDocumentFragment();
        const figures = [];

        for (let page = 1; page <= 6; page++) {
            const figure = document.createElement("figure");
            figure.className = "essay-image";
            figure.dataset.page = String(page);

            const image = document.createElement("img");

            image.src =
                `../../assets/images/visual%20essays/${key}/${page}.webp`;

            image.alt = `${essay.title} — visual essay, page ${page} of 6`;
            image.loading = page === 1 ? "eager" : "lazy";
            image.decoding = "async";

            figure.append(image);
            fragment.append(figure);
            figures.push(figure);
        }

        layout.append(fragment);

        if (animate) {
            status.textContent = `${essay.title} selected.`;

            if (!reducedMotion.matches) {
                [...figures, quotation].forEach((element, index) => {
                    const animation = element.animate(
                        [
                            { opacity: 0, transform: "translateY(8px)" },
                            { opacity: 1, transform: "translateY(0)" }
                        ],
                        {
                            duration: 1100,
                            delay: Math.min(index, 3) * 70,
                            easing: "cubic-bezier(.22, 1, .36, 1)",
                            fill: "backwards"
                        }
                    );

                    activeAnimations.push(animation);
                });
            }
        }
    }

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            showEssay(button.dataset.metaphor);
        });
    });

    // Show the Sovereign when the page first opens.
    showEssay("sovereign", false);
})();
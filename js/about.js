(() => {
    const copy = document.querySelector(".about-copy");

    if (!copy) return;

    const paragraphs = [...copy.querySelectorAll("p")];

    const originalText = paragraphs.map(paragraph =>
        paragraph.textContent.trim().replace(/\s+/g, " ")
    );

    let previousWidth = 0;
    let resizeFrame;

    function buildLines(animate) {
        copy.classList.remove("is-line-reveal");

        let lineNumber = 0;

        paragraphs.forEach((paragraph, index) => {
            const words = originalText[index].split(" ");
            const fragment = document.createDocumentFragment();

            const wordElements = words.map((word, wordIndex) => {
                const span = document.createElement("span");
                span.textContent = word;

                fragment.appendChild(span);

                if (wordIndex < words.length - 1) {
                    fragment.appendChild(document.createTextNode(" "));
                }

                return span;
            });

            paragraph.replaceChildren(fragment);

            const lines = [];
            let currentLine = [];
            let currentTop = null;

            wordElements.forEach(word => {
                const top = word.getBoundingClientRect().top;

                if (
                    currentTop !== null &&
                    Math.abs(top - currentTop) > 1
                ) {
                    lines.push(currentLine.join(" "));
                    currentLine = [];
                }

                currentLine.push(word.textContent);
                currentTop = top;
            });

            if (currentLine.length) {
                lines.push(currentLine.join(" "));
            }

            const lineFragment = document.createDocumentFragment();

            lines.forEach(text => {
                const line = document.createElement("span");

                line.className = "about-line";
                line.textContent = text;

                line.style.setProperty(
                    "--line-delay",
                    `${200 + lineNumber * 140}ms`
                );

                lineFragment.appendChild(line);
                lineNumber++;
            });

            paragraph.replaceChildren(lineFragment);
        });

        previousWidth = copy.getBoundingClientRect().width;

        if (animate) {
            copy.classList.add("is-line-reveal");
        }
    }

    async function initialise() {
        copy.classList.add("about-lines-preparing");

        try {
            await document.fonts.ready;
            buildLines(true);
        } catch (error) {
            paragraphs.forEach((paragraph, index) => {
                paragraph.textContent = originalText[index];
            });
        } finally {
            copy.classList.remove("about-lines-preparing");
        }

        const observer = new ResizeObserver(() => {
            const width = copy.getBoundingClientRect().width;

            if (Math.abs(width - previousWidth) < 1) return;

            cancelAnimationFrame(resizeFrame);

            resizeFrame = requestAnimationFrame(() => {
                // Refit the lines without replaying the entrance.
                buildLines(false);
            });
        });

        observer.observe(copy);
    }

    initialise();
})();
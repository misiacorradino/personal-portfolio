const page = document.querySelector(".works-page");
const works = document.querySelector(".works");
const cards = document.querySelector(".project-grid");
const navigation = document.querySelector(".top-navigation");

/* Add MISIA to the navigation. */
const brand = document.createElement("a");
brand.className = "misia-brand";
brand.href = "../index.html";
brand.textContent = "MISIA";
navigation.append(brand);

/*
  Titles from your List reference.

  Each group uses its related card's current link.
  Separate projects can receive their own links later.
*/
const groups = [
    {
        topic: "ON LANGUAGE",
        entries: [
            {
                title: "AI AND LANGUAGE - ONGOING",
                card: ".card-3"
            }
        ]
    },
    {
        topic: "ON DISENCHANTMENT AND RE-ENCHANTMENT",
        entries: [
            {
                title: "A WALK",
                card: ".card-1",
                href: "projects/project-01.html#a-walk"
            },
            {
                title: "THIS INTERMITTENT ESTRANGEMENT (AND A REFUSAL OF BECOMING)",
                card: ".card-1",
                href: "projects/project-01.html#estrangement-title"
            },
            {
                title: "ODDITIES FROM MY BALCONY",
                card: ".card-2",
                href: "projects/project-02.html#oddities-title"
            },
            {
                title: "A WALK OF CURIOSITIES",
                card: ".card-2",
                href: "projects/project-02.html#curiosities-title"
            }
        ]
    },
    {
        topic: "ON WOMEN",
        entries: [
            {
                title: "THE BONES OF MY DEAR FRIENDS",
                card: ".card-5",
                href: "projects/bones-friends.html#bones-title"
            },
            {
                title: "A LONG SILENCE",
                card: ".card-5",
                href: "projects/bones-friends.html#silence-title"
            },
            {
                title: "IO... DONNA",
                card: ".card-6"
            }
        ]
    },
    {
        topic: "GRAPHICS",
        entries: [
            {
                title: "POSTCARDS",
                card: ".card-4",
                href: "projects/something-else.html#postcards-title"
            },
            {
                title: "POSTERS",
                card: ".card-4",
                href: "projects/something-else.html#posters-title"
            },
            {
                title: "NODUS TOLLENS, ON MONSTERS AND CHANGE - ONGOING",
                topic: "ON LANGUAGE",
                card: ".card-4",
                href: "projects/something-else.html#nodus-tollens"
            }
        ]
    },
    {
        topic: "WRITINGS",
        entries: [
            {
                title: "WRITINGS",
                card: ".card-8"
            }
        ]
    }
];

/* Build a text entry using the existing card's destination. */
function makeEntry(entry) {
    const existingLink = cards.querySelector(
        `${entry.card} a.project-card-content`
    );

    const destination =
        entry.href || existingLink?.getAttribute("href");

    const element = document.createElement(
        destination ? "a" : "span"
    );

    element.className = "index-entry";
    element.textContent = entry.title;

    if (destination) {
        element.setAttribute("href", destination);
    }

    return element;
}
/* Create the List view. */
const list = document.createElement("section");
list.id = "works-list";
list.className = "work-index";
list.setAttribute("aria-label", "Works list");
list.hidden = true;

groups.forEach((group) => {
    const section = document.createElement("div");
    section.className = "index-group";

    group.entries.forEach((entry) => {
        section.append(makeEntry(entry));
    });

    list.append(section);
});

/* Create the Topic view. Click a heading to reveal its works. */
const topics = document.createElement("section");
topics.id = "works-topics";
topics.className = "topic-index";
topics.setAttribute("aria-label", "Works by topic");
topics.hidden = true;

/* Topic overrides change categories without reordering the List view. */
groups
    .map((group) => ({
        ...group,
        entries: groups.flatMap((source) =>
            source.entries.filter((entry) =>
                (entry.topic || source.topic) === group.topic
            )
        )
    }))
    .filter((group) => group.topic)
    .forEach((group, index) => {
        const details = document.createElement("details");
        details.className = "topic-item";

        const summary = document.createElement("summary");
        summary.textContent = `${index + 1}. ${group.topic}`;

        const entries = document.createElement("div");
        entries.className = "work-index";

        group.entries.forEach((entry) => {
            entries.append(makeEntry(entry));
        });

        details.append(summary, entries);
        topics.append(details);
    });

cards.id = "works-cards";
works.append(list, topics);

/* Create the three view buttons. */
const switcher = document.createElement("div");
switcher.className = "view-switcher";
switcher.setAttribute("role", "group");
switcher.setAttribute("aria-label", "Display works as");

const views = {
    cards,
    list,
    topic: topics
};

const buttons = [];

Object.entries(views).forEach(([name, panel]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `〈${name}〉`;
    button.setAttribute("aria-controls", panel.id);
    button.setAttribute(
        "aria-pressed",
        String(name === "cards")
    );

    button.addEventListener("click", () => {
        Object.entries(views).forEach(([viewName, viewPanel]) => {
            viewPanel.hidden = viewName !== name;
        });

        buttons.forEach((item) => {
            item.button.setAttribute(
                "aria-pressed",
                String(item.name === name)
            );
        });

        page.classList.toggle("text-view", name !== "cards");
    });

    buttons.push({ name, button });
    switcher.append(button);
});

works.prepend(switcher);

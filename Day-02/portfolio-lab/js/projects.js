const FALLBACK_PROJECTS = [
  {
    title: "Project One",
    description: "A brief description of what this project does and the problem it solves.",
    tags: ["HTML", "CSS", "JavaScript"],
    liveUrl: "#",
    repoUrl: "#",
  },
  {
    title: "Project Two",
    description: "A brief description of what this project does and the problem it solves.",
    tags: ["Responsive", "UI"],
    liveUrl: "#",
    repoUrl: "#",
  },
  {
    title: "Project Three",
    description: "A brief description of what this project does and the problem it solves.",
    tags: ["API", "JavaScript"],
    liveUrl: "#",
    repoUrl: "#",
  },
];

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";

  const title = document.createElement("h3");
  title.textContent = project.title;

  const description = document.createElement("p");
  description.textContent = project.description;

  const tags = document.createElement("ul");
  tags.className = "project-tags";
  project.tags.forEach((tag) => {
    const li = document.createElement("li");
    li.textContent = tag;
    tags.appendChild(li);
  });

  const links = document.createElement("div");
  links.className = "project-links";

  const liveLink = document.createElement("a");
  liveLink.href = project.liveUrl;
  liveLink.textContent = "Live Demo";

  const repoLink = document.createElement("a");
  repoLink.href = project.repoUrl;
  repoLink.textContent = "Source Code";

  links.append(liveLink, repoLink);
  card.append(title, description, tags, links);
  return card;
}

async function initProjects() {
  const grid = document.getElementById("projects-grid");
  if (!grid) return;

  let projects = FALLBACK_PROJECTS;

  try {
    const response = await fetch("data/projects.json");
    if (response.ok) {
      projects = await response.json();
    }
  } catch {
    // Fallback keeps cards visible when opened directly via file://
  }

  projects.forEach((project) => {
    grid.appendChild(createProjectCard(project));
  });
}

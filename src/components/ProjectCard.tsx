import type { Project } from "@/assets/types";
import ImageChanger from "@/components/ImageChanger";
import { ExternalLinkIcon, GitHubIcon } from "@/components/icons";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="flex flex-col gap-4 max-w-xl flex-1 min-h-0 max-h-120">
      {project.images.length > 0 && (
        <ImageChanger images={project.images} title={project.title} />
      )}
      <p>{project.description}</p>
      <div className="flex justify-between items-end gap-4">
        <ul
          aria-label="Technologies"
          className="flex flex-wrap gap-x-3 text-sm text-(--color-text-muted)"
        >
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
        <ul className="flex gap-2">
          {project.github && (
            <li>
              <a
                href={project.github}
                target="_blank"
                aria-label="GitHub repository"
                className="hover:text-(--color-accent)"
              >
                <GitHubIcon />
              </a>
            </li>
          )}
          {project.link && (
            <li>
              <a
                href={project.link}
                target="_blank"
                aria-label="Live site"
                className="hover:text-(--color-accent)"
              >
                <ExternalLinkIcon />
              </a>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}

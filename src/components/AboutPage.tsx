import { memo, useState } from "react";
import obsidianGraph from "@/assets/images/obsidian-graph.png";
import Popup from "@/components/Popup";
import ZoomTrigger from "@/components/ZoomTrigger";

// memo: App re-renders on every hover change and nothing here depends on it.
export default memo(function AboutPage() {
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);

  return (
    // Below md, source order keeps "Here is my beloved:" directly above the
    // image.
    <div className="min-h-full pt-4 grid gap-6 md:grid-cols-2 md:gap-x-12">
      <h2 className="text-2xl md:col-span-2">About this project</h2>
      <div className="flex flex-col gap-6 md:self-end">
        <p>
          The graph above links my projects to the technologies they use. Click
          a project to see more, or a technology to highlight everything built
          with it.
        </p>
        <p>
          This project is inspired by Obsidian, a note-taking software which
          lets you link related notes and view them together as a graph. Here is
          my beloved:
        </p>
      </div>
      <ZoomTrigger
        onClick={() => setIsPopupOpen(true)}
        className="justify-self-center self-center md:col-start-2 md:row-start-2 md:row-span-2"
      >
        <img
          src={obsidianGraph}
          alt="An Obsidian vault shown as a graph of linked notes"
          className="max-h-96 border-2 border-(--color-text) hover:border-(--color-accent)"
        />
      </ZoomTrigger>
      <div className="md:self-start">
        <p>This project includes:</p>
        <ul className="list-disc pl-4">
          <li>
            A prebuild step for creating blurred base64 images and processing
            projects before build time
          </li>
          <li>
            Nodes for each project sized based on GitHub commits, and linked to
            the technologies used
          </li>
          <li>
            A fully automated deployment pipeline using GitHub actions and
            GitHub pages
          </li>
        </ul>
      </div>

      <Popup
        title="Obsidian Graph"
        isOpen={isPopupOpen}
        close={() => setIsPopupOpen(false)}
      >
        <img
          src={obsidianGraph}
          alt="An Obsidian vault shown as a graph of linked notes"
          onClick={() => setIsPopupOpen(false)}
          className="max-h-[calc(90vh-3rem)] cursor-zoom-out border-2 border-(--color-text) hover:border-(--color-accent)"
        />
      </Popup>
    </div>
  );
});

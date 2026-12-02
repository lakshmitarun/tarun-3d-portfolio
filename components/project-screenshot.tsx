import Image from "next/image";
type Screenshot = { src: string; alt: string; width: number; height: number };
export function ProjectScreenshot({
  image,
  expanded = false,
}: {
  image: Screenshot;
  expanded?: boolean;
}) {
  return (
    <a
      className={`project-image${expanded ? " project-image-expanded" : ""}`}
      href={image.src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`View full screenshot: ${image.alt}`}
    >
      <span
        className="project-image-viewport"
        style={{ aspectRatio: `${image.width - 18} / ${image.height - 10}` }}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          style={{
            width: `${(image.width / (image.width - 18)) * 100}%`,
            top: `${(-8 / (image.height - 10)) * 100}%`,
          }}
          sizes={
            expanded
              ? "(max-width: 767px) calc(100vw - 40px), (max-width: 1296px) calc(100vw - 96px), 1200px"
              : "(max-width: 767px) calc(100vw - 40px), (max-width: 1296px) 50vw, 605px"
          }
        />
      </span>
    </a>
  );
}

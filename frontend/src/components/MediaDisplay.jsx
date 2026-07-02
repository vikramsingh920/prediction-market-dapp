import { useState } from "react";
import { ImageOff } from "lucide-react";
export default function MediaDisplay({ imageURL, videoURL, question }) {
  const [imgError, setImgError] = useState(false);

  if (videoURL) {
    const isYoutube =
      videoURL.includes("youtube.com") || videoURL.includes("youtu.be");

    if (isYoutube) {
      const embedId = videoURL.includes("youtu.be")
        ? videoURL.split("youtu.be/")[1]?.split("?")[0]
        : new URLSearchParams(videoURL.split("?")[1]).get("v");

      if (embedId) {
        return (
          <div className="relative w-full pb-[56.25%] overflow-hidden rounded-xl bg-base-900">
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube.com/embed/${embedId}`}
              title={question}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      }
    }

    return (
      <div className="overflow-hidden rounded-xl bg-black">
        <video
          src={videoURL}
          controls
          className="w-full max-h-64 object-cover"
          preload="metadata"
          aria-label={question}
        />
      </div>
    );
  }

  if (imageURL && !imgError) {
    return (
      <div className="overflow-hidden rounded-xl bg-base-100 dark:bg-base-800">
        <img
          src={imageURL}
          alt={question}
          className="w-full h-40 sm:h-48 object-cover"
          onError={() => setImgError(true)}
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="flex h-28 w-full items-center justify-center rounded-xl bg-gradient-to-br from-accent-50 to-base-100 dark:from-accent-500/5 dark:to-base-800">
      <ImageOff size={28} className="text-base-200 dark:text-base-200" />
    </div>
  );
}

import { useState } from "react";
import { imageUrl } from "../utils.js";

// Shows the event image, or a colored placeholder if there is no image
export default function EventImage({ event, className = "" }) {
  const [failed, setFailed] = useState(false);
  const src = imageUrl(event.image);
  const cat = (event.category || "other").toLowerCase();

  return (
    <div className={`img-wrap ${className}`}>
      {src && !failed ? (
        <img src={src} alt={event.title} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className={`placeholder ph-${cat}`}><span>{event.title.charAt(0)}</span></div>
      )}
    </div>
  );
}

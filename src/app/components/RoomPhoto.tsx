import { Room } from "../../lib/catalog/rooms";

const IMAGE_RATIO = 1440 / 1096;

/** One room cut out of the house picture, with its light on or off. */
export default function RoomPhoto({ room, lit }: { room: Room; lit: boolean }) {
  const [left, top, right, bottom] = room.frame;
  const width = right - left, height = bottom - top;
  const crop = { backgroundSize: `${10000 / width}% ${10000 / height}%`, backgroundPosition: `${(left / (100 - width)) * 100}% ${(top / (100 - height)) * 100}%` };
  return <span className="room-photo" aria-hidden="true" style={{ aspectRatio: String((width / height) * IMAGE_RATIO) }}>
    <span style={{ ...crop, backgroundImage: "url(/img/house-dark.webp)" }} />
    <span className={lit ? "is-lit" : ""} style={{ ...crop, backgroundImage: "url(/img/house-lit.webp)" }} />
  </span>;
}

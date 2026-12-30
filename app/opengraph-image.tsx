import { ImageResponse } from "next/og";

export const alt = "ShipLog: show people what you shipped";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture shown when a ShipLog link is shared. */
export default function Image() {
  const layers = [
    { width: 108, height: 36, opacity: 0.5 },
    { width: 144, height: 36, opacity: 0.75 },
    { width: 180, height: 72, opacity: 1 },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#1F35C7",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 180, gap: 14 }}>
          {layers.map((layer) => (
            <div key={layer.width} style={{ ...layer, background: "#FFFFFF", borderRadius: 14 }} />
          ))}
        </div>
        <div style={{ marginTop: 48, fontSize: 96 }}>ShipLog</div>
        <div style={{ fontSize: 44, color: "#D3D8FF" }}>Show people what you shipped.</div>
      </div>
    ),
    size,
  );
}

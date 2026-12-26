"use client";

import { useState } from "react";
import { getInitials } from "@/lib/format";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: number;
}

export function Avatar({ src, name, size = 44 }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className="avatar"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(12, Math.round(size * 0.34)),
      }}
      title={name || "Profile"}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src!} alt={name || "Avatar"} onError={() => setFailed(true)} />
      ) : (
        getInitials(name)
      )}
    </div>
  );
}

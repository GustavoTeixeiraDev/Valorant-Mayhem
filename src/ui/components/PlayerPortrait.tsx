import { useState } from "react";
import { Role } from "@/domain";
import { avatarDataUri, hasRealImage, portraitSrc } from "../playerImage";

interface Props {
  id: string;
  name: string;
  role: Role;
  size?: number; // px
  onClick?: (e: React.MouseEvent) => void; // ex.: abrir lightbox
  className?: string;
}

// Miniatura do jogador: usa foto real se registrada, senão avatar gerado.
// Se a foto real falhar ao carregar, cai para o avatar automaticamente.
export function PlayerPortrait({ id, name, role, size = 48, onClick, className = "" }: Props) {
  const [failed, setFailed] = useState(false);
  const useReal = hasRealImage(id) && !failed;
  const src = useReal ? portraitSrc(id) : avatarDataUri(name, role, "thumb");

  return (
    <span
      onClick={onClick}
      role={onClick ? "button" : undefined}
      title={onClick ? "Ver em tamanho grande" : undefined}
      className={`group/portrait relative inline-block shrink-0 overflow-hidden rounded-md ${
        onClick ? "cursor-zoom-in" : ""
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
        style={{ background: "#0a0e14" }}
      />
      {onClick && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 text-sm opacity-0 transition-opacity group-hover/portrait:opacity-100">
          🔍
        </span>
      )}
    </span>
  );
}

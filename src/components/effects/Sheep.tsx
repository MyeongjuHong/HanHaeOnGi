/**
 * 정미년(붉은 양의 해)의 양. 배경, 카드 장식, 공유 썸네일이 같은 그림을 쓴다.
 * (썸네일 렌더러에서도 그려지도록 기본 도형만 쓰고, 크기는 px 로 받는다)
 */
export function Sheep({ width, wool, face, curl }: { width: number; wool: string; face: string; curl: string }) {
  return (
    <svg width={width} height={width * 0.75} viewBox="0 0 80 60" fill="none">
      <path d="M29 42v13M37 44v12M52 44v12M59 42v13" stroke={face} strokeWidth="3.4" strokeLinecap="round" />
      <g fill={wool}>
        <circle cx="29" cy="24" r="10" />
        <circle cx="41" cy="19" r="11" />
        <circle cx="54" cy="21" r="10.5" />
        <circle cx="64" cy="30" r="9.5" />
        <circle cx="58" cy="39" r="9.5" />
        <circle cx="44" cy="41" r="10" />
        <circle cx="30" cy="38" r="10" />
        <ellipse cx="45" cy="31" rx="20" ry="13" />
      </g>
      <g stroke={curl} strokeWidth="1.8" strokeLinecap="round">
        <path d="M43 25a5 5 0 1 1 5 5a2.6 2.6 0 0 1 -2.4 -3.4" />
        <path d="M54 35a4.2 4.2 0 1 1 4.2 4.2a2.2 2.2 0 0 1 -2 -2.9" />
        <path d="M34 38a4 4 0 1 1 4 4" />
      </g>
      <ellipse cx="18" cy="29" rx="7.6" ry="9.6" fill={face} transform="rotate(18 18 29)" />
      <ellipse cx="27.5" cy="27" rx="5.4" ry="2.7" fill={face} transform="rotate(24 27.5 27)" />
      <circle cx="21" cy="19" r="6" fill={wool} />
      <circle cx="15.5" cy="27.5" r="1.3" fill="#fffaf0" />
    </svg>
  );
}

/** 정미(丁未)의 丁은 붉은색 → 무리 중 한 마리만 붉은 양 */
export const RED_SHEEP = { wool: "#b9566a", face: "#4b1c2a", curl: "#e7a9b0" };
export const WHITE_SHEEP = { wool: "#fdfaf1", face: "#3f4a43", curl: "#c9d3c6" };

/** 색동 (한복 소매의 색 띠) */
export const SAEKDONG = ["#b23a55", "#e3a93c", "#3f7f6b", "#f1e6cf", "#2f5b86", "#d9778a"];

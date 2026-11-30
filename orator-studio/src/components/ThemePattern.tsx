/**
 * The GHLA conference's geometric strip (circles, diamonds, stripes, leaves,
 * half-moons in maroon, navy, gold, blue and cream), drawn as tiles stacked
 * down the left edge of the cover and section pages.
 */
const M = "#7a1f22", N = "#24255a", G = "#e9cc4f", B = "#3a4d9c", C = "#fdf5e9";

function Tile({ y, i }: { y: number; i: number }) {
  switch (i % 7) {
    case 0: // gold corner triangle, maroon circle
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={N} /><polygon points="0,0 55,0 0,55" fill={G} /><circle cx="68" cy="45" r="30" fill={M} /></g>);
    case 1: // diamond in a square
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={N} /><polygon points="100,55 100,100 55,100" fill={B} /><polygon points="50,5 95,50 50,95 5,50" fill={M} /><polygon points="50,28 72,50 50,72 28,50" fill={C} /></g>);
    case 2: // diagonal stripes
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={G} /><polygon points="0,10 100,75 100,95 0,30" fill={M} /><polygon points="0,55 70,100 40,100 0,75" fill={M} /><polygon points="35,0 100,40 100,20 65,0" fill={M} /></g>);
    case 3: // navy leaf on gold
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={C} /><path d="M0,0 A100,100 0 0 1 100,100 L0,100 Z" fill={N} /><path d="M45,45 A55,55 0 0 1 100,100 A55,55 0 0 1 45,45" fill={G} /><path d="M0,55 L0,100 L45,100 A45,45 0 0 0 0,55" fill={G} /></g>);
    case 4: // half-moon and gold circle
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={M} /><path d="M100,0 A50,50 0 0 0 100,100 Z" fill={C} /><circle cx="62" cy="50" r="24" fill={G} /><path d="M0,100 A40,40 0 0 1 40,60 L40,100 Z" fill={B} /></g>);
    case 5: // triangles
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={N} /><polygon points="0,0 100,0 50,50" fill={G} /><polygon points="100,0 100,100 50,50" fill={M} /></g>);
    default: // circles
      return (<g transform={`translate(0 ${y})`}><rect width="100" height="100" fill={N} /><circle cx="25" cy="30" r="25" fill={M} /><circle cx="25" cy="80" r="22" fill={G} /><path d="M50,55 L100,55 L100,100 L50,100 A50,50 0 0 1 50,55" fill={B} /></g>);
  }
}

export function ThemePattern({ tiles = 9 }: { tiles?: number }) {
  return (
    <svg viewBox={`0 0 100 ${tiles * 100}`} preserveAspectRatio="xMidYMin slice" width="100%" height="100%" aria-hidden="true" focusable="false">
      {Array.from({ length: tiles }, (_, i) => <Tile key={i} y={i * 100} i={i} />)}
    </svg>
  );
}

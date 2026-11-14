// A clean laurel wreath for the big background logo, drawn from geometry so every leaf is whole
// and each side is one continuous stem. Same layout as the logo's wreath: two branches that cross
// at the bottom and rise to the top, with the original stars between their tips.
// Coordinates are in the logo's 1400 × 934 space.

const CX = 700, CY = 470, RX = 392, RY = 398;
const rad = (deg: number) => (deg * Math.PI) / 180;
const f = (n: number) => +n.toFixed(1);

type P = [number, number];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const norm = (v: P): P => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };

// Stem of the left branch. It starts just past the bottom (where it crosses the right branch, flaring out a little)
// and climbs anticlockwise round the left side to the top.
const START = 64, END = 250;
const scale = (deg: number) => (deg < 98 ? 1 + 0.085 * ((98 - deg) / 34) ** 1.4 : 1);
const at = (deg: number): P => { const s = scale(deg); return [CX + RX * s * Math.cos(rad(deg)), CY + RY * s * Math.sin(rad(deg))]; };
const tangent = (deg: number): P => norm([at(deg + 0.5)[0] - at(deg - 0.5)[0], at(deg + 0.5)[1] - at(deg - 0.5)[1]]);
const outward = (deg: number): P => norm([Math.cos(rad(deg)) / RX, Math.sin(rad(deg)) / RY]);

let MIRROR = false; // drawing the right branch: flip left-right
const X = (x: number) => f(MIRROR ? 1400 - x : x);

function leaf(base: P, dir: P, len: number) {
  const w = len * 0.36, p: P = [-dir[1], dir[0]];
  const tip = add(base, dir, len), mid = add(base, dir, len * 0.46);
  const c1 = add(mid, p, w), c2 = add(mid, p, -w), rib = add(base, dir, len * 0.72);
  return `M${X(base[0])} ${f(base[1])}Q${X(c1[0])} ${f(c1[1])} ${X(tip[0])} ${f(tip[1])}Q${X(c2[0])} ${f(c2[1])} ${X(base[0])} ${f(base[1])}ZM${X(base[0])} ${f(base[1])}L${X(rib[0])} ${f(rib[1])}`;
}

function branch(mirror: boolean) {
  MIRROR = mirror;
  const parts: string[] = [];
  const stem: string[] = [];
  for (let d = START; d <= END; d += 1) { const [x, y] = at(d); stem.push(`${stem.length ? "L" : "M"}${X(x)} ${f(y)}`); }
  parts.push(stem.join(""));
  const first = 103, last = 239, step = 11.3;
  for (let d = first; d <= last + 0.01; d += step) {
    const k = (d - first) / (last - first); // 0 at the bottom, 1 near the tip
    const len = 92 - 30 * k;
    const t = tangent(d), n = outward(d), a = rad(40);
    const out: P = norm([t[0] * Math.cos(a) + n[0] * Math.sin(a), t[1] * Math.cos(a) + n[1] * Math.sin(a)]);
    parts.push(leaf(at(d), out, len));
    const di = d + step / 2, ti = tangent(di), ni = outward(di);
    const inn: P = norm([ti[0] * Math.cos(a) - ni[0] * Math.sin(a), ti[1] * Math.cos(a) - ni[1] * Math.sin(a)]);
    parts.push(leaf(at(di), inn, len * 0.74));
  }
  parts.push(leaf(at(END), tangent(END), 62)); // the tip
  return parts.join("");
}

const LEFT = branch(false);
const RIGHT = branch(true);

/** Stems, leaf outlines and leaf ribs: draw with a stroke only. */
export const WREATH_LINES = LEFT + RIGHT;

/** The original logo's stars and dots, same shapes; the side and bottom ones sit slightly further in, clear of the leaves. Draw filled. */
export const WREATH_STARS =
  "M712 40 707 40 701 33 699 34 694 39 689 39 689 33 692 28 689 25 682 21 681 19 684 17 688 16 694 17 696 16 697 14 697 9 699 4 702 4 703 5 705 14 706 16 708 17 712 16 716 16 719 18 718 21 711 25 709 27 713 37 712 40Z M636 42 633 41 631 36 627 31 634 25 636 22 638 21 642 25 648 27 649 29 646 33 647 39 645 40 639 40 636 42Z M767 41 756 39 755 33 754 30 754 27 759 25 763 22 767 23 773 31 773 34 770 36 768 41 767 41Z M707.9 152.3 704.9 152.3 700.9 151.3 696.9 152.3 693.9 152.3 691.9 150.3 692.9 146.3 689.9 142.3 689.9 139.3 694.9 137.3 698.9 133.3 700.9 133.3 710.9 139.3 711.9 141.3 708.9 145.3 708.9 150.3 707.9 152.3Z M604.6 168.5 600.6 167.5 594.6 160.5 602.6 150.5 611.6 153.5 613.6 162.5 613.6 164.5 611.6 166.5 607.6 166.5 604.6 168.5Z M799.3 169.5 797.3 169.5 793.3 167.5 787.3 166.5 786.3 165.5 788.3 159.5 788.3 154.5 789.3 153.5 794.3 152.5 798.3 150.5 800.3 151.5 802.3 154.5 806.3 159.5 806.3 161.5 801.3 165.5 799.3 169.5Z M520.7 216.7 516.7 216.7 511.7 211.7 508.7 209.7 508.7 207.7 510.7 204.7 511.7 198.7 517.7 199.7 522.7 198.7 525.7 199.7 525.7 204.7 526.7 207.7 526.7 211.7 522.7 214.7 520.7 216.7Z M883.2 217.6 881.2 217.6 874.2 208.6 878.2 199.6 884.2 199.6 888.2 198.6 890.2 200.6 891.2 210.6 883.2 217.6Z M453.6 290.8 451.6 290.8 448.6 288.8 443.6 287.8 442.6 286.8 442.6 275.8 446.6 274.8 451.6 270.8 453.6 271.8 458.6 279.8 456.6 284.8 455.6 289.8 453.6 290.8Z M952.3 288.8 948.3 288.8 945.3 287.8 944.3 284.8 941.3 280.8 941.3 278.8 950.3 272.8 957.3 275.8 959.3 277.8 958.3 281.8 958.3 287.8 952.3 288.8Z M422.4 569.1 417.4 569.1 411.4 566.1 411.4 563.1 413.4 560.1 414.4 555.1 420.4 555.1 425.4 554.1 427.4 556.1 428.4 561.1 430.4 564.1 430.4 566.1 422.4 569.1Z M982.1 571.9 980.1 571.9 973.1 565.9 974.1 558.9 975.1 555.9 977.1 554.9 981.1 554.9 986.1 553.9 988.1 559.9 991.1 564.9 985.1 568.9 982.1 571.9Z M517.7 700.8 505.7 700.8 504.7 699.8 504.7 695.8 503.7 689.8 508.7 686.8 511.7 683.8 514.7 685.8 519.7 690.8 519.7 693.8 517.7 700.8Z M895.1 702.5 891.1 701.5 885.1 701.5 883.1 700.5 882.1 692.5 887.1 685.5 890.1 685.5 898.1 690.5 898.1 693.5 897.1 700.5 895.1 702.5Z M798.4 761.0 795.4 761.0 792.4 760.0 789.4 760.0 787.4 759.0 787.4 753.0 786.4 749.0 787.4 747.0 792.4 747.0 797.4 744.0 799.4 745.0 801.4 749.0 805.4 753.0 805.4 755.0 798.4 761.0Z M607.3 760.9 600.3 760.9 599.3 757.9 596.3 754.9 596.3 751.9 599.3 748.9 602.3 744.9 613.3 746.9 615.3 748.9 613.3 752.9 614.3 756.9 614.3 758.9 607.3 760.9Z M702.8 782.0 700.8 783.0 697.8 782.0 695.8 778.0 690.8 776.0 689.8 775.0 689.8 771.0 691.8 767.0 691.8 761.0 693.8 759.0 700.8 762.0 705.8 759.0 709.8 761.0 708.8 768.0 711.8 772.0 712.8 776.0 711.8 777.0 706.8 778.0 702.8 782.0Z";

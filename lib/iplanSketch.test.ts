import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseExcelBuffer } from "@/lib/csv-import";
import { guessGuestMapping, mapGuestRows } from "@/lib/guestImport";
import { parseSketchHtml, renderSketchSvg, seatedTotal, sketchDraft, sketchDraftFromSvg, sketchSummary, svgHasStandGeometry } from "@/lib/iplanSketch";

// Shapes as they appear in iPlan's sketch print page: JSON inside an attribute,
// quotes written as &quot;.
function shapeAttr(model: Record<string, unknown>, body = ""): string {
  return `<g class="sketch_shape" data-init_model="${JSON.stringify(model).replace(/"/g, "&quot;")}">${body}</g>`;
}

const imageBody = (id: number) =>
  `<g class="geometry" fill="#ffffff" stroke="#000000" stroke-width="0"><image x="0" y="0" width="210" height="210" xlink:href="https://iplan-uuc-production.s3.amazonaws.com/public/venue_sketch/shapes/${id}/original.png?1676444550" /></g>`;
const geometryBody = (fill: string) =>
  `<g class="geometry" fill="${fill}" stroke="#000000" stroke-width="16"><rect x="0" y="0" width="730.0" height="900.0" /></g><foreignObject class="shape_text_foreign_object" data-text_color="#ffffff"></foreignObject>`;
const background = [
  '<image class="main_image" x="0" y="0" width="7200.0" height="7200.0" xlink:href="https://iplan-uuc-production.s3.amazonaws.com/public/venue_sketch/sketches/1196_main.jpg?1" data-type="color"/>',
  '<image class="main_image" x="0" y="0" width="7200.0" height="7200.0" xlink:href="https://iplan-uuc-production.s3.amazonaws.com/public/venue_sketch/sketches/1196_print.jpg?2" data-type="black_white" />',
].join("\n");

const html = [
  background,
  shapeAttr({ x: 2048.05, y: 2591.89, rotate_angle: 0, height: 900, width: 730, seatable: false, shape_text: "רחבת ריקודים", z_index: 15, id: "1", name: "רחבת ריקודים" }, geometryBody("#d6d6d6")),
  shapeAttr({ x: 4832.96, y: 5444.03, rotate_angle: 0, height: 360, width: 289, seatable: false, shape_text: "", z_index: 21, id: "2", name: "חופה" }),
  shapeAttr({ x: 2177.21, y: 1906.83, rotate_angle: 0, height: 90, width: 420, seatable: false, shape_text: "בשר כפול", z_index: 123, id: "3", name: "מזנון מטבח פתוח 420/90" }, geometryBody("#006633")),
  shapeAttr({ x: 2829.71, y: 1892.72, rotate_angle: 0, height: 90, width: 300, seatable: false, shape_text: "סלטים", z_index: 143, id: "4", name: "מזנון מטבח פתוח 300/90" }),
  shapeAttr({ x: 2310.05, y: 3513.16, rotate_angle: 0, height: 206, width: 206, seatable: false, shape_text: "", z_index: 131, id: "5", name: "עמדת DJ" }),
  shapeAttr({
    x: 3302.43, y: 3339.5, rotate_angle: 180, height: 210, width: 210, seatable: true, shape_text: "", z_index: 39, id: "6",
    name: "שולחן עגול מפה - 9 כסאות", dimensions_without_chairs: false,
    table: { id: 1, num: 15, optioned: false, seats_count: 9, seated_total_guests_count: 7, seated_optioned_guests_count: 2 },
  }, imageBody(10422)),
  shapeAttr({
    x: 1026.32, y: 1700, rotate_angle: 0, height: 170, width: 391, seatable: true, shape_text: "", z_index: 136, id: "7",
    name: "שולחן הושבה 16", dimensions_without_chairs: true, width_without_chairs: 390, height_without_chairs: 90,
    table: { id: 2, num: 2, optioned: false, seats_count: 18, seated_total_guests_count: 0, seated_optioned_guests_count: 0 },
  }),
  // the same stand drawn twice in the same spot must not be listed twice
  shapeAttr({ x: 2829.71, y: 1892.72, rotate_angle: 0, height: 90, width: 300, seatable: false, shape_text: "סלטים", z_index: 144, id: "8", name: "מזנון מטבח פתוח 300/90" }),
].join("\n");

describe("parseSketchHtml", () => {
  it("reads every shape, including tables with their seat counts", () => {
    const sketch = parseSketchHtml(html);
    expect(sketch.shapes).toHaveLength(8);
    const table = sketch.shapes.find((shape) => shape.id === "6");
    expect(table).toMatchObject({ seatable: true, rotate_angle: 180, table: { num: 15, seats_count: 9, seated_total_guests_count: 7 } });
    expect(sketch.shapes.find((shape) => shape.id === "7")).toMatchObject({ width_without_chairs: 390, height_without_chairs: 90 });
  });

  it("reads how iPlan draws each shape and the hall's background image", () => {
    const sketch = parseSketchHtml(html);
    expect(sketch.background_url).toBe("https://iplan-uuc-production.s3.amazonaws.com/public/venue_sketch/sketches/1196_print.jpg");
    expect(sketch.shapes.find((shape) => shape.id === "6")).toMatchObject({ image_model_id: 10422 });
    expect(sketch.shapes.find((shape) => shape.id === "3")).toMatchObject({
      image_model_id: null,
      geometry: { tag: "rect", fill: "#006633", stroke: "#000000", stroke_width: 16 },
      text_color: "#ffffff",
    });
  });

  it("reads texture fills and the tile size they need", () => {
    const withPattern = [
      "<pattern id='pattern_65' patternUnits='userSpaceOnUse' width='100' height='100'><image/></pattern>",
      shapeAttr(
        { x: 0, y: 0, rotate_angle: 0, height: 90, width: 420, seatable: false, shape_text: "סלטים", z_index: 1, id: "9", name: "מזנון" },
        '<g class="geometry" fill="url(#pattern_65)" stroke="#000000" stroke-width="0"><rect x="0" y="0" width="420" height="90" /></g>',
      ),
    ].join("\n");
    const sketch = parseSketchHtml(withPattern);
    expect(sketch.patterns).toEqual([{ id: 65, width: 100, height: 100 }]);
    const assets = { background: null, images: new Map<number, string>(), patterns: new Map([[65, "data:image/jpeg;base64,CCCC"]]) };
    expect(renderSketchSvg(sketch, assets)).toContain('<pattern id="pattern_65"');
    // without the texture picture the stand is tinted instead of left unfilled
    expect(renderSketchSvg(sketch, { ...assets, patterns: new Map() })).toContain('fill="#cfe3cf"');
  });

  it("never accepts a picture from a host other than iPlan's asset bucket", () => {
    const evil = '<image class="main_image" xlink:href="https://evil.example.com/x.jpg" data-type="black_white"/>';
    expect(parseSketchHtml(evil).background_url).toBeNull();
  });

  it("ignores a broken attribute and a page without a sketch", () => {
    expect(parseSketchHtml('<g class="sketch_shape" data-init_model="{not json"></g>').shapes).toEqual([]);
    expect(parseSketchHtml("<html></html>").shapes).toEqual([]);
  });
});

describe("sketchDraftFromSvg", () => {
  it("reads back the same tables and stands from the drawing kept on the event", () => {
    const sketch = parseSketchHtml(html);
    const fromSvg = sketchDraftFromSvg(renderSketchSvg(sketch));
    expect(fromSvg).toEqual(sketchDraft(sketch));
  });

  it("keeps the seated count including optioned guests and skips the dance floor", () => {
    const fromSvg = sketchDraftFromSvg(renderSketchSvg(parseSketchHtml(html)));
    expect(fromSvg.tables.find((t) => t.label === "15")).toEqual({ label: "15", capacity: 9, seated: 7 });
    expect(fromSvg.foodStands.map((s) => s.label)).toEqual(["בשר כפול", "סלטים"]);
  });

  it("returns nothing for a drawing with no captions", () => {
    expect(sketchDraftFromSvg("<svg></svg>")).toEqual({ tables: [], foodStands: [] });
  });
});

// A hall like the venue's: fish + chicken strips touching on the left, two
// separate stands on top, and a row of three touching strips on the right.
function stand(label: string, x: number, y: number, width = 40, height = 160, angle = 0) {
  return shapeAttr({ x, y, rotate_angle: angle, height, width, seatable: false, shape_text: label, z_index: 1, id: `${label}${x}${y}`, name: "מזנון" });
}

describe("neighbouring stands share a waiter", () => {
  const hall = [
    stand("דג", 200, 100),
    stand("עוף", 200, 260),
    stand("בשר כפול", 700, 50, 300, 40),
    stand("סלטים", 1200, 50, 300, 40),
    stand("בשר", 3000, 500, 40, 160),
    stand("עוף", 3000, 660, 40, 160),
    stand("דג", 3000, 820, 40, 160),
  ].join("\n");

  it("makes one stand of every touching pair, and leaves distant stands alone", () => {
    const labels = sketchDraft(parseSketchHtml(hall)).foodStands.map((s) => s.label);
    expect(labels).toEqual(["דג + עוף", "בשר כפול", "סלטים", "בשר + עוף", "דג"]);
  });

  it("keeps same-named stands apart when they are different stands", () => {
    const twoPairs = [stand("דג", 0, 0), stand("עוף", 0, 160), stand("דג", 2000, 0), stand("עוף", 2000, 160)].join("\n");
    expect(sketchDraft(parseSketchHtml(twoPairs)).foodStands.map((s) => s.label)).toEqual(["דג + עוף", "דג + עוף (2)"]);
  });

  it("pairs rotated strips by their real outline, not their bounding box", () => {
    // two diagonal strips lying side by side, plus a third far away whose
    // axis-aligned box would overlap theirs
    const diagonal = [stand("א", 0, 0, 40, 300, 45), stand("ב", 80, 0, 40, 300, 45), stand("ג", 190, 230, 40, 40)].join("\n");
    expect(sketchDraft(parseSketchHtml(diagonal)).foodStands.map((s) => s.label)).toEqual(["א + ב", "ג"]);
  });

  it("reads the same pairs back from the drawing kept on the event", () => {
    const sketch = parseSketchHtml(hall);
    const svg = renderSketchSvg(sketch);
    expect(svgHasStandGeometry(svg)).toBe(true);
    expect(sketchDraftFromSvg(svg).foodStands).toEqual(sketchDraft(sketch).foodStands);
  });

  it("puts the stands far from the tables in the reception; the raw bar is one stand, the corner stand its own", () => {
    const tableAt = (num: number, x: number, y: number) =>
      shapeAttr({
        x, y, rotate_angle: 0, height: 200, width: 200, seatable: true, shape_text: "", z_index: 1, id: `t${num}`, name: "שולחן עגול",
        table: { id: num, num, optioned: false, seats_count: 9, seated_total_guests_count: 0, seated_optioned_guests_count: 0 },
      });
    const both = [
      tableAt(1, 1000, 1000), tableAt(2, 1500, 1000), tableAt(3, 1000, 1500), tableAt(4, 1500, 1500),
      stand("דג", 800, 800), stand("עוף", 800, 960),
      // the reception area, far outside the hall: three strips in a row + one in the corner
      stand("בשר נא וטאקו", 6000, 6000, 300, 40), stand("דגים נאים", 6600, 6000, 300, 40),
      shapeAttr({ x: 6300, y: 6000, rotate_angle: 0, height: 40, width: 300, seatable: false, shape_text: "", z_index: 1, id: "mid", name: "מזנון" }),
      stand("מזרח תיכון", 6600, 5000, 300, 40),
    ].join("\n");
    const draft = sketchDraft(parseSketchHtml(both));
    expect(draft.foodStands).toEqual([
      { label: "בשר נא ודגים נאים", area: "reception" },
      { label: "מזרח תיכון", area: "reception" },
      { label: "דג + עוף", area: "hall" },
    ]);
    expect(sketchDraftFromSvg(renderSketchSvg(parseSketchHtml(both)))).toEqual(draft);
  });

  it("lists a stand with no caption as a nameless stand, and nothing else without one", () => {
    const unnamed = (x: number, name: string) =>
      shapeAttr({ x, y: 6000, rotate_angle: 0, height: 40, width: 300, seatable: false, shape_text: "", z_index: 1, id: `u${x}`, name });
    const tableAt = (num: number, x: number, y: number) =>
      shapeAttr({
        x, y, rotate_angle: 0, height: 200, width: 200, seatable: true, shape_text: "", z_index: 1, id: `t${num}`, name: "שולחן עגול",
        table: { id: num, num, optioned: false, seats_count: 9, seated_total_guests_count: 0, seated_optioned_guests_count: 0 },
      });
    const reception = [
      tableAt(1, 1000, 1000), tableAt(2, 1500, 1000), tableAt(3, 1000, 1500), tableAt(4, 1500, 1500),
      shapeAttr({ x: 6000, y: 6000, rotate_angle: 0, height: 40, width: 300, seatable: false, shape_text: "בשר נא וטאקו", z_index: 1, id: "a", name: "דלפק עץ" }),
      unnamed(6300, "דלפק עץ"), // same kind as a captioned stand
      shapeAttr({ x: 6600, y: 6000, rotate_angle: 0, height: 40, width: 300, seatable: false, shape_text: "דגים נאים", z_index: 1, id: "b", name: "דלפק עץ" }),
      unnamed(7000, "מזנון קטן"), // a buffet table
      unnamed(7400, "עמדת DJ"), // not a stand
    ].join("\n");
    const sketch = parseSketchHtml(reception);
    const draft = sketchDraft(sketch);
    expect(draft.foodStands.map((s) => s.label)).toEqual(["בשר נא ודגים נאים", "עמדה ללא שם"]);
    expect(draft.foodStands.every((s) => s.area === "reception")).toBe(true);
    expect(sketchDraftFromSvg(renderSketchSvg(sketch))).toEqual(draft);
  });

  it("merges the raw bar by name when no position is known", () => {
    const old = '<svg><text x="1" y="1">בשר נא וטאקו</text><text x="2" y="2">דגים נאים</text><text x="3" y="3">מזרח תיכון</text></svg>';
    expect(sketchDraftFromSvg(old).foodStands).toEqual([
      { label: "בשר נא ודגים נאים", area: "reception" },
      { label: "מזרח תיכון", area: "reception" },
    ]);
  });

  it("tells the usual reception stands by name when no position is known", () => {
    const old = '<svg><text x="1" y="1">דגים נאים</text><text x="2" y="2">מזרח תיכון</text><text x="3" y="3">סלטים</text></svg>';
    expect(sketchDraftFromSvg(old).foodStands).toEqual([
      { label: "דגים נאים", area: "reception" },
      { label: "מזרח תיכון", area: "reception" },
      { label: "סלטים", area: "hall" },
    ]);
  });

  it("lists stands of an older drawing (no positions) one by one", () => {
    const old = '<svg><text x="1" y="1">דג</text><text x="2" y="2">עוף</text><text x="3" y="3">דג</text></svg>';
    expect(svgHasStandGeometry(old)).toBe(false);
    expect(sketchDraftFromSvg(old).foodStands).toEqual([{ label: "דג", area: "hall" }, { label: "עוף", area: "hall" }]);
  });
});

describe("sketchDraft", () => {
  const draft = sketchDraft(parseSketchHtml(html));

  it("lists the tables in numeric order with capacity and seated guests", () => {
    expect(draft.tables).toEqual([
      { label: "2", capacity: 18, seated: 0 },
      { label: "15", capacity: 9, seated: 7 },
    ]);
  });

  it("treats captioned shapes as food stands, once each, and leaves out the dance floor", () => {
    expect(draft.foodStands).toEqual([{ label: "בשר כפול", area: "hall" }, { label: "סלטים", area: "hall" }]);
  });

  it("does not list the curtain (or the dance floor) as a stand", () => {
    const withCurtain = [
      html,
      shapeAttr({ x: 5, y: 5, rotate_angle: 0, height: 20, width: 400, seatable: false, shape_text: "וילון שחור - למחיצה", z_index: 1, id: "20", name: "וילון" }),
    ].join("\n");
    expect(sketchDraft(parseSketchHtml(withCurtain)).foodStands.map((s) => s.label)).toEqual(["בשר כפול", "סלטים"]);
  });

  it("totals the seated chairs and summarises the hall", () => {
    expect(seatedTotal(draft)).toBe(7);
    expect(sketchSummary(draft)).toBe("2 שולחנות (27 מקומות), 2 עמדות אוכל");
  });
});

describe("renderSketchSvg", () => {
  it("draws every shape with table numbers and food stand names", () => {
    const svg = renderSketchSvg(parseSketchHtml(html));
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).toContain(">15</text>");
    expect(svg).toContain(">בשר כפול</text>");
    expect(svg).toContain(">בשר כפול</text>");
    expect(svg).toContain("rotate(180");
  });

  it("shows how many are seated at each table, the way iPlan does", () => {
    const svg = renderSketchSvg(parseSketchHtml(html));
    expect(svg).toContain(">5+2/9</text>");
    expect(svg).toContain(">0/18</text>");
  });

  it("uses the shape's own picture and the background when they were fetched", () => {
    const assets = { background: "data:image/jpeg;base64,AAAA", images: new Map([[10422, "data:image/png;base64,BBBB"]]), patterns: new Map<number, string>() };
    const svg = renderSketchSvg(parseSketchHtml(html), assets);
    expect(svg).toContain('<image id="m10422"');
    expect(svg).toContain('<use href="#m10422"');
    expect(svg).toContain('href="data:image/jpeg;base64,AAAA"');
    // geometry shapes keep iPlan's own colours
    expect(svg).toContain('fill="#006633"');
  });

  it("still produces a valid drawing for an empty sketch", () => {
    expect(renderSketchSvg({ shapes: [], background_url: null, patterns: [] })).toContain("viewBox");
  });
});

describe("the invitations file", () => {
  // The layout of iPlan's invitations.xls: a title row above the real headers.
  const sheet = XLSX.utils.aoa_to_sheet([
    ["הזמנה עבור", "קבוצה וצד", "", "אורחים", "", "", ""],
    ["שם פרטי+שם משפחה", "צד", "קבוצה", "שולחן", "הושבו בשולחן", "הגיעו בפועל", ""],
    ["אביעד עקיבא", "חתן וכלה", "יובל - מילואים", "", 1, "", ""],
    ["אודי אחישר", "חתן וכלה", "משפחה גילה", "12", 2, "", ""],
    ["אודי חסדאי", "חתן וכלה", "מיקה", "", "", "", ""],
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "הזמנות");
  const buffer = Buffer.from(XLSX.write(workbook, { type: "buffer", bookType: "xls" }));

  it("maps to the same columns the manual guest import uses", () => {
    const parsed = parseExcelBuffer(buffer);
    const mapping = guessGuestMapping(parsed.headers);
    expect(mapping).toEqual({ name: "שם פרטי+שם משפחה", party_size: "הושבו בשולחן", seating_table: "שולחן" });
    expect(mapGuestRows(parsed.rows, mapping as { name: string; party_size: string; seating_table: string })).toEqual([
      { name: "אביעד עקיבא", party_size: 1, seating_table: null },
      { name: "אודי אחישר", party_size: 2, seating_table: "12" },
      { name: "אודי חסדאי", party_size: 0, seating_table: null },
    ]);
  });
});

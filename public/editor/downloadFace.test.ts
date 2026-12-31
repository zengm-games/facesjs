import { afterEach, expect, test, vi } from "vitest";
import { downloadFaceSvg } from "./downloadFace";

const createSvgElement = () => {
  const attributes: Record<string, string> = {
    version: "1.2",
    width: "100%",
    height: "100%",
    viewBox: "0 0 400 600",
  };
  const element = {
    setAttribute(name: string, value: string) {
      attributes[name] = value;
    },
    cloneNode() {
      const clone = createSvgElement();
      for (const [name, value] of Object.entries(attributes)) {
        clone.setAttribute(name, value);
      }
      return clone;
    },
    get outerHTML() {
      const attributesString = Object.entries(attributes)
        .map(([name, value]) => ` ${name}="${value}"`)
        .join("");
      return `<svg${attributesString}><g></g></svg>`;
    },
  };
  return element;
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("downloads a standalone SVG document with an XML namespace", async () => {
  const svg = createSvgElement();
  const wrapper = {
    children: [svg],
    get innerHTML() {
      return svg.outerHTML;
    },
  } as unknown as HTMLDivElement;

  let downloadedBlob: Blob | undefined;
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => {
    downloadedBlob = blob as Blob;
    return "blob:mock";
  });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  const anchor = {
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    click: vi.fn(),
    remove: vi.fn(),
  };
  vi.stubGlobal("document", { createElement: vi.fn(() => anchor) });

  downloadFaceSvg(wrapper);

  expect(downloadedBlob).toBeDefined();
  const svgString = await downloadedBlob!.text();
  expect(svgString).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svgString).toContain('viewBox="0 0 400 600"');
});

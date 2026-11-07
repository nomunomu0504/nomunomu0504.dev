/**
 * Sätteri hast plugin for Markdown content: a paragraph that holds nothing but one image is
 * turned into a <figure>, and the image title (`![alt](./shot.png "Caption")`) becomes its
 * <figcaption>. The <img> is re-emitted inside the new <figure> (minus the title), and Astro's own
 * image marker, which runs after user plugins, still picks it up for optimisation.
 *
 * Inline images (an image next to text in the same paragraph) are left untouched.
 */

type HastText = { type: 'text'; value: string };
type HastElement = {
  type: 'element';
  tagName: string;
  properties?: Record<string, unknown>;
  children: HastNode[];
};
type HastNode = HastText | HastElement | { type: string };

interface VisitorContext {
  setProperty(node: Readonly<HastNode>, key: string, value: unknown): void;
  replaceNode(node: Readonly<HastNode>, newNode: HastNode | HastNode[]): void;
}

function isElement(node: HastNode, tagName?: string): node is HastElement {
  return node.type === 'element' && (tagName === undefined || (node as HastElement).tagName === tagName);
}

function isBlankText(node: HastNode): boolean {
  return node.type === 'text' && (node as HastText).value.trim() === '';
}

export function figureImages() {
  return {
    name: 'figure-images',
    element: {
      filter: ['p'],
      visit(node: Readonly<HastElement>, ctx: VisitorContext) {
        const content = node.children.filter((child) => !isBlankText(child));
        const [img] = content;
        if (content.length !== 1 || !img || !isElement(img, 'img')) return;

        // Rebuild the <img> without its title so the caption is not repeated as a tooltip. A fresh
        // node (rather than setProperty) keeps the attribute out of Astro's image marker entirely.
        const { title, ...properties } = img.properties ?? {};
        const children: HastNode[] = [{ type: 'element', tagName: 'img', properties, children: [] }];
        if (typeof title === 'string' && title.trim() !== '') {
          children.push({
            type: 'element',
            tagName: 'figcaption',
            properties: {},
            children: [{ type: 'text', value: title.trim() }],
          });
        }
        ctx.replaceNode(node, { type: 'element', tagName: 'figure', properties: {}, children });
      },
    },
  };
}

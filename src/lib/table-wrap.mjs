// Sätteri (Astro's Markdown processor) plugin: wraps every Markdown table in
// <div class="tbl"> so wide tables scroll sideways inside their own box on
// phones instead of making the whole page scroll.
export default {
  name: 'bbd-table-wrap',
  element: {
    filter: ['table'],
    visit(node, ctx) {
      ctx.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['tbl'] }, children: [] });
    },
  },
};

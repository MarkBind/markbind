import { markdownIt as md } from '../lib/markdown-it/index.js';

export class MarkdownProcessor {
  baseDocId: string;
  docId: number;
  // The file being processed, for log messages.
  filePath?: string;

  constructor(docId: string) {
    // markdown-it-footnotes state
    this.baseDocId = docId; // encapsulates footnotes in externals (<panel src="...">)
    this.docId = 0; // encapsulates footnotes in <include>s
  }

  renderMd(text: string) {
    return md.render(text, {
      docId: this.docId ? `${this.baseDocId}${this.docId}` : this.baseDocId,
      filePath: this.filePath,
    });
  }

  renderMdInline(text: string) {
    return md.renderInline(text, this.docId
      ? { docId: `${this.baseDocId}${this.docId}` }
      : { docId: this.baseDocId });
  }
}

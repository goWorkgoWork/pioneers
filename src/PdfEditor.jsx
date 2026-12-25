import { useRef, useState } from 'react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

export default function PdfEditor() {
  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [status, setStatus] = useState('请选择一个 PDF 文件开始修改。');
  const [text, setText] = useState('Pioneers');
  const [pageNumber, setPageNumber] = useState(1);
  const [title, setTitle] = useState('');
  const bytesRef = useRef(null);
  const mergeInputRef = useRef(null);

  async function loadPdf(file) {
    if (!file) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      bytesRef.current = bytes;
      setFileName(file.name);
      setPageCount(doc.getPageCount());
      setTitle(doc.getTitle() || '');
      setStatus(`已载入 ${file.name}，共 ${doc.getPageCount()} 页。`);
    } catch (error) {
      setStatus(`载入失败：${error.message}`);
    }
  }

  async function applyChange(action, successMessage) {
    if (!bytesRef.current) {
      setStatus('请先选择 PDF 文件。');
      return;
    }
    try {
      const doc = await PDFDocument.load(bytesRef.current);
      await action(doc);
      const saved = await doc.save();
      bytesRef.current = saved;
      setPageCount(doc.getPageCount());
      setStatus(successMessage);
    } catch (error) {
      setStatus(`修改失败：${error.message}`);
    }
  }

  function addText() {
    applyChange(async (doc) => {
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const index = Math.min(Math.max(pageNumber - 1, 0), doc.getPageCount() - 1);
      const page = doc.getPage(index);
      const { width } = page.getSize();
      page.drawText(text || 'Pioneers', {
        x: width / 2 - font.widthOfTextAtSize(text || 'Pioneers', 18) / 2,
        y: 36,
        size: 18,
        font,
        color: rgb(0.85, 0.2, 0.2),
        opacity: 0.75,
      });
    }, '文字已添加到所选页面底部。注意：内置字体仅支持英文和数字。');
  }

  function rotatePage() {
    applyChange(async (doc) => {
      const index = Math.min(Math.max(pageNumber - 1, 0), doc.getPageCount() - 1);
      const page = doc.getPage(index);
      page.setRotation(degrees((page.getRotation().angle + 90) % 360));
    }, '所选页面已旋转 90 度。');
  }

  function deletePage() {
    applyChange(async (doc) => {
      if (doc.getPageCount() <= 1) throw new Error('只剩一页，不能删除。');
      const index = Math.min(Math.max(pageNumber - 1, 0), doc.getPageCount() - 1);
      doc.removePage(index);
    }, '所选页面已删除。');
  }

  function setMetadataTitle() {
    applyChange(async (doc) => {
      doc.setTitle(title);
      doc.setProducer('Pioneers PDF Editor');
    }, 'PDF 标题已更新。');
  }

  async function mergePdf(file) {
    if (!file || !bytesRef.current) return;
    try {
      const doc = await PDFDocument.load(bytesRef.current);
      const other = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const pages = await doc.copyPages(other, other.getPageIndices());
      pages.forEach((page) => doc.addPage(page));
      bytesRef.current = await doc.save();
      setPageCount(doc.getPageCount());
      setStatus(`已合并 ${file.name}，现在共 ${doc.getPageCount()} 页。`);
    } catch (error) {
      setStatus(`合并失败：${error.message}`);
    }
  }

  function download() {
    if (!bytesRef.current) {
      setStatus('请先选择 PDF 文件。');
      return;
    }
    const blob = new Blob([bytesRef.current], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName.replace(/\.pdf$/i, '') + '-modified.pdf';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('修改后的 PDF 已开始下载。');
  }

  return (
    <section className="pdf-editor">
      <h2>PDF 文件修改器</h2>
      <p>在浏览器本地处理，不上传服务器。可以加文字、旋转、删页、合并和改标题。</p>
      <label className="file-picker">
        选择 PDF
        <input type="file" accept="application/pdf" onChange={(e) => loadPdf(e.target.files[0])} />
      </label>
      {fileName && <p className="file-info">{fileName} · {pageCount} 页</p>}
      <div className="controls">
        <label>
          页码
          <input type="number" min="1" value={pageNumber} onChange={(e) => setPageNumber(Number(e.target.value))} />
        </label>
        <label>
          添加文字（英文/数字）
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label>
          PDF 标题
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
      </div>
      <div className="actions">
        <button onClick={addText}>添加文字</button>
        <button onClick={rotatePage}>旋转本页</button>
        <button onClick={deletePage}>删除本页</button>
        <button onClick={setMetadataTitle}>设置标题</button>
        <button onClick={() => mergeInputRef.current?.click()}>合并另一个 PDF</button>
        <input
          ref={mergeInputRef}
          type="file"
          accept="application/pdf"
          hidden
          onChange={(e) => mergePdf(e.target.files[0])}
        />
        <button className="primary" onClick={download}>下载修改后的 PDF</button>
      </div>
      <p className="status">{status}</p>
    </section>
  );
}

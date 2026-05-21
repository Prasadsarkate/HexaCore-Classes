import PDFReaderClient from "./PDFReaderClient";

import { getPDFs } from '@/services/api';

export async function generateStaticParams() {
  try {
    const pdfs = await getPDFs();
    const params = pdfs ? pdfs.map(p => ({ id: String(p.id) })) : [];
    return [{ id: 'id' }, ...params];
  } catch (error) {
    return [{ id: 'id' }];
  }
}

export default function PDFReaderPage() {
  return <PDFReaderClient />;
}

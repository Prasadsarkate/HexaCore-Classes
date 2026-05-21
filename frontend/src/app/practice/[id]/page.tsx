import MockTestClient from "./MockTestClient";

import { getMockTests } from '@/services/api';

export async function generateStaticParams() {
  try {
    const tests = await getMockTests();
    const params = tests ? tests.map(t => ({ id: String(t.id) })) : [];
    return [{ id: 'id' }, ...params];
  } catch (error) {
    return [{ id: 'id' }];
  }
}

export default function MockTestPage() {
  return <MockTestClient />;
}

import { Container } from '@/components/base/container/container';
import { WorkList } from '@/components/pages/work/work-list';
import { CaseStudy } from '@/components/pages/work/case-study';
import type { CaseId } from '@/content/work';

export function WorkPage({ id }: { id?: CaseId }) {
  return (
    <Container>{id ? <CaseStudy key={id} id={id} /> : <WorkList />}</Container>
  );
}

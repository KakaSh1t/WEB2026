import type { Lab } from '../labs';
import Container from './Container';

const Content = ({ lab }: { lab: Lab }) => {
  const Page = lab.component;

  return (
    <main className="content">
      <Container>
        <h2>
          Лабораторная работа {lab.id}: {lab.name}
        </h2>
        <Page />
      </Container>
    </main>
  );
};

export default Content;

import Layout from './components/Layout';
import Container from './components/Container';
import Button from './components/Button';
import './styles.css';

const App = () => {
  const handleClick = (name) => alert(`Нажата кнопка: ${name}`);

  return (
    <Layout>
      <Container>
        <h1>body</h1>
        <div className="card">
          <h3>Кнопки</h3>
          <div className="buttons">
            <Button onClick={() => handleClick('Primary')}>Primary</Button>
            <Button variant="secondary" onClick={() => handleClick('Secondary')}>
              Secondary
            </Button>
            <Button variant="success" onClick={() => handleClick('Success')}>
              Success
            </Button>
            <Button disabled>Disabled</Button>
          </div>
        </div>
      </Container>
    </Layout>
  );
};

export default App
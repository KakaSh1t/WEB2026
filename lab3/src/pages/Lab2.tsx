import Button from '../components/Button';
import Navigation from '../components/Navigation';

const handleClick = (name: string) => alert(`Нажата кнопка: ${name}`);

const Lab2 = () => (
  <>
    <h1>Hello World!</h1>

    <Navigation items={['Главная', 'О нас', 'Услуги', 'Контакты']} />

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
  </>
);

export default Lab2;

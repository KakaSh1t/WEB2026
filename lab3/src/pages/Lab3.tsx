const parts = [
  ['Header', 'шапка сайта'],
  ['Footer', 'подвал сайта'],
  ['Menu', 'меню со списком лабораторных работ'],
  ['Content', 'содержимое выбранной лабораторной работы'],
];

const Lab3 = () => (
  <div className="card">
    <h3>Компоненты страницы</h3>
    <ul>
      {parts.map(([name, description]) => (
        <li key={name}>
          <strong>{name}</strong> — {description}
        </li>
      ))}
    </ul>
  </div>
);

export default Lab3;

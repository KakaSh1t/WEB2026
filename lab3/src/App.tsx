import { useState } from 'react';
import Header from './components/Header';
import Menu from './components/Menu';
import Content from './components/Content';
import Footer from './components/Footer';
import { labs } from './labs';
import './styles.css';

const App = () => {
  const [activeId, setActiveId] = useState(labs[labs.length - 1].id);
  const lab = labs.find((l) => l.id === activeId) ?? labs[0];

  return (
    <div className="app">
      <Header />
      <div className="body">
        <Menu labs={labs} activeId={activeId} onSelect={setActiveId} />
        <Content lab={lab} />
      </div>
      <Footer />
    </div>
  );
};

export default App;

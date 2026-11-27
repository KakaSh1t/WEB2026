import React from 'react';
import { useTheme } from '../context/ThemeContext';

const AboutPage: React.FC = () => {
  const { theme } = useTheme();

  return (
    <div className={`about-page ${theme}`}>
      <div className="page-header">
        <h1>О лабораторной работе 4</h1>
        <p>Подробная информация о реализованных технологиях и подходах</p>
      </div>

      <div className="about-content">
        <section className="lab-overview">
          <h2>Обзор задания</h2>
          <div className="overview-card">
            <p>
              Лабораторная работа 4 направлена на изучение продвинутых концепций React:
              управления состоянием, жизненного цикла компонентов и маршрутизации.
            </p>
            <p>
              В рамках работы реализованы все основные требования без использования
              внешних библиотек, что позволяет глубже понять внутренние принципы работы React.
            </p>
          </div>
        </section>

        <section className="implemented-features">
          <h2>Реализованные функции</h2>

          <div className="feature-group">
            <h3>1. Смена темы оформления (React Context API)</h3>
            <ul>
              <li>Глобальное управление темой через Context API</li>
              <li>Автоматическое сохранение выбранной темы в localStorage</li>
              <li>Динамическое применение CSS-переменных</li>
              <li>Переключение между светлой и темной темами</li>
            </ul>
          </div>

          <div className="feature-group">
            <h3>2. React Hooks (useState и useEffect)</h3>
            <ul>
              <li>Демонстрация useState для управления состоянием</li>
              <li>Примеры useEffect для жизненного цикла компонента</li>
              <li>Синхронизация с localStorage через useEffect</li>
              <li>Cleanup функции для очистки ресурсов</li>
              <li>Отслеживание этапов mount, update, unmount</li>
            </ul>
          </div>

          <div className="feature-group">
            <h3>3. Маршрутизация (React Router)</h3>
            <ul>
              <li>Собственная реализация роутера без внешних библиотек</li>
              <li>Управление состоянием текущего маршрута</li>
              <li>Поддержка истории браузера (back/forward)</li>
              <li>Hash-based навигация</li>
              <li>Контекст для доступа к роутеру из любого компонента</li>
            </ul>
          </div>

          <div className="feature-group">
            <h3>4. Управление состоянием (Redux Pattern)</h3>
            <ul>
              <li>Собственная реализация store с observer pattern</li>
              <li>Actions для описания изменений состояния</li>
              <li>Reducers для обработки действий</li>
              <li>Хук useStore для работы с состоянием в компонентах</li>
              <li>Подписка на изменения состояния</li>
            </ul>
          </div>
        </section>

        <section className="technical-details">
          <h2>Технические детали</h2>

          <div className="tech-stack">
            <h3>Технологии</h3>
            <div className="tech-grid">
              <div className="tech-item">
                <h4>React 18</h4>
                <p>Современная версия React с поддержкой Concurrent Features</p>
              </div>
              <div className="tech-item">
                <h4>TypeScript</h4>
                <p>Статическая типизация для лучшей разработки</p>
              </div>
              <div className="tech-item">
                <h4>Custom Hooks</h4>
                <p>Пользовательские хуки для переиспользования логики</p>
              </div>
              <div className="tech-item">
                <h4>Local Storage</h4>
                <p>Постоянное хранение пользовательских настроек</p>
              </div>
            </div>
          </div>

          <div className="architecture">
            <h3>Архитектура</h3>
            <div className="arch-diagram">
              <div className="arch-component">
                <h4>Presentation Layer</h4>
                <p>Страницы и компоненты пользовательского интерфейса</p>
              </div>
              <div className="arch-component">
                <h4>Business Logic</h4>
                <p>Хуки и контексты для управления состоянием</p>
              </div>
              <div className="arch-component">
                <h4>Data Layer</h4>
                <p>Store, actions и reducers для управления данными</p>
              </div>
            </div>
          </div>
        </section>

        <section className="learning-objectives">
          <h2>Цели обучения</h2>

          <div className="objectives-list">
            <div className="objective">
              <h4>Изучение концепций</h4>
              <p>Понимание основных принципов работы React и его экосистемы</p>
            </div>
            <div className="objective">
              <h4>Практические навыки</h4>
              <p>Умение создавать собственные решения без готовых библиотек</p>
            </div>
            <div className="objective">
              <h4>Архитектурное мышление</h4>
              <p>Разделение ответственности и организация кода</p>
            </div>
            <div className="objective">
              <h4>Современные подходы</h4>
              <p>Работа с современными возможностями React 18</p>
            </div>
          </div>
        </section>

        <section className="challenges">
          <h2>Решенные задачи</h2>

          <div className="challenge-list">
            <div className="challenge">
              <h4>Синхронизация состояния</h4>
              <p>Реализация паттерна observer для автоматического обновления компонентов</p>
            </div>
            <div className="challenge">
              <h4>Навигация без библиотек</h4>
              <p>Создание роутера с поддержкой истории браузера</p>
            </div>
            <div className="challenge">
              <h4>Глобальное состояние</h4>
              <p>Управление темой через Context API с побочными эффектами</p>
            </div>
            <div className="challenge">
              <h4>Жизненный цикл</h4>
              <p>Демонстрация всех этапов жизни компонента через useEffect</p>
            </div>
          </div>
        </section>

        <section className="conclusion">
          <h2>Заключение</h2>
          <div className="conclusion-card">
            <p>
              Данная лабораторная работа демонстрирует глубокое понимание React и его
              основных концепций. Реализация всех функций без внешних библиотек показывает
              знание внутренних принципов работы фреймворка.
            </p>
            <p>
              Полученные навыки применимы в реальных проектах и помогают лучше понимать
              работу популярных библиотек вроде Redux и React Router.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AboutPage;

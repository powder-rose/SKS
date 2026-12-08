import styles from './Home.module.css';

const steps = [
  { title: 'Выберите продукцию', description: 'Определите направление или опишите задачу.' },
  {
    title: 'Передайте требования',
    description: 'Добавьте позиции, количество и технические файлы.',
  },
  { title: 'Получите предложение', description: 'Обсудите комплектность и условия.' },
  {
    title: 'Согласуйте поставку',
    description: 'Уточните порядок взаимодействия и получения продукции.',
  },
];

export function WorkSteps() {
  return (
    <section className="section">
      <div className="container">
        <p className="eyebrow">Порядок работы</p>
        <h2 className={styles.sectionTitle}>От задачи — к поставке</h2>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

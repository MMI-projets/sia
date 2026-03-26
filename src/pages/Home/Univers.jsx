import React from 'react';
import styles from '../../styles/nosUnivers.module.css';
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import blakeMortimer from '../../assets/image/blake-mortimer.jpg';
import cigarePharaon from '../../assets/image/les-cigares-du-pharaon.jpeg';

const NosUnivers = () => {
  return (
    <>
      <SiteNavbar backgroundColor="transparent" />
      <div className={styles.container}>
        <header className={styles.header}>
          <h1>NOS UNIVERS</h1>
        </header>

        <main className={styles.content}>
          {/* Section 1951 - Blake et Mortimer */}
          <section className={`${styles.section} ${styles['section-reverse']}`}>
            <div className={styles['text-content']}>
              <h2 className={styles.year}>1951</h2>
              <p>
                Blake et Mortimer est une célèbre série de bande dessinée franco-belge créée en 1946 par Edgar P. Jacobs, publié dans le Journal de Tintin. Elle met en scène deux héros britanniques complémentaires : le capitaine Francis Blake, agent des services secrets, et le professeur Philip Mortimer, scientifique et aventurier. Les récits mêlent enquête, science-fiction et exploration dans un style « ligne claire » inspiré d'Hergé, mais avec des intrigues particulièrement denses et documentées.
                Parmi les aventures majeures, Le Mystère de la Grande Pyramide (1950-1954) entraîne Mortimer en Égypte sur la piste d'un mystérieux papyrus lié au pharaon Akhenaton. Une simple étude archéologique vire à l'enquête périlleuse : une organisation secrète convoite un antique secret enfoui sous Gizeh. Blake et Mortimer doivent en percer le mystère avant qu'il ne tombe entre de mauvaises mains.
              </p>
            </div>
            <div className={styles['image-container']}>
              <img src={blakeMortimer} alt="Le Mystère de la Grande Pyramide" className={styles['comic-cover']} />
              <h3 className={styles['comic-title']}>BLAKE ET MORTIMER</h3>
            </div>
          </section>

          {/* Section 1934 & 1955 - Tintin */}
          <section className={styles.section}>
            <div className={styles['image-container']}>
              <img src={cigarePharaon} alt="Les Cigares du Pharaon" className={styles['comic-cover']} />
              <h3 className={styles['comic-title']}>TINTIN ET LES CIGARES DU PHARAON</h3>
            </div>
            <div className={styles['text-content']}>
              <h2 className={styles.year}>1934 & 1955</h2>
              <p>
                Les Aventures de Tintin est une célèbre série de bande dessinée créée par le belge Hergé, dont le jeune reporter apparaît pour la première fois en 1929 dans Le Petit Vingtième. Suivant Tintin et son chien Milou dans des enquêtes à travers le monde, la série mêle mystère, aventure et humour dans un style « ligne claire » qui en a fait l'une des BD les plus influentes du XXᵉ siècle.
                Parmi ces aventures, Les Cigares du pharaon (feuilleton 1932-1934, puis album) débute en Égypte, où Tintin découvre un tombeau mystérieux qui l'entraîne dans une enquête internationale sur un réseau de trafic d'opium. De l'Égypte à l'Inde, l'histoire enchaîne sociétés secrètes, poursuites et énigmes antiques. L'album introduit également les célèbres détectives Dupond et Dupont.
                En 1955, Hergé redessine et met en couleur l'intégralité de l'histoire pour l'adapter au format moderne des éditions Casterman. Cette version remaniée, plus courte et graphiquement cohérente avec les albums d'après-guerre, est aujourd'hui la plus connue.
              </p>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default NosUnivers;
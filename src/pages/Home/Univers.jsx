import React from 'react';
import styles from '../../styles/nosUnivers.module.css';
import SiteNavbar from "../../components/nav-bar/SiteNavbar";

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
                <strong>Blake et Mortimer</strong> est une célèbre série de bande dessinée franco-belge créée en 1946 par 
                Edgar P. Jacobs et publiée pour la première fois dans le Journal de Tintin...
              </p>
              <p>
                Parmi les aventures les plus marquantes figure <em>Le Mystère de la Grande Pyramide</em>, 
                publiée en épisodes entre 1950 et 1954 avant de paraître en album...
              </p>
            </div>
            <div className={styles['image-container']}>
              {/* <img src={require('../../assets/image/blake-mortimer.jpg')} alt="Le Mystère de la Grande Pyramide" className={styles['comic-cover']} /> */}
              <h3 className={styles['comic-title']}>BLAKE ET MORTIMER</h3>
            </div>
          </section>

          {/* Section 1934 & 1955 - Tintin */}
          <section className={styles.section}>
            <div className={styles['image-container']}>
              {/* <img src={require('../../assets/image/les-cigares-du-pharaon.jpeg')} alt="Les Cigares du Pharaon" className={styles['comic-cover']} /> */}
              <h3 className={styles['comic-title']}>TINTIN ET LES CIGARES DU PHARAON</h3>
            </div>
            <div className={styles['text-content']}>
              <h2 className={styles.year}>1934 & 1955</h2>
              <p>
                <em>Les Aventures de Tintin</em> est une célèbre série de bande dessinée créée par le dessinateur belge Hergé. 
                Les aventures du jeune reporter apparaissent pour la première fois en 1929...
              </p>
              <p>
                Parmi ces aventures figure <em>Les Cigares du pharaon</em>, d'abord publiée en feuilleton entre 1932 et 1934...
              </p>
              <p>
                En 1955, l'histoire est entièrement redessinée et mise en couleur par Hergé pour s'adapter au format des albums modernes...
              </p>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default NosUnivers;
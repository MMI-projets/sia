import React from 'react';
import styles from '../../styles/nosUnivers.module.css';
import SiteNavbar from "../../components/nav-bar/SiteNavbar";
import {useTranslation} from "react-i18next";

const NosUnivers = () => {
    const {t} = useTranslation();
    return (
        <>
            <SiteNavbar backgroundColor="transparent"/>
            <div className={styles.container}>
                <header className={styles.header}>
                    <h1>{t("univers.title")}</h1>
                </header>

                <main className={styles.content}>
                    {/* Section 1951 - Blake et Mortimer */}
                    <section className={`${styles.section} ${styles['section-reverse']}`}>
                        <div className={styles['text-content']}>
                            <h2 className={styles.year}>1951</h2>
                            <p>
                                {t("univers.b&mdesc_one")}
                            </p>
                            <br/>
                            <p>
                                {t("univers.b&mdesc_two")}
                            </p>
                        </div>
                        <div className={styles['image-container']}>
                            <img src={"/assets/img/cover-blake-mortimer.webp"}
                                 alt=""
                                 className={styles['comic-cover']}/>
                            <h3 className={styles['comic-title']}>{t("blakeMortimer.bdTitle")}</h3>
                        </div>
                    </section>

                    {/* Section 1934 & 1955 - Tintin */}
                    <section className={styles.section}>
                        <div className={styles['image-container']}>
                            <img src={"/assets/img/les-cigares-du-pharaon.webp"} alt=""
                                 className={styles['comic-cover']}/>
                            <h3 className={styles['comic-title']}>{t("tintin.bdTitle")}</h3>
                        </div>
                        <div className={styles['text-content']}>
                            <h2 className={styles.year}>1934 & 1955</h2>
                            <p>
                                {t("univers.tintin.p1")}
                            </p>
                            <br/>
                            <p>
                                {t("univers.tintin.p2")}
                            </p>
                            <br/>
                            <p>
                                {t("univers.tintin.p3")}
                            </p>
                        </div>
                    </section>
                </main>
            </div>
        </>
    );
};

export default NosUnivers;
import StatStyle from "./StatisticCard.module.css";

const THEME_CLASS = {
    blue: StatStyle.themeBlue,
    green: StatStyle.themeGreen,
    orange: StatStyle.themeOrange,
};

const StatisticCard = ({title, value, unit, icon, theme = "blue"}) => {
    const iconThemeClass = THEME_CLASS[theme] || StatStyle.themeBlue;

    return (
        <article className={StatStyle.card}>
            <header className={StatStyle.header}>
                <div className={`${StatStyle.icon} ${iconThemeClass}`}>
                    {icon}
                </div>
                <h2 className={StatStyle.title}>{title}</h2>
            </header>
            <p className={StatStyle.value}>
                {value}
                <span className={StatStyle.unit}>{unit}</span>
            </p>
        </article>
    );
}

export default StatisticCard;
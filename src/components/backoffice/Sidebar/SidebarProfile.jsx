import SidebarStyle from './Sidebar.module.css';
import clsx from "clsx";

const SidebarProfile = ({fullName, role}) => {
    return (
        <div className={SidebarStyle.sidebarProfile}>
            <img src="/assets/img/pfp-default.webp" alt="" className={SidebarStyle.sidebarProfilePfp}/>
            <div className={SidebarStyle.sidebarProfileInfo}>
                <h3 className={SidebarStyle.profileTitle}>{fullName}</h3>
                <span className={clsx(SidebarStyle.badge, SidebarStyle.badgeGreen)}>{role}</span>
            </div>
        </div>
    );
}

export default SidebarProfile;
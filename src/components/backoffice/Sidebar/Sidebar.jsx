import SidebarStyle from './Sidebar.module.css';
import {HomeIcon, UserIcon} from '@heroicons/react/24/solid'
import clsx from "clsx";
import {NavLink} from "react-router";

const Sidebar = () => {

    const menuItems = [{
        name: "Home", icon: <HomeIcon className={SidebarStyle.sidebarIcon}/>, href: "/backoffice"
    }, {
        name: "Users", icon: <UserIcon className={SidebarStyle.sidebarIcon}/>, href: "/backoffice/users"
    }];

    return (<nav
            className={SidebarStyle.sidebar}>
            <ul className={SidebarStyle.sidebarMenu}>
                {menuItems.map((item) => (<li key={item.href} className={SidebarStyle.sidebarMenuItem}>
                        <NavLink
                            to={item.href}
                            end={item.href === "/backoffice"}
                            className={({isActive}) => clsx(
                                SidebarStyle.sidebarMenuItemLink,
                                isActive && SidebarStyle.active
                            )}
                        >
                            {item.icon}
                            <span className={SidebarStyle.sidebarMenuItemName}>
                                {item.name}
                            </span>
                        </NavLink>
                    </li>))}
            </ul>
            <div className={SidebarStyle.sidebarProfile}>
                <img src="/assets/img/pfp-default.webp" alt="" className={SidebarStyle.sidebarProfilePfp}/>
                <div className={SidebarStyle.sidebarProfileInfo}>
                    <h3 className={SidebarStyle.profileTitle}>John Doe</h3>
                    <span className={clsx(SidebarStyle.badge, SidebarStyle.badgeGreen)}>Admin</span>
                </div>
            </div>
        </nav>);
}

export default Sidebar;
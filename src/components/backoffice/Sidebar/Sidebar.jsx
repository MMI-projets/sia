import SidebarStyle from './Sidebar.module.css';
import {HomeIcon, UserIcon, TicketIcon} from '@heroicons/react/24/solid'
import clsx from "clsx";
import {NavLink} from "react-router";
import SidebarProfile from "./SidebarProfile.jsx";

const Sidebar = () => {

    const menuItems = [{
        name: "Home", icon: <HomeIcon className={SidebarStyle.sidebarIcon}/>, href: "/backoffice"
    }, {
        name: "Users", icon: <UserIcon className={SidebarStyle.sidebarIcon}/>, href: "/backoffice/users"
    }, {
        name: "Réservations", icon: <TicketIcon className={SidebarStyle.sidebarIcon}/>, href: "/backoffice/bookings"
    }];

    const getFullName = () => {
        try {
            const account = JSON.parse(localStorage.getItem('account'));
            if (!account) return '';
            return `${account.name ?? ''} ${account.surname ?? ''}`.trim();
        } catch {
            return '';
        }
    };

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
        <SidebarProfile fullName={getFullName()} role={localStorage.getItem('role')}/>
    </nav>);
}

export default Sidebar;
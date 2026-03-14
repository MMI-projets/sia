import './Sidebar.css'
import {HomeIcon, UserIcon} from '@heroicons/react/24/solid'
import clsx from "clsx";
import {NavLink} from "react-router";

const Sidebar = () => {

    const menuItems = [
        {
            name: "Home",
            icon: <HomeIcon className={"sidebar-icon"}/>,
            href: "/backoffice"
        },
        {
            name: "Users",
            icon: <UserIcon className={"sidebar-icon"}/>,
            href: "/backoffice/users"
        }
    ];

    return (
        <aside
            className="sidebar">
            <ul className={"sidebar-menu"}>
                <li className={clsx("sidebar-menu__item")}>
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            end={item.href === "/backoffice"} // Home actif seulement sur /backoffice exact
                            className={({ isActive }) =>
                                clsx("sidebar-menu__item__link", isActive && "active")
                            }
                        >
                            {item.icon}
                            {item.name}
                        </NavLink>
                    ))}
                </li>
            </ul>
            <div className={"sidebar-profile"}>
                <img src="/assets/img/pfp-default.webp" alt="" className={"sidebar-profile__pfp"}/>
                <div className="sidebar-profile__info">
                    <h3 className={"profile__title"}>John Doe</h3>
                    <span className={"badge badge__green"}>Admin</span>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
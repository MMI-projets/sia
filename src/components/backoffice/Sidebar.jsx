const Sidebar = () => {
    return (
        <aside
            className="sidebar">
            <h2>SIA Admin</h2>
            <ul>
                <li>
                    <a href="/backoffice/main">

                        Dashboard
                    </a>
                </li>
                <li>
                    <a href="/backoffice/products">
                        Products
                    </a>
                </li>
                <li>
                    <a href="/backoffice/orders">
                        Orders
                    </a>
                </li>
                <li>
                    <a href="/backoffice/customers">
                        Customers
                    </a>
                </li>
                <li>
                    <a href="/backoffice/reports">
                        Reports
                    </a>
                </li>
                <li>
                    <a href="/backoffice/settings">
                        Settings
                    </a>
                </li>
            </ul>
        </aside>
    );
}

export default Sidebar;
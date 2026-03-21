import Table from '../../components/backoffice/Table/Table';
import UsersTable from "../../components/backoffice/Users/UsersTable.jsx";

const Users = () => {
    return (
        <div className={"backoffice-content"}>
            <h1 className={"backoffice-content__title"}>Users</h1>
            <p className={"backoffice-content__description"}>Manage SIA's users. <br/> You can view, edit, and delete user accounts, as well as assign roles and permissions.</p>
            <UsersTable/>
        </div>
    );
}

export default Users;
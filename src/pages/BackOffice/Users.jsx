import Table from '../../components/backoffice/Table/Table';
import UsersTable from "../../components/backoffice/Users/UsersTable.jsx";
import PageHeader from "../../components/backoffice/PageHeader/PageHeader.jsx";

const Users = () => {
    return (
        <div className={"backoffice-content"}>
            <PageHeader title={"Users"} description={"Manage users and their permissions"} btnIconName={"plus"} btnAction={() => alert("Add user")}/>
            <UsersTable/>
        </div>
    );
}

export default Users;
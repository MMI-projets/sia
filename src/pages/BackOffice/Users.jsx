import UsersTable from "../../components/backoffice/Users/UsersTable.jsx";
import PageHeader from "../../components/backoffice/PageHeader/PageHeader.jsx";
import BackOfficeSection from "../../components/backoffice/BackOfficeSection";

const Users = () => {
    return (
        <div className="backoffice-content">
            <PageHeader
                title="Users"
                description="Manage users and their permissions"
                btnIconName="plus"
                btnAction={() => alert("Add user")}
            />

            <BackOfficeSection>
                <UsersTable />
            </BackOfficeSection>
        </div>
    );
}

export default Users;
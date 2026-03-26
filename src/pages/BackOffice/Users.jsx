import BackOfficeSection from "../../components/backoffice/BackOfficeSection";

const Users = () => {
    return (
        <BackOfficeSection title="Users" description="Manage your users here.">
            <p className={"backoffice-content__description"}>User management tools will appear in this section.</p>
        </BackOfficeSection>
    );
}

export default Users;
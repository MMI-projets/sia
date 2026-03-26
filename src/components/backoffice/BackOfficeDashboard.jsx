import BackOfficeSection from "./BackOfficeSection";

const BackOfficeDashboard = () => {
    return (
        <BackOfficeSection title="Dashboard" description="Overview of activity and key indicators.">
            <p className="backoffice-dashboard-intro">Your dashboard widgets can be plugged in here.</p>
        </BackOfficeSection>
    );
};

export default BackOfficeDashboard;
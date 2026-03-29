import React from 'react';
import BackOfficeLayout from "../../components/backoffice/BackOfficeLayout.jsx";
import {Outlet} from "react-router";

const BackOfficeHome = () => {
    return (
        <>
            <BackOfficeLayout>
                <Outlet />
            </BackOfficeLayout>
        </>
    )
}

export default BackOfficeHome
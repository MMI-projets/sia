import React from 'react';
import BackOfficeLayout from "../../components/backoffice/BackOfficeLayout.jsx";
import {Outlet} from "react-router";

function BackOfficeHome() {
    return (
        <>
            <BackOfficeLayout>
                <Outlet />
            </BackOfficeLayout>
        </>
    )
}

export default BackOfficeHome
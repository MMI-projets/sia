import React from 'react';
import PageHeader from "../../components/backoffice/PageHeader/PageHeader.jsx";
import BookingsTable from "../../components/backoffice/Bookings/BookingsTable.jsx";

const Bookings = () => {
    return (
        <>
            <PageHeader 
                title={"Réservations"} 
                description={"Liste complète de toutes les réservations"}
            />
            <section>
                <BookingsTable />
            </section>
        </>
    );
}

export default Bookings;


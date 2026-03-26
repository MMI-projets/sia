import React from "react";

export default function TicketingView(props) {
  return (
    <div>
      <h2>Ticketing V2 - Vue principale</h2>
      {/* À personnaliser selon les besoins du projet */}
      <pre>{JSON.stringify(props, null, 2)}</pre>
    </div>
  );
}

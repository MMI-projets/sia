const BackOfficeLayout = ({ children }) => {
  return (
    <div className="backoffice-layout">
      <header className="backoffice-header">
        <h1>Back Office</h1>
      </header>
      <main className="backoffice-content">
        {children}
      </main>
    </div>
  );
};

export default BackOfficeLayout;
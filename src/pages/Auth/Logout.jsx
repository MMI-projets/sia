const Logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');

  window.location.href = '/login';
  return null;
}

export default Logout;
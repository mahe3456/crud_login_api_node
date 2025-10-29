const db = require('./db');


async function getAllUsers() {
  const [rows] = await db.query('SELECT * FROM userinfo');
  return rows;
}


async function addUser(name, email, password) {
  try {
    await db.query(
      'INSERT INTO userinfo (name, email, password) VALUES (?, ?, ?)',
      [name, email, password]
    );
    return { success: true, message: 'User added successfully!' };
  } catch (err) {
    console.error('❌ Error adding user:', err.message);
    throw new Error('Error adding user');
  }
}


async function updateUser(id, name, email, password) {
  const [result] = await db.query(
    'UPDATE userinfo SET name=?, email=?, password=? WHERE id=?',
    [name, email, password, id]
  );
  return result.affectedRows
    ? { success: true, message: 'User updated successfully!' }
    : { success: false, message: 'User not found' };
}


async function deleteUser(id) {
  const [result] = await db.query('DELETE FROM userinfo WHERE id=?', [id]);
  return result.affectedRows
    ? { success: true, message: 'User deleted successfully!' }
    : { success: false, message: 'User not found' };
}

module.exports = { getAllUsers, addUser, updateUser, deleteUser };

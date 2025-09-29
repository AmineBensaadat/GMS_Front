import api from './index';

// Get all members
export const getMembers = async () => {
  try {
    const res = await api.get('/members');
    return res.data;
  } catch (err) {
    console.error('Error fetching members:', err);
    return [];
  }
};

// Add member
export const addMember = async (member) => {
  try {
    const res = await api.post('/members', member);
    return res.data;
  } catch (err) {
    console.error('Error adding member:', err);
    throw err;
  }
};

// Update member
export const updateMember = async (id, member) => {
  try {
    const res = await api.put(`/members/${id}`, member);
    return res.data;
  } catch (err) {
    console.error('Error updating member:', err);
    throw err;
  }
};

// Delete member
export const deleteMember = async (id) => {
  try {
    const res = await api.delete(`/members/${id}`);
    return res.data;
  } catch (err) {
    console.error('Error deleting member:', err);
    throw err;
  }
};

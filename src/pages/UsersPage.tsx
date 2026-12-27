import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ManagedUser, UserRole, UserStatus } from '../types';

const PAGE_SIZE = 6;

export const UsersPage: React.FC = () => {
  const { users, addUser, updateUser, deleteUser } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'role' | 'joinedDate'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);

  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<UserRole>('Member');
  const [formDept, setFormDept] = useState('Operations');
  const [formStatus, setFormStatus] = useState<UserStatus>('Active');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== query) {
      setQuery(qParam);
      setPage(1);
    }
    if (searchParams.get('new') === '1') {
      openCreateModal();
      searchParams.delete('new');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => {
        if (roleFilter !== 'All' && u.role !== roleFilter) return false;
        if (statusFilter !== 'All' && u.status !== statusFilter) return false;
        if (
          q &&
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.department.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const cmp = a[sortBy].localeCompare(b[sortBy]);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [users, query, roleFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (col: 'name' | 'role' | 'joinedDate') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setFormName('');
    setFormEmail('');
    setFormRole('Member');
    setFormDept('Operations');
    setFormStatus('Active');
    setFormError('');
    setFormOpen(true);
  };

  const openEditModal = (user: ManagedUser) => {
    setEditingUser(user);
    setFormName(user.name);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormDept(user.department);
    setFormStatus(user.status);
    setFormError('');
    setFormOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim()) {
      setFormError('Name and email address are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (editingUser) {
      updateUser(editingUser.id, {
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        department: formDept,
        status: formStatus,
      });
    } else {
      addUser({
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        department: formDept,
        status: formStatus,
      });
    }
    setFormOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteUser(deleteTarget.id);
    setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    setDeleteTarget(null);
  };

  const toggleSelectAll = () => {
    const pageIds = pageItems.map((u) => u.id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    selectedIds.forEach((id) => deleteUser(id));
    setSelectedIds([]);
  };

  const resetFilters = () => {
    setQuery('');
    setRoleFilter('All');
    setStatusFilter('All');
    setPage(1);
    setSearchParams({});
  };

  const statusBadge = (status: UserStatus) => {
    if (status === 'Active') return 'badge-success';
    if (status === 'Invited') return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className="animate-fade-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">
            Manage team members, roles, and access permissions ({filtered.length} total).
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={16} /> Add User
        </button>
      </div>

      <div className="card">
        <div
          className="card-header"
          style={{ flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}
        >
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', flex: 1 }}>
            <div style={{ position: 'relative', minWidth: 230, flex: '1 1 240px', maxWidth: 340 }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="search"
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search by name, email, department..."
                aria-label="Search users"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              aria-label="Filter by role"
              className="form-select"
              style={{ width: 155 }}
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Analyst">Analyst</option>
              <option value="Member">Member</option>
            </select>

            <select
              aria-label="Filter by status"
              className="form-select"
              style={{ width: 155 }}
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Invited">Invited</option>
              <option value="Suspended">Suspended</option>
            </select>

            {(query || roleFilter !== 'All' || statusFilter !== 'All') && (
              <button type="button" className="btn btn-ghost" onClick={resetFilters}>
                Reset Filters
              </button>
            )}
          </div>

          {selectedIds.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                {selectedIds.length} selected
              </span>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleBulkDelete}>
                <Trash2 size={14} /> Delete Selected
              </button>
            </div>
          )}
        </div>

        <div className="table-wrap">
          <table className="data-table" aria-label="Users directory table">
            <thead>
              <tr>
                <th style={{ width: 42 }}>
                  <input
                    type="checkbox"
                    aria-label="Select all users on page"
                    checked={
                      pageItems.length > 0 &&
                      pageItems.every((u) => selectedIds.includes(u.id))
                    }
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'inherit',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      padding: 0,
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                    }}
                  >
                    User <ArrowUpDown size={13} />
                  </button>
                </th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('role')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'inherit',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      padding: 0,
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                    }}
                  >
                    Role <ArrowUpDown size={13} />
                  </button>
                </th>
                <th>Department</th>
                <th>Status</th>
                <th>
                  <button
                    type="button"
                    onClick={() => toggleSort('joinedDate')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'inherit',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      cursor: 'pointer',
                      padding: 0,
                      textTransform: 'uppercase',
                      fontSize: '0.75rem',
                    }}
                  >
                    Joined <ArrowUpDown size={13} />
                  </button>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
                    No users match your current search or filter criteria.
                  </td>
                </tr>
              ) : (
                pageItems.map((u) => (
                  <tr key={u.id} data-testid={`user-row-${u.id}`}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${u.name}`}
                        checked={selectedIds.includes(u.id)}
                        onChange={() => toggleSelectOne(u.id)}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {u.email}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-primary">{u.role}</span>
                    </td>
                    <td>{u.department}</td>
                    <td>
                      <span className={`badge ${statusBadge(u.status)}`}>{u.status}</span>
                    </td>
                    <td>
                      <div>{u.joinedDate}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {u.lastActive}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        aria-label={`Edit ${u.name}`}
                        onClick={() => openEditModal(u)}
                      >
                        <Edit2 size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        aria-label={`Delete ${u.name}`}
                        onClick={() => setDeleteTarget(u)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            padding: '14px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Showing{' '}
            <strong>
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </strong>{' '}
            of <strong>{filtered.length}</strong> users
          </div>

          <nav aria-label="Users pagination" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                className={`btn btn-sm ${num === safePage ? 'btn-primary' : 'btn-secondary'}`}
                aria-current={num === safePage ? 'page' : undefined}
                onClick={() => setPage(num)}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={15} />
            </button>
          </nav>
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {formOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
        >
          <div className="modal-dialog">
            <div className="modal-header">
              <h2 id="user-modal-title" style={{ margin: 0, fontSize: '1.1rem' }}>
                {editingUser ? 'Edit User' : 'Add New User'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close dialog"
                onClick={() => setFormOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveUser}>
              <div className="modal-body">
                {formError && (
                  <div
                    role="alert"
                    style={{
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--danger-soft)',
                      color: 'var(--danger)',
                      fontSize: '0.84rem',
                      marginBottom: 14,
                    }}
                  >
                    {formError}
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="modal-user-name" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="modal-user-name"
                    type="text"
                    className="form-input"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Jordan Taylor"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="modal-user-email" className="form-label">
                    Email Address
                  </label>
                  <input
                    id="modal-user-email"
                    type="email"
                    className="form-input"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="jordan.taylor@meridian.io"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label htmlFor="modal-user-role" className="form-label">
                      Role
                    </label>
                    <select
                      id="modal-user-role"
                      className="form-select"
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value as UserRole)}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Analyst">Analyst</option>
                      <option value="Member">Member</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="modal-user-status" className="form-label">
                      Status
                    </label>
                    <select
                      id="modal-user-status"
                      className="form-select"
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as UserStatus)}
                    >
                      <option value="Active">Active</option>
                      <option value="Invited">Invited</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label htmlFor="modal-user-dept" className="form-label">
                    Department
                  </label>
                  <select
                    id="modal-user-dept"
                    className="form-select"
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value)}
                  >
                    <option value="Operations">Operations</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Product">Product</option>
                    <option value="Design">Design</option>
                    <option value="Finance">Finance</option>
                    <option value="Sales">Sales</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Support">Support</option>
                  </select>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="modal-dialog" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 id="delete-modal-title" style={{ margin: 0, fontSize: '1.05rem' }}>
                Delete User
              </h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close dialog"
                onClick={() => setDeleteTarget(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                Are you sure you want to remove <strong>{deleteTarget.name}</strong> (
                {deleteTarget.email})? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={confirmDelete}>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

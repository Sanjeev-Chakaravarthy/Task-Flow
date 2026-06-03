import { useState } from 'react';
import { HiOutlineTrash } from 'react-icons/hi2';
import { RoleBadge } from '../ui/Badge';
import Pagination from '../ui/Pagination';
import ConfirmDialog from '../ui/ConfirmDialog';
import { formatDate } from '../../utils/helpers';
import { toast } from 'react-toastify';

export default function UserTable({
  users,
  pagination,
  onPageChange,
  onDelete,
  loading,
}) {
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDelete(deleteTarget._id || deleteTarget.id);
      toast.success('User deleted successfully');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-700/50">
                <th className="text-left px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-dark-400">
                  Name
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-dark-400">
                  Email
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-dark-400">
                  Role
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-dark-400">
                  Joined
                </th>
                <th className="text-right px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-dark-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700/30">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-dark-700 rounded w-32" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-dark-700 rounded w-48" /></td>
                    <td className="px-6 py-4"><div className="h-6 bg-dark-700 rounded-full w-16" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-dark-700 rounded w-24" /></td>
                    <td className="px-6 py-4"><div className="h-8 bg-dark-700 rounded w-8 ml-auto" /></td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-dark-500">
                    No users found
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user._id || user.id}
                    className="hover:bg-dark-800/30 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                          <span className="text-[10px] font-bold text-white">
                            {(user.name || '?').charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span className="font-medium text-dark-100">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-dark-400">{user.email}</td>
                    <td className="px-6 py-4">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-6 py-4 text-dark-400">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setDeleteTarget(user)}
                        className="p-2 rounded-lg text-dark-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete user"
                      >
                        <HiOutlineTrash className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="border-t border-dark-700/50 px-6 py-3">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete User"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </>
  );
}

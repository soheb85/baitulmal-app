"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Search, Trash2, UserCheck, Users } from "lucide-react";
import { deleteUser, getAllUsers, updateUserAdmin } from "@/app/actions/userActions";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { askConfirm, showMessage } from "@/components/ui/Feedback";
import { SwitchField } from "@/components/ui/Field";
import IconButton from "@/components/ui/IconButton";
import ListSkeleton from "@/components/ui/ListSkeleton";
import Modal from "@/components/ui/Modal";
import NavigationLoader from "@/components/ui/NavigationLoader";
import PageBody from "@/components/ui/PageBody";
import PageHeader from "@/components/ui/PageHeader";
import Pagination from "@/components/ui/Pagination";
import Segmented from "@/components/ui/Segmented";
import TextField from "@/components/ui/TextField";
import { useBackNavigation } from "@/hooks/useBackNavigation";
import { getPageCount } from "@/lib/pagination";

type User = {
  _id: string;
  name: string;
  username: string;
  email: string;
  role: "ADMIN" | "USER";
  isApproved: boolean;
  hasCollectionAccess: boolean;
  canSubmitCollection: boolean;
  canApproveCollection: boolean;
};
type Tab = "ALL" | "PENDING" | "ACTIVE";

const PAGE_SIZE = 12;

export default function UserManagementPage() {
  const { isNavigating, handleBack } = useBackNavigation("/");
  const [users, setUsers] = useState<User[] | null>(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<Tab>("ALL");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<User | null>(null);
  const [saving, setSaving] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await getAllUsers());
    } catch {
      showMessage("Could not load the users. Please reload the page.");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the server answers
    loadUsers();
  }, [loadUsers]);

  const change = (values: Partial<User>) => setEditing((prev) => prev && { ...prev, ...values });

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    const result = await updateUserAdmin(editing._id, editing);
    setSaving(false);
    if (!result.success) return showMessage(result.message);
    setEditing(null);
    showMessage(result.message, "success");
    await loadUsers();
  };

  const handleDelete = async (user: User) => {
    const confirmed = await askConfirm(`Are you sure? ${user.name} will be permanently removed.`, { confirmLabel: "Yes, delete", danger: true });
    if (!confirmed) return;
    const result = await deleteUser(user._id);
    if (!result.success) return showMessage(result.message);
    showMessage(result.message, "success");
    await loadUsers();
  };

  if (isNavigating) return <NavigationLoader message="Just a moment..." />;

  const all = users ?? [];
  const pendingCount = all.filter((user) => !user.isApproved).length;
  const text = search.trim().toLowerCase();
  const visible = all.filter(
    (user) =>
      (tab === "ALL" || user.isApproved === (tab === "ACTIVE")) &&
      [user.name, user.username, user.email].some((value) => value?.toLowerCase().includes(text))
  );
  const currentPage = Math.min(page, getPageCount(visible.length, PAGE_SIZE));

  return (
    <div className="w-full">
      <PageHeader title="Users" subtitle="Staff accounts and permissions" onBack={() => handleBack()} />

      <PageBody>
        <div className="grid lg:grid-cols-[1fr_26rem] lg:items-end gap-3">
          <TextField
            label="Search"
            icon={Search}
            placeholder="Name, username or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Segmented
            label="Show"
            value={tab}
            onChange={(value) => {
              setTab(value);
              setPage(1);
            }}
            options={[
              { value: "ALL", label: `All (${all.length})` },
              { value: "PENDING", label: `Pending (${pendingCount})` },
              { value: "ACTIVE", label: `Active (${all.length - pendingCount})` },
            ]}
          />
        </div>

        {!users && <ListSkeleton />}
        {users && visible.length === 0 && <EmptyState icon={Users} title="No users found" />}

        <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE).map((user) => (
            <li key={user._id} className="surface flex flex-col p-4">
              <div className="flex items-start gap-3">
                <Avatar name={user.name} />
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold leading-snug text-gray-900 dark:text-white break-words">{user.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400 break-all">{user.username}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 break-all">{user.email}</p>
                </div>
              </div>
              <div className="my-3 flex flex-wrap gap-1.5">
                <Badge tone={user.isApproved ? "green" : "amber"}>{user.isApproved ? "Active" : "Pending"}</Badge>
                <Badge tone={user.role === "ADMIN" ? "purple" : "gray"}>{user.role === "ADMIN" ? "Admin" : "Volunteer"}</Badge>
                {user.hasCollectionAccess && <Badge tone="blue">Collections</Badge>}
                {user.canSubmitCollection && <Badge tone="blue">Submits</Badge>}
                {user.canApproveCollection && <Badge tone="blue">Approves</Badge>}
              </div>
              <div className="mt-auto flex gap-2">
                <Button
                  variant={user.isApproved ? "secondary" : "primary"}
                  icon={user.isApproved ? Pencil : UserCheck}
                  className="min-h-11 rounded-xl"
                  onClick={() => setEditing({ ...user })}
                >
                  {user.isApproved ? "Permissions" : "Review & approve"}
                </Button>
                <IconButton icon={Trash2} label={`Delete ${user.name}`} className="text-red-600 dark:text-red-400" onClick={() => handleDelete(user)} />
              </div>
            </li>
          ))}
        </ul>
        {visible.length > PAGE_SIZE && <Pagination page={currentPage} pageSize={PAGE_SIZE} total={visible.length} onPageChange={setPage} />}
      </PageBody>

      <Modal open={editing !== null} onClose={() => !saving && setEditing(null)} label="Permissions" layout="wide">
        {editing && (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-bold break-words">{editing.name}</h2>
              <p className="text-base text-gray-500 dark:text-gray-400 break-all">{editing.username}</p>
            </div>
            <SwitchField label="Account approved" description="May log in to the app" checked={editing.isApproved} onChange={(isApproved) => change({ isApproved })} />
            <div>
              <p className="mb-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">Role</p>
              <Segmented
                label="Role"
                value={editing.role}
                onChange={(role) => change({ role })}
                options={[{ value: "USER", label: "Volunteer" }, { value: "ADMIN", label: "Admin" }]}
              />
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Collections</p>
              <SwitchField label="View collections" checked={editing.hasCollectionAccess} onChange={(hasCollectionAccess) => change({ hasCollectionAccess })} />
              <SwitchField label="Submit challans" checked={editing.canSubmitCollection} onChange={(canSubmitCollection) => change({ canSubmitCollection })} />
              <SwitchField label="Approve challans" checked={editing.canApproveCollection} onChange={(canApproveCollection) => change({ canApproveCollection })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" disabled={saving} onClick={() => setEditing(null)}>Cancel</Button>
              <Button loading={saving} onClick={handleSave}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

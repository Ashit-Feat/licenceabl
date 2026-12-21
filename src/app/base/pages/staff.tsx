import { useAuth } from "@/app/auth/hook/use-auth"
import type { StaffUserResponse } from "@/app/auth/types/data"
import { FormErrorAlert } from "@/components/shared/form-error-alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { LICENSING_PERMISSION } from "@/lib/permissions"
import {
  EnvelopeSimpleIcon,
  KeyIcon,
  PencilSimpleIcon,
  PlusIcon,
  ShieldIcon,
  UserGearIcon,
} from "@phosphor-icons/react"
import { useState } from "react"
import {
  CreateStaffDialog,
  EditStaffDialog,
  EditStaffRolesDialog,
  PasswordResetDialog,
  ResendInviteDialog,
} from "../components/form/staff-dialogs"
import { PageHeader } from "../components/shared/page-header"
import { PageWrapper } from "../components/shared/page-wrapper"
import { BASE_ROUTE } from "../const/route"
import { useStaffUsers } from "../hook/use-staff"
import { useSetBreadcrumb } from "../hook/use-set-breadcrumb"

export function StaffPage() {
  useSetBreadcrumb([
    { label: "Dashboard", href: BASE_ROUTE.base },
    { label: "Staff Users" },
  ])

  const { hasPermission, identity } = useAuth()
  const canManage = hasPermission(LICENSING_PERMISSION.STAFF_MANAGE)
  const staffQuery = useStaffUsers()

  const [createOpen, setCreateOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<StaffUserResponse | null>(null)
  const [rolesUser, setRolesUser] = useState<StaffUserResponse | null>(null)
  const [resetUser, setResetUser] = useState<StaffUserResponse | null>(null)
  const [inviteUser, setInviteUser] = useState<StaffUserResponse | null>(null)

  return (
    <PageWrapper>
      <PageHeader
        title="Staff Users"
        description="Manage local Agentabl licensing staff accounts, RBAC roles, and password resets."
        icon={<UserGearIcon />}
      >
        {canManage && (
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <PlusIcon className="size-4" />
            Invite Staff
          </Button>
        )}
      </PageHeader>

      <FormErrorAlert error={staffQuery.error} />

      {staffQuery.isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Spinner className="size-6" />
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Staff Member</TableHead>
                <TableHead>Roles</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>MFA</TableHead>
                <TableHead>Last Login</TableHead>
                {canManage && (
                  <TableHead className="text-right">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {(staffQuery.data ?? []).map((member) => {
                const isSelf = identity?.subject === member.id
                return (
                  <TableRow key={member.id}>
                    <TableCell>
                      <div className="font-medium">
                        {member.display_name}
                        {isSelf && (
                          <Badge variant="outline" className="ml-2 text-xs">
                            You
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {member.email}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs whitespace-normal">
                      <div className="flex flex-wrap gap-1">
                        {member.roles.length > 0 ? (
                          member.roles.map((role) => (
                            <Badge
                              key={role}
                              variant="outline"
                              className="font-mono text-xs"
                            >
                              {role}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No roles
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge
                          variant={member.is_active ? "default" : "secondary"}
                        >
                          {member.is_active ? "Active" : "Inactive"}
                        </Badge>
                        {member.password_change_required && (
                          <Badge variant="outline">PW Reset Req</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={member.mfa_enabled ? "default" : "secondary"}
                      >
                        {member.mfa_enabled ? "Enabled" : "Not Set"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {member.last_login_at
                        ? new Date(member.last_login_at).toLocaleString()
                        : "Never"}
                    </TableCell>
                    {canManage && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            title="Edit user"
                            onClick={() => setEditingUser(member)}
                          >
                            <PencilSimpleIcon className="size-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            title="Manage roles"
                            disabled={isSelf}
                            onClick={() => setRolesUser(member)}
                          >
                            <ShieldIcon className="size-4" />
                          </Button>
                          {member.is_active &&
                            (!member.last_login_at ||
                              member.password_change_required) && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                title="Resend invitation email"
                                onClick={() => setInviteUser(member)}
                              >
                                <EnvelopeSimpleIcon className="size-4" />
                              </Button>
                            )}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            title="Send password reset email"
                            onClick={() => setResetUser(member)}
                          >
                            <KeyIcon className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {createOpen && (
        <CreateStaffDialog open={createOpen} onOpenChange={setCreateOpen} />
      )}
      {editingUser && (
        <EditStaffDialog
          key={editingUser.id}
          staffUser={editingUser}
          open={Boolean(editingUser)}
          onOpenChange={(open) => {
            if (!open) {
              setEditingUser(null)
            }
          }}
        />
      )}
      {rolesUser && (
        <EditStaffRolesDialog
          key={rolesUser.id}
          staffUser={rolesUser}
          open={Boolean(rolesUser)}
          onOpenChange={(open) => {
            if (!open) {
              setRolesUser(null)
            }
          }}
        />
      )}
      {inviteUser && (
        <ResendInviteDialog
          key={inviteUser.id}
          staffUser={inviteUser}
          open={Boolean(inviteUser)}
          onOpenChange={(open) => {
            if (!open) {
              setInviteUser(null)
            }
          }}
        />
      )}
      {resetUser && (
        <PasswordResetDialog
          key={resetUser.id}
          staffUser={resetUser}
          open={Boolean(resetUser)}
          onOpenChange={(open) => {
            if (!open) {
              setResetUser(null)
            }
          }}
        />
      )}
    </PageWrapper>
  )
}

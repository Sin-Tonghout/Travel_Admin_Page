import { Switch } from "@/components/ui/switch/Switch";
import { usePrefs } from "@/features/notifications/hooks/useNotifications";
import { kindMeta } from "@/features/notifications/lib/meta";
import { kinds } from "@/features/notifications/lib/stores";
import { useCurrentUser } from "@/hooks/useAuth";
import { canAccess } from "@/lib/permissions";

export function PreferencesView() {
  const user = useCurrentUser();
  const { prefs, setPref } = usePrefs();
  const allowed = kinds.filter((k) => canAccess(user.role, kindMeta[k].module));

  return (
    <div className="space-y-4">
      <section className="overflow-x-auto rounded-xl border border-border bg-surface">
        <table className="w-full min-w-[480px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="px-5 py-3 font-semibold">When this happens</th>
              <th scope="col" className="px-3 py-3 text-center font-semibold">In the app</th>
              <th scope="col" className="px-3 py-3 text-center font-semibold">By email</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {allowed.map((kind) => {
              const meta = kindMeta[kind];
              const Icon = meta.icon;
              return (
                <tr key={kind}>
                  <th scope="row" className="px-5 py-4 text-left font-normal">
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span>
                        <span className="block font-semibold">{meta.label}</span>
                        <span className="block text-xs text-foreground-muted">{meta.description}</span>
                      </span>
                    </span>
                  </th>
                  <td className="px-3 py-4 text-center">
                    <Switch
                      checked={prefs[kind].inApp}
                      onCheckedChange={(v) => setPref(kind, "inApp", v)}
                      aria-label={`${meta.label} in the app`}
                    />
                  </td>
                  <td className="px-3 py-4 text-center">
                    <Switch
                      checked={prefs[kind].email}
                      onCheckedChange={(v) => setPref(kind, "email", v)}
                      aria-label={`${meta.label} by email`}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <p className="text-xs text-foreground-muted">
        These choices are saved for your account on this device and apply right away. Emails are only sent once the
        backend is connected (Phase 10), so the email switches are recorded but nothing is sent yet. You only see the
        types your role can open.
      </p>
    </div>
  );
}
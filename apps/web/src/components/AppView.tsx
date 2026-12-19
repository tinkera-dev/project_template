import { Button } from "@workspace/ui/components/button";
import { useAppRegistry } from "../stores/registry";

/**
 * Placeholder view for the active app. Real app surfaces (Todo, …) mount
 * here as they are built; until then the registry entry describes itself.
 */
export function AppView() {
  const apps = useAppRegistry((s) => s.apps);
  const activeAppId = useAppRegistry((s) => s.activeAppId);
  const closeApp = useAppRegistry((s) => s.closeApp);
  const app = apps.find((candidate) => candidate.id === activeAppId);

  if (!app) return null;

  return (
    <section className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
      <p className="text-sm tracking-widest text-muted-foreground uppercase">应用市场</p>
      <h1 className="text-4xl font-bold tracking-tight">{app.title}</h1>
      <p className="text-muted-foreground">{app.description}</p>
      <Button variant="outline" className="mt-4" onClick={closeApp}>
        返回搜索
      </Button>
    </section>
  );
}

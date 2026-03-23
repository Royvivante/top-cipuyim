import { getThemeConfig, getDraftTheme } from "@/lib/actions/theme";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import { DesignEditorClient } from "./design-editor-client";

export default async function DesignPage() {
  const [publishedTheme, draftTheme] = await Promise.all([
    getThemeConfig(),
    getDraftTheme(),
  ]);

  return (
    <DesignEditorClient
      publishedTheme={publishedTheme ?? DEFAULT_THEME}
      draftTheme={draftTheme}
    />
  );
}

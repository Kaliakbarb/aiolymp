import type { Monaco } from "@monaco-editor/react";

/**
 * Name of the shared Monaco theme. Pass this to every `<Editor theme>` and
 * register it once via `defineIntegrityMonacoTheme` in `beforeMount`.
 */
export const INTEGRITY_MONACO_THEME = "integrity-dark";

/**
 * Aligns the Monaco editor chrome with the app's zinc / emerald
 * monitoring-console palette. Syntax tokens are inherited from `vs-dark`
 * (left readable and untouched); only the editor surfaces, gutter, cursor,
 * selection, and scrollbars are retinted so the editor reads as part of the
 * app rather than a foreign panel.
 *
 * Hex values mirror the CSS custom properties in `globals.css`
 * (`--background`, `--foreground`, `--muted-foreground`, `--primary`).
 */
export function defineIntegrityMonacoTheme(monaco: Monaco): void {
  monaco.editor.defineTheme(INTEGRITY_MONACO_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#0b0b0d",
      "editor.foreground": "#f4f4f5",
      "editorGutter.background": "#0b0b0d",
      "editorLineNumber.foreground": "#3f3f46",
      "editorLineNumber.activeForeground": "#a1a1aa",
      "editorCursor.foreground": "#34d399",
      "editor.selectionBackground": "#34d39926",
      "editor.inactiveSelectionBackground": "#34d39914",
      "editor.lineHighlightBackground": "#ffffff08",
      "editor.lineHighlightBorder": "#00000000",
      "editorIndentGuide.background1": "#ffffff0a",
      "editorIndentGuide.activeBackground1": "#ffffff1f",
      "editorWhitespace.foreground": "#ffffff14",
      "editorWidget.background": "#161618",
      "editorWidget.border": "#ffffff14",
      "editorBracketMatch.background": "#34d39926",
      "editorBracketMatch.border": "#34d39955",
      "scrollbar.shadow": "#00000000",
      "scrollbarSlider.background": "#ffffff14",
      "scrollbarSlider.hoverBackground": "#ffffff24",
      "scrollbarSlider.activeBackground": "#ffffff33",
    },
  });
}

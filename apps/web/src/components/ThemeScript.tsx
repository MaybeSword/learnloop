const THEME_INIT_SCRIPT = `(function () {
  try {
    var raw = window.localStorage.getItem("plinth.web.settings.v1");
    var parsed = raw ? JSON.parse(raw) : null;
    var theme = parsed && typeof parsed.theme === "string" ? parsed.theme : "system";
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    var useDark = theme === "dark" || (theme === "system" && prefersDark);
    document.documentElement.classList.toggle("dark", useDark);
    if (parsed && parsed.reducedMotion === true) {
      document.documentElement.classList.add("reduced-motion");
    }
  } catch (e) {}
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />;
}

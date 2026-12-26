import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "build", "bin", "ezdavai.exe");
if (!existsSync(src)) {
  console.error("No existe el ejecutable. Ejecuta antes: wails build -skipbindings");
  process.exit(1);
}

const localAppData = process.env.LOCALAPPDATA ?? join(process.env.USERPROFILE, "AppData", "Local");
const destDir = join(localAppData, "Programs", "ezdavai");
const dest = join(destDir, "ezdavai.exe");
mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);
console.log(`App instalada en ${dest}`);

// En esta máquina WebView2 falla al arrancar desde la carpeta de Documents;
// por eso el ejecutable se instala en LocalAppData y se enlaza desde Inicio.
try {
  const { APPDATA } = process.env;
  if (APPDATA) {
    const shortcut = join(APPDATA, "Microsoft", "Windows", "Start Menu", "Programs", "ezdavai · Ruso desde cero.lnk");
    const quote = (value) => `'${value.replace(/'/g, "''")}'`;
    const script = [
      "$shell = New-Object -ComObject WScript.Shell",
      `$shortcut = $shell.CreateShortcut(${quote(shortcut)})`,
      `$shortcut.TargetPath = ${quote(dest)}`,
      `$shortcut.WorkingDirectory = ${quote(destDir)}`,
      `$shortcut.IconLocation = ${quote(`${dest},0`)}`,
      "$shortcut.Description = 'Aprende ruso desde cero con ezdavai'",
      "$shortcut.Save()",
    ].join("; ");
    execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], { stdio: "ignore" });
    console.log("Acceso directo en el menú Inicio actualizado.");
  }
} catch {
  console.warn("La app se instaló, pero no se pudo crear el acceso directo del menú Inicio.");
}

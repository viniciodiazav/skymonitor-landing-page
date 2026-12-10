import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const standaloneDir = path.join(rootDir, ".next", "standalone");

console.log("🚀 Paso 1: Compilando Next.js en modo standalone...");
execSync("npm run build", { stdio: "inherit", cwd: rootDir });

console.log("\n📦 Paso 2: Copiando archivos estáticos y configuración...");

// 1. Copiar public/ a .next/standalone/public
const publicSrc = path.join(rootDir, "public");
const publicDest = path.join(standaloneDir, "public");
if (fs.existsSync(publicSrc)) {
  fs.cpSync(publicSrc, publicDest, { recursive: true });
  console.log("  ✓ Carpeta public/ copiada a .next/standalone/public");
}

// 2. Copiar .next/static a .next/standalone/.next/static
const staticSrc = path.join(rootDir, ".next", "static");
const staticDest = path.join(standaloneDir, ".next", "static");
if (fs.existsSync(staticSrc)) {
  fs.cpSync(staticSrc, staticDest, { recursive: true });
  console.log("  ✓ Carpeta .next/static copiada a .next/standalone/.next/static");
}

// 3. Copiar variables de entorno a .env en standalone
const envLocalPath = path.join(rootDir, ".env.local");
const envDestPath = path.join(standaloneDir, ".env");
if (fs.existsSync(envLocalPath)) {
  fs.copyFileSync(envLocalPath, envDestPath);
  console.log("  ✓ Variables de entorno copiadas a .env");
}

// 4. Crear archivo .htaccess para Apache Reverse Proxy
const htaccessContent = `<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Permitir renovación de certificados SSL Let's Encrypt
  RewriteCond %{REQUEST_URI} ^/\\.well-known/acme-challenge [NC]
  RewriteRule .* - [L]

  # Redirigir peticiones al servidor Node.js en puerto 3000
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
</IfModule>

<IfModule mod_proxy.c>
  ProxyPreserveHost On
  ProxyRequests Off
</IfModule>
`;
fs.writeFileSync(path.join(standaloneDir, ".htaccess"), htaccessContent);
console.log("  ✓ Archivo .htaccess para Apache creado");

// 5. Empaquetar todo en un archivo .zip para subirlo fácilmente
const zipFile = path.join(rootDir, "deploy-hostinger.zip");
if (fs.existsSync(zipFile)) {
  fs.unlinkSync(zipFile);
}

console.log("\n🗜️ Paso 3: Creando deploy-hostinger.zip...");
try {
  execSync(`cd "${standaloneDir}" && zip -rq "${zipFile}" .`, {
    stdio: "inherit",
  });
  console.log(`\n🎉 ¡Listo! Se ha generado tu archivo:`);
  console.log(`   -> deploy-hostinger.zip`);
} catch (e) {
  console.warn("No se pudo crear el .zip automáticamente. Los archivos están listos en .next/standalone/");
}

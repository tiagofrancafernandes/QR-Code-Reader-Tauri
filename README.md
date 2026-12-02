# QR Code Reader (Tauri v2 + Vue 3 + Tailwind CSS v4)

Aplicativo mobile (Android) e desktop construído com **Tauri v2**, **Vue 3**, **Vue Router** e **Tailwind CSS v4**, com recursos nativos para leitura de QR Codes via **câmera** ou **gerenciador de arquivos** e histórico persistente com **favoritos**, **labels**, **tags** e **filtros**.

---

## Funcionalidades

- **Leitura via Câmera (ao vivo)**: captura de frames com `getUserMedia` + `jsQR`.
- **Leitura via Arquivo (Gerenciador de Arquivos Nativo)**: seleção de imagens (`png`, `jpg`, `jpeg`, `webp`, `bmp`, `gif`) usando `@tauri-apps/plugin-dialog` e leitura via `@tauri-apps/plugin-fs`.
- **Detecção automática de tipo**: `URL`, `Wi-Fi`, `E-mail`, `Telefone`, `SMS`, `Geo` e `Texto`.
- **Histórico Persistente**: salvo localmente com `@tauri-apps/plugin-store` (`qr-history.json`).
- **Organização**: favoritar itens, editar labels, adicionar/remover tags e excluir registros.
- **Filtros**: busca por valor, label ou tag, filtro por tipo e filtro de favoritos.

---

## Pré-requisitos

### Geral
- **Node.js** 20+ e **npm**
- **Rust** (`rustup`, `cargo`, `rustc`)

### Linux (Ubuntu / Debian)
Para compilar e executar este projeto com **Tauri v2** no Linux (Ubuntu 22.04, 24.04 ou derivados), instale as bibliotecas de desenvolvimento do sistema (GTK, WebKitGTK, GLib e ferramentas de build):

```bash
sudo apt update
sudo apt install -y libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev \
  libglib2.0-dev \
  pkg-config
```

> **Nota para versões antigas:** No Ubuntu 20.04 ou anteriores, substitua `libwebkit2gtk-4.1-dev` por `libwebkit2gtk-4.0-dev`.

Para confirmar se o `pkg-config` reconhece o `glib-2.0`:
```bash
pkg-config --modversion glib-2.0
```

<details>
<summary>Solução de Problemas (Ubuntu 24.04): <code>unmet dependencies</code> / <code>held broken packages</code></summary>

No **Ubuntu 24.04 (Noble)**, esse erro pode acontecer caso o repositório `noble-updates` esteja desativado, gerando conflito de versão entre bibliotecas base e pacotes `-dev`:

1. Verifique se o repositório `noble-updates` está ativo:
   ```bash
   grep -rn "noble-updates" /etc/apt/sources.list*
   ```
2. Caso `/etc/apt/sources.list.d/ubuntu.sources` esteja ausente e exista apenas o backup `.curtin.orig`, restaure-o e atualize:
   ```bash
   sudo cp /etc/apt/sources.list.d/ubuntu.sources.curtin.orig /etc/apt/sources.list.d/ubuntu.sources
   sudo apt update
   ```
3. Rode novamente o comando de instalação das dependências acima.

</details>

### Para Android
1. **Android Studio** (ou Android SDK Command-line Tools)
2. **SDK / NDK** instalados via SDK Manager:
   - Android SDK Platform (API 34+)
   - Android SDK Build-Tools
   - NDK (Side by side)
3. Variáveis de ambiente configuradas (`~/.bashrc` ou `~/.zshrc`):
   ```bash
   export ANDROID_HOME="$HOME/Android/Sdk"
   export NDK_HOME="$ANDROID_HOME/ndk/<VERSAO_DO_NDK>"
   export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin"
   ```
4. Targets Rust para Android:
   ```bash
   rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
   ```

---

## Como rodar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```

2. **Apenas Frontend (Navegador)**:
   ```bash
   npm run dev
   ```

3. **Desktop (Tauri)**:
   ```bash
   npm run tauri dev
   ```

4. **Android (Emulador ou Dispositivo USB com Depuração USB ativa)**:
   Na primeira vez, inicialize o projeto Android:
   ```bash
   npm run tauri android init
   ```
   Depois, execute em modo desenvolvimento:
   ```bash
   npm run tauri android dev
   ```

---

## Keystore e Assinatura do APK (Release)

O projeto já está preparado com a pasta `src-tauri/keystore/` e o `.gitignore` configurado para **nunca enviar chaves privadas (`.jks`, `.keystore`, `keystore.properties`) ao Git**.

### 1. Gerar uma Keystore
```bash
keytool -genkey -v \
  -keystore src-tauri/keystore/release-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias qr-reader-key \
  -dname "CN=Tiago França, OU=Desenvolvimento, O=F2 Sistemas, L=Curitiba, ST=PR, C=BR" \
  -storepass 123456 -keypass 123456

```

A senha `123456` na linha de comando acima é um exemplo. Mude para uma senha sua que seja segura e lembre-se de atualizar o `src-tauri/keystore/keystore.properties`

### 2. Configurar as credenciais (`src-tauri/keystore/keystore.properties`)
Copie o arquivo de exemplo e preencha com suas senhas:
```bash
cp src-tauri/keystore/keystore.properties.example src-tauri/keystore/keystore.properties
```

Conteúdo de `src-tauri/keystore/keystore.properties`:
```properties
storeFile=../keystore/release-key.jks
storePassword=SUA_SENHA_DA_KEYSTORE
keyAlias=qr-reader-key
keyPassword=SUA_SENHA_DA_CHAVE
```

### 3. Apontar no Gradle (após `npm run tauri android init`)
No arquivo `src-tauri/gen/android/app/build.gradle.kts`, carregue o `keystore.properties` na seção `signingConfigs` para assinar os builds de `release`.

---

## Como gerar os APKs / AAB

- **APK de Release (universal ou por arquitetura)**:
  ```bash
  npm run tauri android build -- --apk
  ```
  Os APKs gerados ficam em:
  `src-tauri/gen/android/app/build/outputs/apk/universal/release/`

- **Android App Bundle (.aab para Google Play)**:
  ```bash
  npm run tauri android build -- --aab
  ```
  O AAB gerado fica em:
  `src-tauri/gen/android/app/build/outputs/bundle/universalRelease/`

---

## Permissões de Câmera (Android e Desktop)

- **Android** (após rodar `npm run tauri android init`):
  Adicione a permissão de câmera no arquivo `src-tauri/gen/android/app/src/main/AndroidManifest.xml` dentro da tag `<manifest>`:
  ```xml
  <uses-permission android:name="android.permission.CAMERA" />
  <uses-feature android:name="android.hardware.camera" android:required="false" />
  ```

- **Desktop (Linux / Windows / macOS)**:
  - **Linux / Windows**: o WebKitGTK / WebView2 solicita a permissão de câmera automaticamente via `getUserMedia`.
  - **macOS**: caso gere build para macOS, adicione `NSCameraUsageDescription` no `src-tauri/Info.plist`.

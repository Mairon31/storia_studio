# Releases, canais e atualizações automáticas

O Storia Studio distribui dois canais oficiais multiplataforma (Windows, macOS e Linux) compilados de forma transparente via GitHub Actions:

| Canal | Gatilho | Manifesto | Ideal para |
|---|---|---|---|
| **Estável** | Tags `v*` (ex.: `v0.2.3`) | `latest-stable.json` | Estabilidade na produção diária. |
| **Nightly** | Automático a cada `push` de código em `master` | `latest-nightly.json` | Testar as novidades assim que chegam ao repositório. |

## 1. Escolher canal e atualizar dentro do app

![Ajustes — Canais Stable e Nightly](../assets/screenshots/settings-updates.png)
*Alterne entre **Stable** (`v*`) e **Nightly** (cada commit em `master`) com verificação SHA-256 em **Ajustes › Atualizações**.*

1. Abra **Configurações › Atualizações** no Storia Studio.
2. Escolha **Estável (Recomendado)** ou **Nightly (Cada commit em master)**.
3. Mantenha ativado **Verificar automaticamente ao iniciar o Storia Studio**.

### Como funcionam as atualizações internas in-place

- No canal **Nightly**, o Storia Studio compara o **commit SHA** instalado com `latest-nightly.json`.
- No canal **Estável**, compara SemVer com `latest-stable.json`.
- Ao clicar em **Atualizar e reiniciar** no modo Desktop:
  1. Baixa o pacote compacto interno de runtime (`storia-runtime-*.tar.gz`) com progresso em tempo real.
  2. Verifica o hash **SHA-256** (cancela automaticamente em caso de divergência).
  3. Extrai com segurança em `<modelsDir>/runtime-releases/`, ativa em `desktop-bootstrap.json` e mantém a versão anterior para rollback.
  4. Reinicia o servidor local e recarrega a janela já na nova versão — sem precisar abrir instaladores do sistema operacional.

## 2. Evitando builds Nightly redundantes

`.github/workflows/release-nightly.yml` pula automaticamente o build quando:
- Um commit modifica apenas `*.md`, `docs/**`, `LICENSE*`, `.gitignore`, `.gitattributes`, `.editorconfig`, `.github/workflows/ci.yml` ou `.github/workflows/pages.yml`.
- A mensagem do commit contém `[skip nightly]` ou `[skip release]`.

O canal Nightly sempre atualiza o único pre-release contínuo `nightly` (`make_latest: false`) e remove assets obsoletos para que o Estável permaneça como *Latest*.

## 3. Compilar instaladores Desktop nativos localmente

Requer **Rust stable (`rustup`)**, Node.js 22+ e pnpm 11:

```bash
pnpm desktop:icons      # Regerar ícones nativos (.png, .ico, .icns)
pnpm desktop:bundle     # Preparar bundle mínimo de produção do runtime
pnpm desktop:dev        # Executar o app nativo Tauri v2 em modo dev
pnpm desktop:build      # Compilar instaladores nativos + storia-launcher
pnpm desktop:launcher   # Compilar apenas o launcher CLI em Rust
```

---

[← Referência técnica MCP](./mcp-and-remote.md) · [Próximo: Política de segurança →](./security.md)

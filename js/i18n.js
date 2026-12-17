/*
 * CodeCrafter AIX - interface text in Portuguese, English and Spanish.
 * Author: Francisco Iago Lira Passos. MIT License.
 */
(function (root) {
  'use strict';

  const S = {
    app_tagline: { pt: 'Crie extensões do App Inventor com blocos', en: 'Build App Inventor extensions with blocks', es: 'Crea extensiones de App Inventor con bloques' },
    new: { pt: 'Novo', en: 'New', es: 'Nuevo' },
    open: { pt: 'Abrir', en: 'Open', es: 'Abrir' },
    save: { pt: 'Salvar', en: 'Save', es: 'Guardar' },
    examples: { pt: 'Exemplos', en: 'Examples', es: 'Ejemplos' },
    settings: { pt: 'Projeto', en: 'Project', es: 'Proyecto' },
    build: { pt: 'Compilar .aix', en: 'Build .aix', es: 'Compilar .aix' },
    more: { pt: 'Mais opções', en: 'More options', es: 'Más opciones' },
    undo: { pt: 'Desfazer', en: 'Undo', es: 'Deshacer' },
    redo: { pt: 'Refazer', en: 'Redo', es: 'Rehacer' },
    theme_dark: { pt: 'Tema escuro', en: 'Dark theme', es: 'Tema oscuro' },
    theme_light: { pt: 'Tema claro', en: 'Light theme', es: 'Tema claro' },
    language: { pt: 'Idioma', en: 'Language', es: 'Idioma' },
    search_blocks: { pt: 'Procurar blocos no projeto', en: 'Find blocks in the project', es: 'Buscar bloques en el proyecto' },
    no_match: { pt: 'Nenhum bloco encontrado', en: 'No block found', es: 'Ningún bloque encontrado' },
    download_zip: { pt: 'Baixar projeto CapForge (.zip)', en: 'Download CapForge project (.zip)', es: 'Descargar proyecto CapForge (.zip)' },
    download_java: { pt: 'Baixar arquivo Java', en: 'Download Java file', es: 'Descargar archivo Java' },
    copy: { pt: 'Copiar', en: 'Copy', es: 'Copiar' },
    copied: { pt: 'Copiado', en: 'Copied', es: 'Copiado' },
    clean_up: { pt: 'Organizar blocos', en: 'Tidy up blocks', es: 'Ordenar bloques' },
    donate: { pt: 'Doar', en: 'Donate', es: 'Donar' },
    donate_hint: { pt: 'Apoie o CodeCrafter AIX com uma doação', en: 'Support CodeCrafter AIX with a donation', es: 'Apoya CodeCrafter AIX con una donación' },
    studio: { pt: 'CapForge Studio', en: 'CapForge Studio', es: 'CapForge Studio' },
    studio_hint: { pt: 'Editor no estilo do MIT App Inventor, com estrutura moderna', en: 'Editor in the style of MIT App Inventor, with a modern structure', es: 'Editor al estilo de MIT App Inventor, con estructura moderna' },
    github: { pt: 'Código no GitHub', en: 'Source on GitHub', es: 'Código en GitHub' },
    tab_java: { pt: 'Java', en: 'Java', es: 'Java' },
    tab_files: { pt: 'Estrutura', en: 'Structure', es: 'Estructura' },
    tab_build: { pt: 'Compilação', en: 'Build', es: 'Compilación' },
    hide_panel: { pt: 'Esconder painel', en: 'Hide panel', es: 'Ocultar panel' },
    show_panel: { pt: 'Mostrar código', en: 'Show code', es: 'Mostrar código' },
    structure_hint: {
      pt: 'É assim que o projeto é montado para o CapForge CLI. Clique em um arquivo para ver o conteúdo.',
      en: 'This is how the project is laid out for CapForge CLI. Click a file to see it.',
      es: 'Así se organiza el proyecto para CapForge CLI. Haz clic en un archivo para verlo.',
    },
    no_classes: { pt: 'Arraste o bloco "extensão" da categoria Extensão para começar.', en: 'Drag the "extension" block from the Extension category to start.', es: 'Arrastra el bloque "extensión" de la categoría Extensión para empezar.' },
    warn_loose: { pt: '{count} bloco(s) solto(s) fora de uma classe não entram no código.', en: '{count} loose block(s) outside a class are left out of the code.', es: '{count} bloque(s) suelto(s) fuera de una clase no entran en el código.' },
    warn_dup_class: { pt: 'Duas classes se chamam {name}.', en: 'Two classes are named {name}.', es: 'Dos clases se llaman {name}.' },
    warn_no_ext: { pt: 'O projeto precisa de um bloco "extensão".', en: 'The project needs an "extension" block.', es: 'El proyecto necesita un bloque "extensión".' },
    warn_clash: { pt: 'A classe {name} tem o mesmo nome de {imp}. Escolha outro nome.', en: 'Class {name} has the same name as {imp}. Pick another name.', es: 'La clase {name} se llama igual que {imp}. Elige otro nombre.' },
    // examples
    examples_title: { pt: 'Exemplos', en: 'Examples', es: 'Ejemplos' },
    examples_search: { pt: 'Procurar exemplo', en: 'Search examples', es: 'Buscar ejemplo' },
    open_example: { pt: 'Abrir', en: 'Open', es: 'Abrir' },
    replace_confirm: { pt: 'Isso troca o projeto aberto. As mudanças que não foram salvas em arquivo se perdem. Continuar?', en: 'This replaces the open project. Changes not saved to a file are lost. Continue?', es: 'Esto reemplaza el proyecto abierto. Los cambios no guardados en archivo se pierden. ¿Continuar?' },
    // settings
    settings_title: { pt: 'Configurações do projeto', en: 'Project settings', es: 'Configuración del proyecto' },
    f_name: { pt: 'Nome do projeto', en: 'Project name', es: 'Nombre del proyecto' },
    f_package: { pt: 'Pacote Java', en: 'Java package', es: 'Paquete Java' },
    f_package_hint: { pt: 'Por exemplo com.seunome.minhaextensao', en: 'For example com.yourname.myextension', es: 'Por ejemplo com.tunombre.miextension' },
    f_version: { pt: 'Versão', en: 'Version', es: 'Versión' },
    f_minsdk: { pt: 'Android mínimo (min_sdk)', en: 'Minimum Android (min_sdk)', es: 'Android mínimo (min_sdk)' },
    f_homepage: { pt: 'Página da extensão (opcional)', en: 'Extension page (optional)', es: 'Página de la extensión (opcional)' },
    f_icon: { pt: 'Ícone (PNG)', en: 'Icon (PNG)', es: 'Icono (PNG)' },
    f_icon_pick: { pt: 'Escolher imagem', en: 'Choose image', es: 'Elegir imagen' },
    f_icon_reset: { pt: 'Usar o padrão', en: 'Use default', es: 'Usar el predeterminado' },
    f_permissions: { pt: 'Permissões do Android', en: 'Android permissions', es: 'Permisos de Android' },
    f_permissions_more: { pt: 'Outras permissões (uma por linha)', en: 'Other permissions (one per line)', es: 'Otros permisos (uno por línea)' },
    f_deps: { pt: 'Dependências Maven (uma por linha, grupo:artefato:versão)', en: 'Maven dependencies (one per line, group:artifact:version)', es: 'Dependencias Maven (una por línea, grupo:artefacto:versión)' },
    f_repos: { pt: 'Repositórios Maven extras (opcional)', en: 'Extra Maven repositories (optional)', es: 'Repositorios Maven extra (opcional)' },
    f_manifest_app: { pt: 'Conteúdo extra dentro de <application> (opcional)', en: 'Extra content inside <application> (optional)', es: 'Contenido extra dentro de <application> (opcional)' },
    f_proguard: { pt: 'Regras do ProGuard', en: 'ProGuard rules', es: 'Reglas de ProGuard' },
    advanced: { pt: 'Avançado', en: 'Advanced', es: 'Avanzado' },
    cancel: { pt: 'Cancelar', en: 'Cancel', es: 'Cancelar' },
    apply: { pt: 'Aplicar', en: 'Apply', es: 'Aplicar' },
    close: { pt: 'Fechar', en: 'Close', es: 'Cerrar' },
    continue: { pt: 'Continuar', en: 'Continue', es: 'Continuar' },
    bad_package: { pt: 'Use um pacote como com.exemplo.extensao (letras minúsculas, pontos, sem espaços).', en: 'Use a package like com.example.extension (lowercase, dots, no spaces).', es: 'Usa un paquete como com.ejemplo.extension (minúsculas, puntos, sin espacios).' },
    bad_version: { pt: 'Use a versão no formato 1.0.0.', en: 'Use the version format 1.0.0.', es: 'Usa el formato de versión 1.0.0.' },
    // build
    build_title: { pt: 'Compilar com CapForge CLI', en: 'Build with CapForge CLI', es: 'Compilar con CapForge CLI' },
    build_intro: {
      pt: 'A compilação roda no GitHub Actions da sua conta, sem servidor. O CodeCrafter envia o projeto para um repositório privado seu, o CapForge CLI gera o .aix e o arquivo volta para este navegador.',
      en: 'The build runs on GitHub Actions in your own account, with no server. CodeCrafter sends the project to a private repository of yours, CapForge CLI makes the .aix and the file comes back to this browser.',
      es: 'La compilación corre en GitHub Actions de tu cuenta, sin servidor. CodeCrafter envía el proyecto a un repositorio privado tuyo, CapForge CLI genera el .aix y el archivo vuelve a este navegador.',
    },
    token_label: { pt: 'Token do GitHub', en: 'GitHub token', es: 'Token de GitHub' },
    token_help: {
      pt: 'O mais simples: um token clássico com os escopos "repo" e "workflow" (o link abaixo já marca os dois). Se usar um token "fine-grained", escolha "All repositories" e dê leitura e escrita em Administration, Contents, Actions e Workflows.',
      en: 'Easiest: a classic token with the "repo" and "workflow" scopes (the link below ticks both). With a fine-grained token, choose "All repositories" and give read and write on Administration, Contents, Actions and Workflows.',
      es: 'Lo más simple: un token clásico con los alcances "repo" y "workflow" (el enlace de abajo ya marca los dos). Con un token "fine-grained", elige "All repositories" y da lectura y escritura en Administration, Contents, Actions y Workflows.',
    },
    token_create: { pt: 'Criar token no GitHub', en: 'Create a token on GitHub', es: 'Crear token en GitHub' },
    token_remember: { pt: 'Lembrar neste navegador', en: 'Remember in this browser', es: 'Recordar en este navegador' },
    token_note: {
      pt: 'O token fica só neste navegador e é enviado apenas para api.github.com. Sem "lembrar", ele some ao fechar a aba.',
      en: 'The token stays in this browser and is only sent to api.github.com. Without "remember", it is gone when you close the tab.',
      es: 'El token queda solo en este navegador y se envía únicamente a api.github.com. Sin "recordar", desaparece al cerrar la pestaña.',
    },
    token_forget: { pt: 'Esquecer token', en: 'Forget token', es: 'Olvidar token' },
    repo_label: { pt: 'Repositório de compilação', en: 'Build repository', es: 'Repositorio de compilación' },
    repo_hint: { pt: 'Criado como privado se não existir. Deixe em branco para usar codecrafter-builds.', en: 'Created as private if missing. Leave blank to use codecrafter-builds.', es: 'Se crea privado si no existe. Déjalo en blanco para usar codecrafter-builds.' },
    start_build: { pt: 'Compilar agora', en: 'Build now', es: 'Compilar ahora' },
    stop_build: { pt: 'Parar', en: 'Stop', es: 'Detener' },
    or_local: { pt: 'Prefere compilar no seu computador? Baixe o projeto e rode "capforge build" na pasta.', en: 'Rather build on your computer? Download the project and run "capforge build" in its folder.', es: '¿Prefieres compilar en tu computadora? Descarga el proyecto y ejecuta "capforge build" en su carpeta.' },
    step_auth: { pt: 'Conectando ao GitHub', en: 'Connecting to GitHub', es: 'Conectando con GitHub' },
    step_repo: { pt: 'Preparando o repositório', en: 'Preparing the repository', es: 'Preparando el repositorio' },
    step_upload: { pt: 'Enviando o projeto', en: 'Sending the project', es: 'Enviando el proyecto' },
    step_queue: { pt: 'Esperando o GitHub Actions começar', en: 'Waiting for GitHub Actions to start', es: 'Esperando a que GitHub Actions empiece' },
    step_running: { pt: 'Compilando com CapForge CLI', en: 'Building with CapForge CLI', es: 'Compilando con CapForge CLI' },
    step_download: { pt: 'Buscando o resultado', en: 'Fetching the result', es: 'Obteniendo el resultado' },
    build_ok: { pt: 'Extensão pronta', en: 'Extension ready', es: 'Extensión lista' },
    build_fail: { pt: 'A compilação falhou. Veja o registro abaixo.', en: 'The build failed. See the log below.', es: 'La compilación falló. Mira el registro abajo.' },
    build_cancelled: { pt: 'Compilação interrompida.', en: 'Build stopped.', es: 'Compilación detenida.' },
    build_error: { pt: 'Não deu para compilar: {msg}', en: 'Could not build: {msg}', es: 'No se pudo compilar: {msg}' },
    err_401: { pt: 'o GitHub recusou o token. Confira se ele foi copiado inteiro e não expirou.', en: 'GitHub refused the token. Check that it was copied whole and has not expired.', es: 'GitHub rechazó el token. Revisa que esté completo y no haya vencido.' },
    err_create_repo: {
      pt: 'o token não pode criar o repositório de compilação. Use um token clássico com "repo" e "workflow", ou um "fine-grained" com "All repositories" e Administration em leitura e escrita. Outra saída: crie você mesmo um repositório privado vazio chamado {repo} e tente de novo.',
      en: 'the token cannot create the build repository. Use a classic token with "repo" and "workflow", or a fine-grained token with "All repositories" and read and write on Administration. Or create an empty private repository called {repo} yourself and try again.',
      es: 'el token no puede crear el repositorio de compilación. Usa un token clásico con "repo" y "workflow", o uno "fine-grained" con "All repositories" y Administration en lectura y escritura. Otra opción: crea tú mismo un repositorio privado vacío llamado {repo} y vuelve a intentar.',
    },
    err_repo_hidden: {
      pt: 'o repositório {repo} já existe, mas o token não tem acesso a ele. Dê acesso ao {repo} no token, ou use um token clássico com "repo" e "workflow".',
      en: 'the repository {repo} already exists, but the token has no access to it. Give the token access to {repo}, or use a classic token with "repo" and "workflow".',
      es: 'el repositorio {repo} ya existe, pero el token no tiene acceso a él. Da acceso a {repo} en el token, o usa un token clásico con "repo" y "workflow".',
    },
    err_403: { pt: 'falta permissão no token ({path}). Confira as permissões indicadas acima.', en: 'the token is missing a permission ({path}). Check the permissions listed above.', es: 'al token le falta un permiso ({path}). Revisa los permisos indicados arriba.' },
    err_no_run: { pt: 'o GitHub Actions não começou. Confira se o Actions está ligado no repositório de compilação.', en: 'GitHub Actions did not start. Check that Actions is enabled in the build repository.', es: 'GitHub Actions no empezó. Revisa que Actions esté activo en el repositorio de compilación.' },
    err_timeout: { pt: 'demorou demais.', en: 'it took too long.', es: 'tardó demasiado.' },
    download_aix: { pt: 'Baixar {name}', en: 'Download {name}', es: 'Descargar {name}' },
    view_run: { pt: 'Ver no GitHub Actions', en: 'View on GitHub Actions', es: 'Ver en GitHub Actions' },
    log: { pt: 'Registro da compilação', en: 'Build log', es: 'Registro de compilación' },
    no_log: { pt: 'Nenhuma compilação ainda. Use "Compilar .aix" no topo.', en: 'No build yet. Use "Build .aix" at the top.', es: 'Aún no hay compilación. Usa "Compilar .aix" arriba.' },
    fix_first: { pt: 'Corrija os avisos do código antes de compilar.', en: 'Fix the code warnings before building.', es: 'Corrige los avisos del código antes de compilar.' },
    // misc
    saved_local: { pt: 'Salvo neste navegador', en: 'Saved in this browser', es: 'Guardado en este navegador' },
    opened: { pt: 'Projeto aberto', en: 'Project opened', es: 'Proyecto abierto' },
    open_error: { pt: 'Não deu para abrir este arquivo.', en: 'Could not open this file.', es: 'No se pudo abrir este archivo.' },
    zip_settings_only: {
      pt: 'Projeto CapForge sem blocos: importei nome, pacote, versão, permissões e dependências. O código Java não vira blocos.',
      en: 'CapForge project without blocks: name, package, version, permissions and dependencies were imported. Java code does not turn into blocks.',
      es: 'Proyecto CapForge sin bloques: se importaron nombre, paquete, versión, permisos y dependencias. El código Java no se convierte en bloques.',
    },
    new_confirm: { pt: 'Começar um projeto novo? O projeto aberto será trocado.', en: 'Start a new project? The open project will be replaced.', es: '¿Empezar un proyecto nuevo? El proyecto abierto será reemplazado.' },
    lines: { pt: 'linhas', en: 'lines', es: 'líneas' },
    files_count: { pt: '{n} arquivo(s)', en: '{n} file(s)', es: '{n} archivo(s)' },
  };

  function t(key, vars) {
    const lang = root.CC_LANG || 'pt';
    const e = S[key];
    let s = e ? (e[lang] || e.en || key) : key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.split('{' + k + '}').join(String(vars[k])); });
    return s;
  }

  root.CC_I18N = { S, t };
})(typeof window !== 'undefined' ? window : globalThis);

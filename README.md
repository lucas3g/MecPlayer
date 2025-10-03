# MecPlayer

Player IPTV moderno para webOS (LG Smart TV) com interface inspirada em Netflix/Spotify.

## 🎯 Descrição

MecPlayer é um player IPTV completo desenvolvido para TVs LG com webOS. Integra-se com a API do [IPTV-org](https://github.com/iptv-org/api) para fornecer acesso a milhares de canais de TV ao vivo do mundo todo, com interface moderna e intuitiva.

## ✨ Funcionalidades

### Interface
- ✅ Grid de canais estilo Netflix com cards animados
- ✅ Busca em tempo real
- ✅ Filtros por país (com flags) e categoria
- ✅ Dark theme profissional
- ✅ Animações suaves e transições
- ✅ Skeleton loading durante carregamento

### Player
- ✅ Reprodução de streams HLS com HLS.js
- ✅ Player fullscreen com overlay inteligente
- ✅ Sidebar deslizante com lista de canais
- ✅ Controles de teclado e controle remoto
- ✅ Tratamento automático de erros de rede

### Recursos Avançados
- ✅ Sistema de favoritos (persistido em localStorage)
- ✅ Histórico de canais assistidos
- ✅ ~10.000+ canais reais via IPTV-org API
- ✅ Logos dos canais (via Google Favicons)
- ✅ Metadados completos (país, categoria, qualidade)
- ✅ Cache local para performance

## 📁 Estrutura do Projeto

```
MecPlayer/
├── appinfo.json              # Manifesto do aplicativo
├── index.html                # Página principal com estrutura grid + player
├── styles/
│   ├── main.css             # Estilos base e variáveis CSS
│   ├── grid.css             # Grid de canais e cards
│   ├── player.css           # Player fullscreen e overlay
│   ├── sidebar.css          # Sidebar de navegação
│   └── animations.css       # Animações e transições
├── js/
│   ├── app.js               # Controlador principal e inicialização
│   ├── api.js               # Integração com IPTV-org API
│   ├── player.js            # Lógica do player de vídeo
│   ├── ui.js                # Renderização de componentes UI
│   ├── filters.js           # Sistema de filtros
│   ├── search.js            # Busca em tempo real
│   └── utils.js             # Funções auxiliares e helpers
├── assets/
│   └── icon.png             # Ícone do app
└── README.md                # Este arquivo
```

## 🎮 Controles

### Tela de Grid
- **🔍 Campo de busca**: Busca em tempo real nos canais
- **Filtros**: Selecionar país e categoria
- **⭐ Favoritos**: Ver apenas canais favoritos
- **🕒 Histórico**: Ver canais assistidos recentemente
- **Enter**: Reproduzir canal selecionado
- **Backspace**: Fecha o aplicativo

### Player Fullscreen
- **Espaço / K**: Play/Pause
- **F**: Adicionar/remover dos favoritos
- **M**: Mute/Unmute
- **↑/↓**: Ajustar volume
- **←/→**: Retroceder/avançar 10 segundos
- **S**: Abrir/fechar sidebar de canais
- **Escape / Backspace**: Voltar para o grid
- **Mouse**: Mover para mostrar overlay

## 🌐 Fonte de Dados

O app usa a [IPTV-org API](https://github.com/iptv-org/api) que fornece:
- **Canais**: ~10.000+ canais de TV ao vivo
- **Países**: 🇧🇷 🇺🇸 🇫🇷 🇯🇵 e muitos outros
- **Categorias**: Sports, News, Movies, Music, Entertainment, etc.
- **Streams**: URLs M3U8 com informações de qualidade

### Endpoints Utilizados
- `https://iptv-org.github.io/api/channels.json` - Metadados dos canais
- `https://iptv-org.github.io/api/streams.json` - URLs dos streams
- `https://iptv-org.github.io/api/categories.json` - Categorias disponíveis
- `https://iptv-org.github.io/api/countries.json` - Países com flags

## 🚀 Como Empacotar e Instalar

### Requisitos
- webOS SDK instalado
- ares-cli configurado
- TV LG com webOS no modo desenvolvedor

### 1. Empacotar o app

```bash
ares-package .
```

Isso gerará `MecPlayer_2.0.0_all.ipk`.

### 2. Instalar na TV

```bash
ares-install --device tv MecPlayer_2.0.0_all.ipk
```

### 3. Executar o app

```bash
ares-launch --device tv com.mecplayer.app
```

### 4. Ver logs (opcional)

```bash
ares-launch --device tv com.mecplayer.app --inspect
```

## 🛠️ Comandos Úteis

```bash
# Listar dispositivos configurados
ares-setup-device --list

# Adicionar/configurar dispositivo
ares-setup-device

# Fechar o app
ares-launch --device tv --close com.mecplayer.app

# Desinstalar o app
ares-install --device tv --remove com.mecplayer.app

# Reempacotar e reinstalar rapidamente
ares-package . && ares-install --device tv MecPlayer_2.0.0_all.ipk
```

## 🎨 Personalização

### Cores e Tema

Edite `styles/main.css` e modifique as variáveis CSS:

```css
:root {
    --accent-primary: #e50914;    /* Cor principal */
    --bg-primary: #0a0a0a;        /* Fundo principal */
    --text-primary: #ffffff;      /* Texto principal */
}
```

### Adicionar Funcionalidades

- **Filtros**: Edite `js/filters.js`
- **UI**: Modifique componentes em `js/ui.js`
- **Player**: Ajuste lógica em `js/player.js`
- **API**: Customize integração em `js/api.js`

## 📱 Arquitetura

### Fluxo de Dados

```
1. app.js inicializa → 2. api.js carrega canais →
3. filters.js processa → 4. ui.js renderiza →
5. Usuário clica → 6. player.js reproduz
```

### Controllers

- **AppController**: Inicialização e orquestração geral
- **PlayerController**: Gerencia reprodução de vídeo
- **FiltersController**: Sistema de filtros e filtragem
- **SearchController**: Busca em tempo real com debounce
- **UI**: Renderização de componentes e gerenciamento de views

### Utilities

- **Storage**: Wrapper para localStorage
- **Favorites**: Gerenciamento de favoritos
- **History**: Histórico de reprodução
- **Logger**: Sistema de logs estruturado

## 🎯 Ícone do App

O arquivo `assets/icon.png` deve ter:
- Formato: PNG
- Tamanho recomendado: 130x130 pixels ou 80x80 pixels
- Fundo transparente (recomendado)

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Video**: HLS.js para reprodução de streams
- **API**: IPTV-org REST API
- **Storage**: LocalStorage para cache e preferências
- **Platform**: webOS TV SDK

## 🔑 Permissões Necessárias

- `internet`: Para acessar streams online e API
- `storage`: Para salvar favoritos e histórico

## 📝 Notas de Desenvolvimento

### Performance
- Skeleton loading durante carregamento inicial
- Cache de dados da API em memória
- Lazy loading de logos dos canais
- Debounce na busca (300ms)

### Compatibilidade
- Suporta HLS nativo (Safari/webOS)
- Fallback para HLS.js em outros navegadores
- Tratamento de erros de rede com retry automático
- Graceful degradation para canais sem logo

### Melhorias Futuras
- [ ] Implementar paginação infinita no grid
- [ ] Adicionar modo de visualização em lista
- [ ] Suporte a EPG (guia de programação)
- [ ] Integração com webOS Remote API
- [ ] Modo picture-in-picture
- [ ] Suporte a múltiplos idiomas

## 🐛 Troubleshooting

### App não carrega canais
- Verifique conexão com internet
- Abra console do navegador (F12) para ver erros
- API do IPTV-org pode estar temporariamente offline

### Stream não reproduz
- Alguns streams podem estar offline
- Tente outro canal da mesma categoria
- Verifique logs do HLS.js no console

### TV não detectada
```bash
ares-setup-device  # Reconfigure o dispositivo
ares-setup-device --list  # Verifique se aparece na lista
```

## 📄 Licença

Este projeto é fornecido "como está" para fins educacionais e de desenvolvimento.

## 🙏 Créditos

- Dados de canais: [IPTV-org](https://github.com/iptv-org)
- Player HLS: [HLS.js](https://github.com/video-dev/hls.js)
- Platform: [webOS TV SDK](https://webostv.developer.lge.com/)

---

**MecPlayer v2.0.0** - IPTV Player moderno para webOS

# Cortex AI Code Editor

Cortex is a browser-based coding workspace for creating, organizing, and running JavaScript and TypeScript projects. It combines GitHub/Google authentication, starter templates, a Monaco-based file editor, persistent project storage, and an in-browser WebContainer development environment.

The app is built with Next.js App Router and provides three main experiences:

- **Landing page**: introduces Cortex and links to the dashboard.
- **Dashboard**: creates and manages user playgrounds, favorites, duplicates, and project metadata.
- **Playground**: opens a template project in a file explorer and Monaco editor, syncs changes to MongoDB, and runs the project inside WebContainers.

## Features

- Sign in with GitHub or Google.
- Create playgrounds from React, Next.js, Express, Vue, Hono, or Angular starter templates.
- Browse and search starter templates by category.
- Create, rename, delete, and open files and folders.
- Edit code with Monaco Editor, syntax highlighting, and language detection.
- Save individual files or all open files.
- Run projects through StackBlitz WebContainers without a local server-side runtime.
- View application output in an iframe preview.
- Use an interactive xterm terminal for commands inside the WebContainer.
- Store playground metadata and file trees in MongoDB.
- Duplicate, rename, delete, and favorite playgrounds from the dashboard.
- Switch between light and dark themes.
- Receive save and action feedback through Sonner toasts.

## Technology Stack

### Application framework

| Technology | Purpose |
| --- | --- |
| [Next.js 16](https://nextjs.org/) | React framework, App Router pages, server actions, API routes, and server-side rendering |
| [React 19](https://react.dev/) | Component-based user interface |
| [TypeScript](https://www.typescriptlang.org/) | Static typing across application and server code |
| [Node.js](https://nodejs.org/) | Runtime used by the Next.js development and build tooling |

The project uses the Next.js App Router directory structure under `app/`. Server actions live in feature modules and are used for dashboard and playground persistence.

### Authentication

| Technology | Purpose |
| --- | --- |
| [Auth.js / NextAuth.js v5](https://authjs.dev/) | Session handling and OAuth providers |
| [Prisma Adapter](https://authjs.dev/getting-started/adapters/prisma) | Connects Auth.js accounts and sessions to the Prisma database models |
| GitHub OAuth | GitHub account sign-in |
| Google OAuth | Google account sign-in |

Authentication uses a JWT session strategy. User roles are loaded into the session, and the Prisma adapter stores users and linked OAuth accounts.

### Database

| Technology | Purpose |
| --- | --- |
| [MongoDB](https://www.mongodb.com/) | Primary database |
| [Prisma](https://www.prisma.io/) | Schema modeling and typed database access |

The Prisma schema defines:

- `User`: account, role, playground, and favorite relationships.
- `Account`: OAuth provider account data.
- `PlayGround`: project title, description, template type, owner, and files.
- `StarMark`: per-user playground favorites.
- `TemplateFile`: saved playground file-tree JSON.

### Editor and execution

| Technology | Purpose |
| --- | --- |
| [Monaco Editor](https://microsoft.github.io/monaco-editor/) | VS Code-style code editing experience |
| [@monaco-editor/react](https://github.com/suren-atoyan/monaco-react) | React integration for Monaco |
| [WebContainers](https://webcontainers.io/) | Runs Node.js and development servers in the browser |
| [xterm.js](https://xtermjs.org/) | Terminal rendering and command interaction |
| xterm addons | Terminal fitting, searching, web links, and resizing |
| Shiki | Syntax highlighting utilities |

WebContainers require cross-origin isolation. This project adds `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` response headers in `next.config.ts`.

### UI and styling

| Technology | Purpose |
| --- | --- |
| [Tailwind CSS 4](https://tailwindcss.com/) | Utility-first styling and CSS theme variables |
| [shadcn/ui](https://ui.shadcn.com/) | Accessible, reusable UI component patterns |
| [Base UI](https://base-ui.com/) | Additional unstyled/low-level UI primitives |
| [Lucide React](https://lucide.dev/) | Icon components |
| [react-icons](https://react-icons.github.io/react-icons/) | Framework and brand icons |
| [Radix-based components](https://www.radix-ui.com/) | Dialogs, menus, tabs, tooltips, and other accessible overlays |
| [next-themes](https://github.com/pacocoursey/next-themes) | System, light, and dark theme selection |
| [Sonner](https://sonner.emilkowal.dev/) | Toast notifications |
| [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) | Resizable editor and preview layout |

### Supporting libraries

- **Zustand**: client-side state for open files and the playground file explorer.
- **date-fns**: dashboard date formatting.
- **Embla Carousel**: carousel behavior.
- **Recharts**: chart components.
- **React DayPicker**: date picker components.
- **class-variance-authority** and **cn**: component variants and class-name composition.

## Project Structure

```text
app/                         Next.js routes, layouts, API handlers, and pages
components/
  providers/                 Theme and application providers
  ui/                        Reusable shadcn/UI components
lib/
  db.ts                      Prisma database client
  templates.ts               Starter-template directory mappings
  utils.ts                   Shared utilities
modules/
  auth/                      Authentication actions and UI
  dashboard/                 Playground management and dashboard UI
  playground/                File explorer, Monaco editor, and persistence
  webcontainers/             Browser runtime, preview, and terminal
prisma/
  schema.prisma              MongoDB data model
starter-templates/          React, Next.js, Express, Vue, Hono, and Angular templates
public/                      Images and icons used by the interface
auth.ts                      Auth.js server configuration
auth.config.ts               OAuth provider configuration
proxy.ts                     Authentication route middleware
routes.ts                    Public, protected, and auth route definitions
next.config.ts               Next.js, WebContainer headers, and image configuration
```

## Starter Templates

The dashboard currently provides these starter projects:

| Template | Location |
| --- | --- |
| React | `starter-templates/react` |
| Next.js | `starter-templates/nextjs` |
| Express | `starter-templates/express` |
| Vue | `starter-templates/vue` |
| Hono | `starter-templates/hono` |
| Angular | `starter-templates/angular` |

When a playground is opened for the first time, the app reads the selected template directory, converts it into a nested JSON file/folder structure, and sends it to WebContainers for mounting. Saved file trees are stored in MongoDB and reused on subsequent visits.

## Environment Variables

Create a `.env` file in the project root:

```dotenv
DATABASE_URL="mongodb://localhost:27017/cortex"

AUTH_SECRET="replace-with-a-long-random-secret"
AUTH_GITHUB_ID="your-github-oauth-client-id"
AUTH_GITHUB_SECRET="your-github-oauth-client-secret"
AUTH_GOOGLE_ID="your-google-oauth-client-id"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"
```

`DATABASE_URL` must point to a MongoDB deployment supported by Prisma. `AUTH_SECRET` is used to encrypt Auth.js session-related data.

For local development, register these callback URLs with your OAuth applications:

- GitHub: `http://localhost:3000/api/auth/callback/github`
- Google: `http://localhost:3000/api/auth/callback/google`

Add the deployed equivalent for production.

## Getting Started

### Prerequisites

- Node.js 20.9 or newer
- npm
- MongoDB
- A GitHub OAuth app, Google OAuth app, or both

### Installation

```bash
npm install
```

Generate the Prisma client and set up the database connection:

```bash
npx prisma generate
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js in development mode |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npx prisma generate` | Generate the Prisma client |
| `npx prisma db push` | Push the Prisma schema to MongoDB |
| `npx prisma studio` | Open Prisma Studio |

## How a Playground Works

1. A signed-in user chooses a template from the dashboard.
2. A `PlayGround` record is created with the selected template and ownership data.
3. The playground page loads either a previously saved `TemplateFile` JSON value or the starter-template directory.
4. Monaco opens selected files in tabs, with unsaved-file indicators.
5. Saving updates the MongoDB file tree and writes the file into the active WebContainer.
6. WebContainers mount the transformed template, install dependencies with npm, and start the template development server.
7. The preview iframe displays the server URL reported by WebContainers, while xterm renders command output and accepts terminal commands.

## Browser Requirements

For the best experience, use a current Chromium-based browser or another browser that supports WebContainers and cross-origin isolation. WebContainer startup can be blocked by browser security settings, unsupported browsers, or restrictive hosting policies.

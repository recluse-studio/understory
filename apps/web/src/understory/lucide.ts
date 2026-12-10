// Served for "lucide-react" by the alias in vite.config.ts. Icons the design book replaces are drawn
// from its set; every other Lucide icon passes through unchanged. Exports cover each Lucide alias.
import { UNDERSTORY_ICONS, type UnderstoryIconName } from "@undrstrytools/shared/understoryIcons";
import { createLucideIcon, type IconNode } from "lucide-react/dist/esm/lucide-react.js";

export * from "lucide-react/dist/esm/lucide-react.js";

const icon = (lucideName: string, book: UnderstoryIconName) =>
  createLucideIcon(
    lucideName,
    UNDERSTORY_ICONS[book].map(([tag, attrs], index): IconNode[number] => [
      tag,
      { ...attrs, key: String(index) },
    ]),
  );

const Activity = icon("activity", "pulse");
const AppWindow = icon("app-window", "window");
const Archive = icon("archive", "log");
const ArrowLeft = icon("arrow-left", "back");
const ArrowRight = icon("arrow-right", "forward");
const ArrowUp = icon("arrow-up", "send");
const AudioLines = icon("audio-lines", "mic");
const Bell = icon("bell", "bell");
const BookOpen = icon("book-open", "book");
const Bot = icon("bot", "spiderling");
const Brain = icon("brain", "mist");
const Camera = icon("camera", "frame");
const ChartNoAxesColumn = icon("chart-no-axes-column", "rings");
const Check = icon("check", "check");
const ChevronDown = icon("chevron-down", "down");
const CircleAlert = icon("circle-alert", "dust");
const CircleArrowUp = icon("circle-arrow-up", "sprout");
const CircleCheck = icon("circle-check", "check");
const CircleDot = icon("circle-dot", "mushroom");
const CircleQuestionMark = icon("circle-question-mark", "eyes");
const Clock = icon("clock", "sundial");
const CloudUpload = icon("cloud-upload", "push");
const Command = icon("command", "lantern");
const Copy = icon("copy", "copy");
const Download = icon("download", "pull");
const Ellipsis = icon("ellipsis", "more");
const ExternalLink = icon("external-link", "out");
const FileCode = icon("file-code", "page");
const FileDiff = icon("file-diff", "diff");
const FileText = icon("file-text", "page");
const FlaskConical = icon("flask-conical", "cauldron");
const Folder = icon("folder", "folder");
const FolderOpen = icon("folder-open", "folder");
const Funnel = icon("funnel", "sift");
const GitBranch = icon("git-branch", "twig");
const GitCommitHorizontal = icon("git-commit-horizontal", "commit");
const GitCompare = icon("git-compare", "diff");
const GitFork = icon("git-fork", "sycamore");
const GitPullRequest = icon("git-pull-request", "merge");
const GitPullRequestArrow = icon("git-pull-request-arrow", "merge");
const Globe = icon("globe", "globe");
const GripVertical = icon("grip-vertical", "grip");
const HardDrive = icon("hard-drive", "storehouse");
const Image = icon("image", "image");
const KeyRound = icon("key-round", "key");
const Keyboard = icon("keyboard", "keys");
const Link = icon("link", "link");
const ListTodo = icon("list-todo", "plan");
const ListTree = icon("list-tree", "sycamore");
const Loader = icon("loader", "smoke");
const LoaderCircle = icon("loader-circle", "smoke");
const Maximize2 = icon("maximize-2", "expand");
const MessageCircle = icon("message-circle", "speech");
const MessageCircleQuestionMark = icon("message-circle-question-mark", "eyes");
const MessageSquare = icon("message-square", "speech");
const Mic = icon("mic", "mic");
const Moon = icon("moon", "moon");
const Network = icon("network", "reach");
const Palette = icon("palette", "moon");
const PanelBottom = icon("panel-bottom", "terminal");
const PanelLeft = icon("panel-left", "sidebar");
const PanelLeftClose = icon("panel-left-close", "sidebar");
const PanelLeftOpen = icon("panel-left-open", "sidebar");
const PanelRight = icon("panel-right", "sidebar");
const Paperclip = icon("paperclip", "attach");
const Pencil = icon("pencil", "quill");
const Pin = icon("pin", "pin");
const Plus = icon("plus", "plus");
const RefreshCw = icon("refresh-cw", "refresh");
const RotateCcw = icon("rotate-ccw", "undo");
const Scan = icon("scan", "frame");
const Search = icon("search", "search");
const Settings = icon("settings", "gear");
const Settings2 = icon("settings-2", "gear");
const Shield = icon("shield", "door");
const ShieldCheck = icon("shield-check", "door");
const ShieldOff = icon("shield-off", "door");
const SlidersHorizontal = icon("sliders-horizontal", "sift");
const Smartphone = icon("smartphone", "phone");
const Square = icon("square", "stop");
const SquareDashedMousePointer = icon("square-dashed-mouse-pointer", "frame");
const SquareMenu = icon("square-menu", "page");
const SquarePen = icon("square-pen", "plus");
const SquareTerminal = icon("square-terminal", "terminal");
const Sun = icon("sun", "sun");
const Terminal = icon("terminal", "run");
const Trash2 = icon("trash-2", "strike");
const TriangleAlert = icon("triangle-alert", "thorn");
const Undo2 = icon("undo-2", "undo");
const Upload = icon("upload", "push");
const User = icon("user", "user");
const Volume2 = icon("volume-2", "speak");
const Workflow = icon("workflow", "web");
const Wrench = icon("wrench", "hammer");
const X = icon("x", "x");

export {
  Activity,
  Activity as ActivityIcon,
  Activity as LucideActivity,
  AppWindow,
  AppWindow as AppWindowIcon,
  AppWindow as LucideAppWindow,
  Archive,
  Archive as ArchiveIcon,
  Archive as LucideArchive,
  ArrowLeft,
  ArrowLeft as ArrowLeftIcon,
  ArrowLeft as LucideArrowLeft,
  ArrowRight,
  ArrowRight as ArrowRightIcon,
  ArrowRight as LucideArrowRight,
  ArrowUp,
  ArrowUp as ArrowUpIcon,
  ArrowUp as LucideArrowUp,
  AudioLines,
  AudioLines as AudioLinesIcon,
  AudioLines as LucideAudioLines,
  Bell,
  Bell as BellIcon,
  Bell as LucideBell,
  BookOpen,
  BookOpen as BookOpenIcon,
  BookOpen as LucideBookOpen,
  Bot,
  Bot as BotIcon,
  Bot as LucideBot,
  Brain,
  Brain as BrainIcon,
  Brain as LucideBrain,
  Camera,
  Camera as CameraIcon,
  Camera as LucideCamera,
  ChartNoAxesColumn as BarChart2,
  ChartNoAxesColumn as BarChart2Icon,
  ChartNoAxesColumn,
  ChartNoAxesColumn as ChartNoAxesColumnIcon,
  ChartNoAxesColumn as LucideBarChart2,
  ChartNoAxesColumn as LucideChartNoAxesColumn,
  Check,
  Check as CheckIcon,
  Check as LucideCheck,
  ChevronDown,
  ChevronDown as ChevronDownIcon,
  ChevronDown as LucideChevronDown,
  CircleAlert as AlertCircle,
  CircleAlert as AlertCircleIcon,
  CircleAlert,
  CircleAlert as CircleAlertIcon,
  CircleAlert as LucideAlertCircle,
  CircleAlert as LucideCircleAlert,
  CircleArrowUp as ArrowUpCircle,
  CircleArrowUp as ArrowUpCircleIcon,
  CircleArrowUp,
  CircleArrowUp as CircleArrowUpIcon,
  CircleArrowUp as LucideArrowUpCircle,
  CircleArrowUp as LucideCircleArrowUp,
  CircleCheck as CheckCircle2,
  CircleCheck as CheckCircle2Icon,
  CircleCheck,
  CircleCheck as CircleCheckIcon,
  CircleCheck as LucideCheckCircle2,
  CircleCheck as LucideCircleCheck,
  CircleDot,
  CircleDot as CircleDotIcon,
  CircleDot as LucideCircleDot,
  CircleQuestionMark as CircleHelp,
  CircleQuestionMark as CircleHelpIcon,
  CircleQuestionMark,
  CircleQuestionMark as CircleQuestionMarkIcon,
  CircleQuestionMark as HelpCircle,
  CircleQuestionMark as HelpCircleIcon,
  CircleQuestionMark as LucideCircleHelp,
  CircleQuestionMark as LucideCircleQuestionMark,
  CircleQuestionMark as LucideHelpCircle,
  Clock,
  Clock as ClockIcon,
  Clock as LucideClock,
  CloudUpload,
  CloudUpload as CloudUploadIcon,
  CloudUpload as LucideCloudUpload,
  CloudUpload as LucideUploadCloud,
  CloudUpload as UploadCloud,
  CloudUpload as UploadCloudIcon,
  Command,
  Command as CommandIcon,
  Command as LucideCommand,
  Copy,
  Copy as CopyIcon,
  Copy as LucideCopy,
  Download,
  Download as DownloadIcon,
  Download as LucideDownload,
  Ellipsis,
  Ellipsis as EllipsisIcon,
  Ellipsis as LucideEllipsis,
  Ellipsis as LucideMoreHorizontal,
  Ellipsis as MoreHorizontal,
  Ellipsis as MoreHorizontalIcon,
  ExternalLink,
  ExternalLink as ExternalLinkIcon,
  ExternalLink as LucideExternalLink,
  FileCode,
  FileCode as FileCodeIcon,
  FileCode as LucideFileCode,
  FileDiff,
  FileDiff as FileDiffIcon,
  FileDiff as LucideFileDiff,
  FileText,
  FileText as FileTextIcon,
  FileText as LucideFileText,
  FlaskConical,
  FlaskConical as FlaskConicalIcon,
  FlaskConical as LucideFlaskConical,
  Folder,
  Folder as FolderIcon,
  Folder as LucideFolder,
  FolderOpen,
  FolderOpen as FolderOpenIcon,
  FolderOpen as LucideFolderOpen,
  Funnel as Filter,
  Funnel as FilterIcon,
  Funnel,
  Funnel as FunnelIcon,
  Funnel as LucideFilter,
  Funnel as LucideFunnel,
  GitBranch,
  GitBranch as GitBranchIcon,
  GitBranch as LucideGitBranch,
  GitCommitHorizontal as GitCommit,
  GitCommitHorizontal,
  GitCommitHorizontal as GitCommitHorizontalIcon,
  GitCommitHorizontal as GitCommitIcon,
  GitCommitHorizontal as LucideGitCommit,
  GitCommitHorizontal as LucideGitCommitHorizontal,
  GitCompare,
  GitCompare as GitCompareIcon,
  GitCompare as LucideGitCompare,
  GitFork,
  GitFork as GitForkIcon,
  GitFork as LucideGitFork,
  GitPullRequest,
  GitPullRequest as GitPullRequestIcon,
  GitPullRequest as LucideGitPullRequest,
  GitPullRequestArrow,
  GitPullRequestArrow as GitPullRequestArrowIcon,
  GitPullRequestArrow as LucideGitPullRequestArrow,
  Globe,
  Globe as GlobeIcon,
  Globe as LucideGlobe,
  GripVertical,
  GripVertical as GripVerticalIcon,
  GripVertical as LucideGripVertical,
  HardDrive,
  HardDrive as HardDriveIcon,
  HardDrive as LucideHardDrive,
  Image,
  Image as ImageIcon,
  Image as LucideImage,
  KeyRound,
  KeyRound as KeyRoundIcon,
  KeyRound as LucideKeyRound,
  Keyboard,
  Keyboard as KeyboardIcon,
  Keyboard as LucideKeyboard,
  Link,
  Link as LinkIcon,
  Link as LucideLink,
  ListTodo,
  ListTodo as ListTodoIcon,
  ListTodo as LucideListTodo,
  ListTree,
  ListTree as ListTreeIcon,
  ListTree as LucideListTree,
  Loader,
  Loader as LoaderIcon,
  Loader as LucideLoader,
  LoaderCircle as Loader2,
  LoaderCircle as Loader2Icon,
  LoaderCircle,
  LoaderCircle as LoaderCircleIcon,
  LoaderCircle as LucideLoader2,
  LoaderCircle as LucideLoaderCircle,
  Maximize2 as LucideMaximize2,
  Maximize2,
  Maximize2 as Maximize2Icon,
  MessageCircle as LucideMessageCircle,
  MessageCircle,
  MessageCircle as MessageCircleIcon,
  MessageCircleQuestionMark as LucideMessageCircleQuestion,
  MessageCircleQuestionMark as LucideMessageCircleQuestionMark,
  MessageCircleQuestionMark as MessageCircleQuestion,
  MessageCircleQuestionMark as MessageCircleQuestionIcon,
  MessageCircleQuestionMark,
  MessageCircleQuestionMark as MessageCircleQuestionMarkIcon,
  MessageSquare as LucideMessageSquare,
  MessageSquare,
  MessageSquare as MessageSquareIcon,
  Mic as LucideMic,
  Mic,
  Mic as MicIcon,
  Moon as LucideMoon,
  Moon,
  Moon as MoonIcon,
  Network as LucideNetwork,
  Network,
  Network as NetworkIcon,
  Palette as LucidePalette,
  Palette,
  Palette as PaletteIcon,
  PanelBottom as LucidePanelBottom,
  PanelBottom,
  PanelBottom as PanelBottomIcon,
  PanelLeft as LucidePanelLeft,
  PanelLeft as LucideSidebar,
  PanelLeft,
  PanelLeft as PanelLeftIcon,
  PanelLeft as Sidebar,
  PanelLeft as SidebarIcon,
  PanelLeftClose as LucidePanelLeftClose,
  PanelLeftClose as LucideSidebarClose,
  PanelLeftClose,
  PanelLeftClose as PanelLeftCloseIcon,
  PanelLeftClose as SidebarClose,
  PanelLeftClose as SidebarCloseIcon,
  PanelLeftOpen as LucidePanelLeftOpen,
  PanelLeftOpen as LucideSidebarOpen,
  PanelLeftOpen,
  PanelLeftOpen as PanelLeftOpenIcon,
  PanelLeftOpen as SidebarOpen,
  PanelLeftOpen as SidebarOpenIcon,
  PanelRight as LucidePanelRight,
  PanelRight,
  PanelRight as PanelRightIcon,
  Paperclip as LucidePaperclip,
  Paperclip,
  Paperclip as PaperclipIcon,
  Pencil as LucidePencil,
  Pencil,
  Pencil as PencilIcon,
  Pin as LucidePin,
  Pin,
  Pin as PinIcon,
  Plus as LucidePlus,
  Plus,
  Plus as PlusIcon,
  RefreshCw as LucideRefreshCw,
  RefreshCw,
  RefreshCw as RefreshCwIcon,
  RotateCcw as LucideRotateCcw,
  RotateCcw,
  RotateCcw as RotateCcwIcon,
  Scan as LucideScan,
  Scan,
  Scan as ScanIcon,
  Search as LucideSearch,
  Search,
  Search as SearchIcon,
  Settings as LucideSettings,
  Settings,
  Settings as SettingsIcon,
  Settings2 as LucideSettings2,
  Settings2,
  Settings2 as Settings2Icon,
  Shield as LucideShield,
  Shield,
  Shield as ShieldIcon,
  ShieldCheck as LucideShieldCheck,
  ShieldCheck,
  ShieldCheck as ShieldCheckIcon,
  ShieldOff as LucideShieldOff,
  ShieldOff,
  ShieldOff as ShieldOffIcon,
  SlidersHorizontal as LucideSlidersHorizontal,
  SlidersHorizontal,
  SlidersHorizontal as SlidersHorizontalIcon,
  Smartphone as LucideSmartphone,
  Smartphone,
  Smartphone as SmartphoneIcon,
  Square as LucideSquare,
  Square,
  Square as SquareIcon,
  SquareDashedMousePointer as LucideMousePointerSquareDashed,
  SquareDashedMousePointer as LucideSquareDashedMousePointer,
  SquareDashedMousePointer as MousePointerSquareDashed,
  SquareDashedMousePointer as MousePointerSquareDashedIcon,
  SquareDashedMousePointer,
  SquareDashedMousePointer as SquareDashedMousePointerIcon,
  SquareMenu as LucideMenuSquare,
  SquareMenu as LucideSquareMenu,
  SquareMenu as MenuSquare,
  SquareMenu as MenuSquareIcon,
  SquareMenu,
  SquareMenu as SquareMenuIcon,
  SquarePen as Edit,
  SquarePen as EditIcon,
  SquarePen as LucideEdit,
  SquarePen as LucidePenBox,
  SquarePen as LucidePenSquare,
  SquarePen as LucideSquarePen,
  SquarePen as PenBox,
  SquarePen as PenBoxIcon,
  SquarePen as PenSquare,
  SquarePen as PenSquareIcon,
  SquarePen,
  SquarePen as SquarePenIcon,
  SquareTerminal as LucideSquareTerminal,
  SquareTerminal as LucideTerminalSquare,
  SquareTerminal,
  SquareTerminal as SquareTerminalIcon,
  SquareTerminal as TerminalSquare,
  SquareTerminal as TerminalSquareIcon,
  Sun as LucideSun,
  Sun,
  Sun as SunIcon,
  Terminal as LucideTerminal,
  Terminal,
  Terminal as TerminalIcon,
  Trash2 as LucideTrash2,
  Trash2,
  Trash2 as Trash2Icon,
  TriangleAlert as AlertTriangle,
  TriangleAlert as AlertTriangleIcon,
  TriangleAlert as LucideAlertTriangle,
  TriangleAlert as LucideTriangleAlert,
  TriangleAlert,
  TriangleAlert as TriangleAlertIcon,
  Undo2 as LucideUndo2,
  Undo2,
  Undo2 as Undo2Icon,
  Upload as LucideUpload,
  Upload,
  Upload as UploadIcon,
  User as LucideUser,
  User,
  User as UserIcon,
  Volume2 as LucideVolume2,
  Volume2,
  Volume2 as Volume2Icon,
  Workflow as LucideWorkflow,
  Workflow,
  Workflow as WorkflowIcon,
  Wrench as LucideWrench,
  Wrench,
  Wrench as WrenchIcon,
  X as LucideX,
  X,
  X as XIcon,
};

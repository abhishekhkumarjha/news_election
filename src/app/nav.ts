import {
  TrendingUp,
  BarChart3, Bot, FileText, Gauge, History, Landmark, MapPinned, Newspaper, Network,
  ScanSearch, Settings, ClipboardList, Database, type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  group: 'Intelligence' | 'Elections' | 'Workspace'
  badge?: string
}

export const NAV: NavItem[] = [
  { to: '/app', label: 'Overview', icon: Gauge, group: 'Intelligence' },
  { to: '/app/sentiment', label: 'Political Sentiment', icon: BarChart3, group: 'Intelligence' },
  { to: '/app/topics', label: 'Topic Intelligence', icon: Network, group: 'Intelligence' },
  { to: '/app/news', label: 'News Monitoring', icon: Newspaper, group: 'Intelligence', badge: 'Live' },
  { to: '/app/misinformation', label: 'Misinformation Analysis', icon: ScanSearch, group: 'Intelligence', badge: '2' },
  { to: '/app/candidates', label: 'Candidate Intelligence', icon: Landmark, group: 'Elections' },
  { to: '/app/constituencies', label: 'Constituency Analytics', icon: MapPinned, group: 'Elections' },
  { to: '/app/forecast', label: 'Election Forecast', icon: TrendingUp, group: 'Elections' },
  { to: '/app/history', label: 'Election History', icon: History, group: 'Elections' },
  { to: '/app/surveys', label: 'Survey Intelligence', icon: ClipboardList, group: 'Elections' },
  { to: '/app/assistant', label: 'AI Research Assistant', icon: Bot, group: 'Workspace' },
  { to: '/app/reports', label: 'Reports', icon: FileText, group: 'Workspace' },
  { to: '/app/data', label: 'Data & Sources', icon: Database, group: 'Workspace' },
  { to: '/app/settings', label: 'Settings', icon: Settings, group: 'Workspace' },
]

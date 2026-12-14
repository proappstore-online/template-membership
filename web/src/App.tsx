import { useEffect, useState, type ReactNode } from 'react'
import { AppShell, matchRoute, navigate, useRoute, type NavItem } from '@proappstore/sdk'
import { UpdateNotice } from '@proappstore/sdk/ui'
import { app, q, type Group } from './api'
import { Landing } from './pages/Landing'
import { Onboarding } from './pages/Onboarding'
import { GroupHome } from './pages/GroupHome'
import { Members } from './pages/Members'
import { Events, EventDetail } from './pages/Events'
import { Messages } from './pages/Messages'
import { Activity } from './pages/Activity'
import { Profile } from './pages/Profile'
import { Admin } from './pages/Admin'
import { Moderation } from './pages/Moderation'
import { Empty, Link, Section } from './components'

/** The app's screens. AppShell renders them as its main navigation (<nav aria-label="Main">). */
const NAV: NavItem[] = [
  { label: 'My groups', href: '/' },
  { label: 'Create or join', href: '/onboarding' },
  { label: 'Profile', href: '/profile' },
]

export default function App() {
  return (
    <>
      <AppShell app={app} appName="APPNAME" branding="app" nav={NAV} onNavigate={navigate}>
        <Screens />
      </AppShell>
      <UpdateNotice />
    </>
  )
}

function Screens() {
  const { path } = useRoute()
  if (path === '/') return <Landing />
  if (path === '/onboarding') return <Onboarding />
  if (path === '/profile') return <Profile />
  if (path === '/moderation') return <Moderation />
  const group = matchRoute('/group/:id', path) ?? matchRoute('/group/:id/:page', path) ?? matchRoute('/group/:id/events/:eventId', path)
  if (group) return <WithGroup key={group.id} id={group.id}>{(g) => <GroupScreens group={g} />}</WithGroup>
  return <NotFound />
}

function GroupScreens({ group }: { group: Group }) {
  const { path } = useRoute()
  const event = matchRoute('/group/:id/events/:eventId', path)
  if (event) return <EventDetail key={event.eventId} group={group} eventId={event.eventId} />
  switch (matchRoute('/group/:id/:page', path)?.page) {
    case undefined: return <GroupHome group={group} />
    case 'members': return <Members group={group} />
    case 'events': return <Events group={group} />
    case 'messages': return <Messages group={group} />
    case 'activity': return <Activity group={group} />
    case 'admin': return <Admin group={group} />
    default: return <NotFound />
  }
}

function NotFound() {
  return <Section title="Page not found"><Link href="/" className="text-accent underline">Go to my groups</Link></Section>
}

/** Loads the group the route names; a non-member gets an empty state, never a page. */
function WithGroup({ id, children }: { id: string; children: (g: Group) => ReactNode }) {
  const [group, setGroup] = useState<Group | null | undefined>(undefined)
  useEffect(() => { q<Group>('get_group', { group_id: id }).then(([g]) => setGroup(g ?? null)) }, [id])
  if (group === undefined) return <Section title="Loading…"><p className="text-sm text-muted">One moment.</p></Section>
  if (group === null) return <Section title="Not a member"><Empty title="You are not in this group" description="Ask for a join code, or go back to your groups." /></Section>
  return <>{children(group)}</>
}

import { Link, usePage } from '@inertiajs/react';
import {
    Building2,
    ClipboardList,
    Database,
    Layers,
    LayoutGrid,
    Users,
} from 'lucide-react';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import AppLogoIcon from '@/components/app-logo-icon';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { NavUser } from '@/components/nav-user';
import { dashboard } from '@/routes';
import { index as departmentsIndex } from '@/routes/departments';
import { index as masterItemsIndex } from '@/routes/master-items';
import { index as projectsIndex } from '@/routes/projects';
import { index as materialRequestsIndex } from '@/routes/material-requests';
import { index as usersIndex } from '@/routes/users';
import type { NavItem } from '@/types';

type SidebarNavGroup = {
    label: string;
    items: NavItem[];
};

const primaryItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const workspaceItems: NavItem[] = [
    {
        title: 'Departments',
        href: departmentsIndex(),
        icon: Layers,
    },
    {
        title: 'Projects',
        href: projectsIndex(),
        icon: Building2,
    },
    {
        title: 'Master Data',
        href: masterItemsIndex(),
        icon: Database,
    },
    {
        title: 'Users',
        href: usersIndex(),
        icon: Users,
    },
];

export function AppSidebar() {
    const page = usePage();
    const { auth } = page.props;
    const { isCurrentUrl } = useCurrentUrl();

    const groups: SidebarNavGroup[] = [
        {
            label: 'Platform',
            items: primaryItems,
        },
        ...(auth.user.role?.slug === 'admin'
            ? [
                  {
                      label: 'Workspace',
                      items: workspaceItems,
                  },
              ]
            : []),
        ...(auth.user.role?.slug === 'project-manager'
            ? [
                  {
                      label: 'Approvals',
                      items: [
                          {
                              title: 'PM Approvals',
                              href: '/pm-approvals',
                              icon: ClipboardList,
                          },
                      ],
                  },
              ]
            : []),
        ...(auth.user.role?.slug !== 'project-manager' &&
        auth.user.role?.slug !== 'admin'
            ? [
                  {
                      label: 'Requests',
                      items: [
                          {
                              title: 'Material Requests',
                              href: materialRequestsIndex(),
                              icon: ClipboardList,
                          },
                      ],
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="px-3 py-4">
                <Link
                    href={dashboard()}
                    prefetch
                    className="group flex h-10 items-center gap-3 rounded-2xl bg-muted/40 px-2.5 transition group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:p-0 hover:bg-muted/60"
                >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm">
                        <AppLogoIcon className="size-4 fill-current text-white dark:text-black" />
                    </div>
                    <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate text-sm font-semibold text-foreground">
                            {page.props.name}
                        </span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent className="gap-6 px-3 pt-2">
                {groups.map((group) => (
                    <SidebarGroup key={group.label} className="gap-1.5 p-0">
                        <SidebarGroupLabel className="px-2 text-[11px] font-semibold tracking-[0.18em] text-muted-foreground/70 uppercase">
                            {group.label}
                        </SidebarGroupLabel>

                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {group.items.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton
                                            asChild
                                            tooltip={{ children: item.title }}
                                            isActive={isCurrentUrl(item.href)}
                                            className="h-10 rounded-xl px-3 text-muted-foreground transition hover:bg-muted hover:text-foreground data-[active=true]:bg-primary data-[active=true]:text-primary-foreground data-[active=true]:shadow-sm"
                                        >
                                            <Link href={item.href} prefetch>
                                                {item.icon && (
                                                    <item.icon className="size-4" />
                                                )}
                                                <span className="font-medium">
                                                    {item.title}
                                                </span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="p-3">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

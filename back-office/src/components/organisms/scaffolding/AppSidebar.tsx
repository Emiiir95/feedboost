import { LayoutDashboard } from 'lucide-react';
import * as React from 'react';
import { NavLink } from 'react-router-dom';

import {
  Sidebar as SidebarContainer,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/shadcn/sidebar';

export interface NavItem {
  title: string;
  to: string;
  icon: React.ElementType;
  roles?: string[];
}

export interface GroupedNavItem {
  title: string;
  items: NavItem[];
}

interface AppSidebarProps extends React.ComponentProps<typeof SidebarContainer> {
  menu: GroupedNavItem[];
  appTitle: string;
  version?: string;
  onNavItemClick?: (item: NavItem) => void;
  topElement?: React.ReactNode;
  bottomElement?: React.ReactNode;
}

export function AppSidebar({
  appTitle,
  version,
  menu,
  onNavItemClick,
  topElement,
  bottomElement,
  ...props
}: AppSidebarProps) {
  const { open } = useSidebar();

  return (
    <SidebarContainer className="border-none" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" className="h-14 group-data-[collapsible=icon]:!w-auto">
              <NavLink to="/" className="flex items-center gap-2">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <LayoutDashboard className="size-4" />
                </div>
                {open && (
                  <div className="flex flex-col">
                    <span className="font-semibold">{appTitle}</span>
                    {version && <span className="text-xs text-muted-foreground">v{version}</span>}
                  </div>
                )}
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {topElement && topElement}
      </SidebarHeader>
      <SidebarContent>
        {menu.map(group => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(item => (
                  <SidebarMenuItem key={item.title}>
                    <NavLink to={item.to}>
                      {({ isActive }) => (
                        <SidebarMenuButton
                          tooltip={{
                            children: item.title,
                            hidden: open,
                          }}
                          onClick={() => onNavItemClick?.(item)}
                          isActive={isActive}
                          className={
                            isActive ? '!bg-primary !text-primary-foreground [&>svg]:!text-primary-foreground' : ''
                          }
                        >
                          <item.icon className="h-4 w-4" />
                          <span>{item.title}</span>
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>{bottomElement}</SidebarFooter>
      <SidebarRail className="hover:after:bg-transparent hover:bg-transparent" />
    </SidebarContainer>
  );
}
